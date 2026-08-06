import { Activity, UserProfile } from '../types';
import { formatDateLabel } from './storage';

export function exportActivitiesToCSV(activities: Activity[], profileName: string): void {
  const headers = ['Date', 'Time', 'Title', 'Exercise Type', 'Duration (min)', 'Calories (kcal)', 'Steps', 'Distance (km)', 'Notes'];
  
  const rows = activities.map((a) => [
    `"${a.date}"`,
    `"${a.time}"`,
    `"${(a.title || '').replace(/"/g, '""')}"`,
    `"${a.type}"`,
    a.durationMinutes,
    a.caloriesBurned,
    a.steps || 0,
    a.distanceKm || 0,
    `"${(a.notes || '').replace(/"/g, '""')}"`,
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `Fitness_History_${profileName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function printFitnessSummaryPDF(activities: Activity[], profile: UserProfile): void {
  const totalCalories = activities.reduce((acc, a) => acc + a.caloriesBurned, 0);
  const totalSteps = activities.reduce((acc, a) => acc + (a.steps || 0), 0);
  const totalMinutes = activities.reduce((acc, a) => acc + a.durationMinutes, 0);
  const totalWorkouts = activities.length;

  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Please allow popups to generate the printable fitness summary PDF.');
    return;
  }

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>Fitness Summary Report - ${profile.name}</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; margin: 30px; color: #1e293b; line-height: 1.5; }
          .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #3b82f6; padding-bottom: 12px; margin-bottom: 20px; }
          .title { font-size: 24px; font-weight: 700; color: #1e3a8a; margin: 0; }
          .subtitle { font-size: 14px; color: #64748b; margin-top: 4px; }
          .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 24px; }
          .stat-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; text-align: center; }
          .stat-val { font-size: 20px; font-weight: 700; color: #2563eb; }
          .stat-lbl { font-size: 12px; color: #64748b; text-transform: uppercase; margin-top: 4px; }
          table { width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 13px; }
          th, td { border: 1px solid #e2e8f0; padding: 8px 12px; text-align: left; }
          th { background: #f1f5f9; font-weight: 600; color: #334155; }
          tr:nth-child(even) { background: #f8fafc; }
          .footer { margin-top: 30px; font-size: 11px; color: #94a3b8; text-align: center; border-top: 1px solid #e2e8f0; padding-top: 10px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <h1 class="title">FitPulse Summary Report</h1>
            <div class="subtitle">Member: ${profile.name} | Fitness Level: ${profile.fitnessLevel}</div>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 12px; color: #64748b;">Generated Date</div>
            <div style="font-weight: 600;">${new Date().toLocaleDateString()}</div>
          </div>
        </div>

        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-val">${totalWorkouts}</div>
            <div class="stat-lbl">Total Workouts</div>
          </div>
          <div class="stat-card">
            <div class="stat-val">${totalCalories.toLocaleString()} kcal</div>
            <div class="stat-lbl">Calories Burned</div>
          </div>
          <div class="stat-card">
            <div class="stat-val">${Math.round(totalMinutes / 60)}h ${totalMinutes % 60}m</div>
            <div class="stat-lbl">Duration</div>
          </div>
          <div class="stat-card">
            <div class="stat-val">${totalSteps.toLocaleString()}</div>
            <div class="stat-lbl">Total Steps</div>
          </div>
        </div>

        <h2>Activity History Log</h2>
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Activity Title</th>
              <th>Type</th>
              <th>Duration</th>
              <th>Calories</th>
              <th>Steps</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            ${activities
              .map(
                (a) => `
              <tr>
                <td>${formatDateLabel(a.date)} ${a.time || ''}</td>
                <td><strong>${a.title}</strong></td>
                <td>${a.type}</td>
                <td>${a.durationMinutes} min</td>
                <td>${a.caloriesBurned} kcal</td>
                <td>${a.steps ? a.steps.toLocaleString() : '-'}</td>
                <td>${a.notes || '-'}</td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>

        <div class="footer">
          Report generated by FitPulse Fitness Tracker | Private & Local User Record
        </div>

        <script>
          window.onload = function() {
            window.print();
          }
        </script>
      </body>
    </html>
  `;

  printWindow.document.write(html);
  printWindow.document.close();
}
