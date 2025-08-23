import React from 'react';

function WorkoutSummary({ 
  workoutData, 
  intervalData, 
  config, 
  onSave, 
  onDiscard 
}) {
  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatPace = (secondsPer500m) => {
    if (!secondsPer500m || secondsPer500m === 0) return '--:--';
    const mins = Math.floor(secondsPer500m / 60);
    const secs = Math.floor(secondsPer500m % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const calculateStats = () => {
    if (!intervalData || intervalData.length === 0) {
      return {
        avgPower: 0,
        maxPower: 0,
        avgStrokeRate: 0,
        totalDistance: 0,
        avgPace: 0
      };
    }

    const validIntervals = intervalData.filter(i => i && i.avgPower > 0);
    if (validIntervals.length === 0) {
      return {
        avgPower: 0,
        maxPower: 0,
        avgStrokeRate: 0,
        totalDistance: 0,
        avgPace: 0
      };
    }

    const avgPower = validIntervals.reduce((sum, i) => sum + i.avgPower, 0) / validIntervals.length;
    const maxPower = Math.max(...validIntervals.map(i => i.avgPower));
    const avgStrokeRate = validIntervals.reduce((sum, i) => sum + i.avgStrokeRate, 0) / validIntervals.length;
    const totalDistance = validIntervals.reduce((sum, i) => sum + (i.distance || 0), 0);
    const avgPace = validIntervals.reduce((sum, i) => sum + (i.avgPace || 0), 0) / validIntervals.length;

    return {
      avgPower: Math.round(avgPower),
      maxPower,
      avgStrokeRate: Math.round(avgStrokeRate),
      totalDistance: Math.round(totalDistance),
      avgPace
    };
  };

  const stats = calculateStats();

  const handleSave = () => {
    const summaryData = {
      ...workoutData,
      intervals: intervalData,
      config,
      ...stats
    };
    onSave(summaryData);
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Workout Complete! 🎉</h2>
      
      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <div style={styles.statLabel}>Total Time</div>
          <div style={styles.statValue}>
            {formatTime(workoutData?.totalElapsed || 0)}
          </div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statLabel}>Intervals Completed</div>
          <div style={styles.statValue}>
            {config?.intervals || 0}
          </div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statLabel}>Average Power</div>
          <div style={styles.statValue}>
            {stats.avgPower} W
          </div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statLabel}>Max Power</div>
          <div style={styles.statValue}>
            {stats.maxPower} W
          </div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statLabel}>Avg Stroke Rate</div>
          <div style={styles.statValue}>
            {stats.avgStrokeRate} spm
          </div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statLabel}>Total Distance</div>
          <div style={styles.statValue}>
            {stats.totalDistance} m
          </div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statLabel}>Average Pace</div>
          <div style={styles.statValue}>
            {formatPace(stats.avgPace)}/500m
          </div>
        </div>
      </div>

      {intervalData && intervalData.length > 0 && (
        <div style={styles.intervalSection}>
          <h3>Interval Breakdown</h3>
          <div style={styles.intervalTable}>
            <div style={styles.tableHeader}>
              <div>Interval</div>
              <div>Power</div>
              <div>Stroke Rate</div>
              <div>Distance</div>
              <div>Pace</div>
            </div>
            {intervalData.map((interval, idx) => (
              <div key={idx} style={styles.tableRow}>
                <div>{idx + 1}</div>
                <div>{interval?.avgPower || 0} W</div>
                <div>{interval?.avgStrokeRate || 0} spm</div>
                <div>{(interval?.distance || 0).toFixed(0)} m</div>
                <div>{formatPace(interval?.avgPace)}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={styles.actions}>
        <button onClick={handleSave} style={styles.saveButton}>
          Save Workout
        </button>
        <button onClick={onDiscard} style={styles.discardButton}>
          Discard
        </button>
      </div>
    </div>
  );
}

const styles = {
  container: {
    padding: '20px',
    maxWidth: '800px',
    margin: '0 auto'
  },
  title: {
    textAlign: 'center',
    fontSize: '28px',
    marginBottom: '30px',
    color: '#28a745'
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: '15px',
    marginBottom: '30px'
  },
  statCard: {
    backgroundColor: '#f8f9fa',
    padding: '15px',
    borderRadius: '8px',
    textAlign: 'center'
  },
  statLabel: {
    fontSize: '12px',
    color: '#6c757d',
    marginBottom: '5px',
    textTransform: 'uppercase'
  },
  statValue: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#212529'
  },
  intervalSection: {
    marginTop: '30px',
    marginBottom: '30px'
  },
  intervalTable: {
    backgroundColor: '#f8f9fa',
    borderRadius: '8px',
    overflow: 'hidden'
  },
  tableHeader: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr 1fr 1fr 1fr',
    padding: '10px',
    backgroundColor: '#e9ecef',
    fontWeight: 'bold',
    fontSize: '14px',
    color: '#212529'
  },
  tableRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr 1fr 1fr 1fr',
    padding: '10px',
    borderTop: '1px solid #dee2e6',
    fontSize: '14px',
    color: '#495057'
  },
  actions: {
    display: 'flex',
    gap: '10px',
    justifyContent: 'center',
    marginTop: '30px'
  },
  saveButton: {
    padding: '12px 24px',
    backgroundColor: '#28a745',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    fontSize: '16px',
    cursor: 'pointer'
  },
  discardButton: {
    padding: '12px 24px',
    backgroundColor: '#6c757d',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    fontSize: '16px',
    cursor: 'pointer'
  }
};

export default WorkoutSummary;