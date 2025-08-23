export function exportToCSV(workouts) {
  if (!workouts || workouts.length === 0) {
    return null;
  }

  const headers = [
    'Date',
    'Time',
    'Total Duration (s)',
    'Total Distance (m)',
    'Intervals',
    'Avg Power (W)',
    'Avg Stroke Rate (spm)',
    'Avg Pace (/500m)',
    'Target Power (W)',
    'Target Stroke Rate (spm)'
  ];

  const rows = workouts.map(workout => {
    const date = new Date(workout.date);
    return [
      date.toLocaleDateString(),
      date.toLocaleTimeString(),
      workout.totalTime || 0,
      workout.totalDistance || 0,
      workout.config?.intervals || 0,
      workout.avgPower || 0,
      workout.avgStrokeRate || 0,
      formatPaceForExport(workout.avgPace),
      workout.config?.targetPower || '',
      workout.config?.targetStrokeRate || ''
    ];
  });

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n');

  return csvContent;
}

export function exportToTCX(workout) {
  const date = new Date(workout.date);
  const isoDate = date.toISOString();
  
  const tcx = `<?xml version="1.0" encoding="UTF-8"?>
<TrainingCenterDatabase xmlns="http://www.garmin.com/xmlschemas/TrainingCenterDatabase/v2">
  <Activities>
    <Activity Sport="Other">
      <Id>${isoDate}</Id>
      <Lap StartTime="${isoDate}">
        <TotalTimeSeconds>${workout.totalTime || 0}</TotalTimeSeconds>
        <DistanceMeters>${workout.totalDistance || 0}</DistanceMeters>
        <AverageHeartRateBpm>
          <Value>${workout.avgHeartRate || 0}</Value>
        </AverageHeartRateBpm>
        <Calories>${workout.totalCalories || 0}</Calories>
        <Intensity>Active</Intensity>
        <TriggerMethod>Manual</TriggerMethod>
        <Track>
          ${generateTCXTrackPoints(workout)}
        </Track>
      </Lap>
    </Activity>
  </Activities>
</TrainingCenterDatabase>`;
  
  return tcx;
}

function generateTCXTrackPoints(workout) {
  if (!workout.intervals || workout.intervals.length === 0) {
    return '';
  }

  const points = [];
  let cumulativeTime = 0;
  
  workout.intervals.forEach((interval, idx) => {
    const startTime = new Date(workout.date);
    startTime.setSeconds(startTime.getSeconds() + cumulativeTime);
    
    points.push(`
          <Trackpoint>
            <Time>${startTime.toISOString()}</Time>
            <DistanceMeters>${interval.distance || 0}</DistanceMeters>
            <HeartRateBpm>
              <Value>${interval.avgHeartRate || 0}</Value>
            </HeartRateBpm>
            <Cadence>${interval.avgStrokeRate || 0}</Cadence>
            <Extensions>
              <Power>${interval.avgPower || 0}</Power>
            </Extensions>
          </Trackpoint>`);
    
    cumulativeTime += workout.config?.workDuration || 120;
    if (workout.config?.restDuration) {
      cumulativeTime += workout.config.restDuration;
    }
  });
  
  return points.join('');
}

export function exportToFIT(workout) {
  console.warn('FIT export not yet implemented. Use TCX or CSV format.');
  return null;
}

function formatPaceForExport(secondsPer500m) {
  if (!secondsPer500m || secondsPer500m === 0) return '';
  const mins = Math.floor(secondsPer500m / 60);
  const secs = Math.floor(secondsPer500m % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportWorkouts(workouts, format = 'csv') {
  const date = new Date().toISOString().split('T')[0];
  
  switch (format.toLowerCase()) {
    case 'csv':
      const csv = exportToCSV(workouts);
      if (csv) {
        downloadFile(csv, `workout-history-${date}.csv`, 'text/csv');
        return true;
      }
      break;
      
    case 'tcx':
      if (workouts.length === 1) {
        const tcx = exportToTCX(workouts[0]);
        if (tcx) {
          downloadFile(tcx, `workout-${date}.tcx`, 'application/xml');
          return true;
        }
      } else {
        alert('TCX export only supports single workouts. Please select one workout.');
        return false;
      }
      break;
      
    case 'json':
      const jsonData = {
        version: '1.0',
        exportDate: new Date().toISOString(),
        totalWorkouts: workouts.length,
        workouts: workouts
      };
      const jsonContent = JSON.stringify(jsonData, null, 2);
      downloadFile(jsonContent, `concept2-workouts-${date}.json`, 'application/json');
      return true;
      
    case 'fit':
      exportToFIT(workouts);
      return false;
      
    default:
      // Default to CSV for unknown formats
      const csvFallback = exportToCSV(workouts);
      if (csvFallback) {
        downloadFile(csvFallback, `concept2-workouts-${date}.csv`, 'text/csv');
        return true;
      }
      return false;
  }
  
  return false;
}