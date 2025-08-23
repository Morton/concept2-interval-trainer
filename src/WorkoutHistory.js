import React, { useState } from 'react';
import { exportWorkouts } from './utils/exportData';

function WorkoutHistory({ history, stats, onDelete, onClear, saveToFile, loadFromFile, isFileSystemSupported }) {
  const [expandedWorkout, setExpandedWorkout] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatPace = (secondsPer500m) => {
    if (!secondsPer500m || secondsPer500m === 0) return '--:--';
    const mins = Math.floor(secondsPer500m / 60);
    const secs = Math.floor(secondsPer500m % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const toggleExpanded = (workoutId) => {
    setExpandedWorkout(expandedWorkout === workoutId ? null : workoutId);
  };

  const handleExport = (format) => {
    exportWorkouts(history, format);
  };

  const handleSaveToFile = async () => {
    setStatusMessage('Saving...');
    const result = await saveToFile();
    setStatusMessage(result.message);
    setTimeout(() => setStatusMessage(''), 3000);
  };

  const handleLoadFromFile = async () => {
    setStatusMessage('Loading...');
    const result = await loadFromFile();
    setStatusMessage(result.message);
    setTimeout(() => setStatusMessage(''), 5000);
  };

  if (!history || history.length === 0) {
    return (
      <div style={styles.emptyState}>
        <p>No workout history yet. Complete your first workout to see it here!</p>
        {isFileSystemSupported && (
          <div style={styles.fileActions}>
            <button onClick={handleLoadFromFile} style={styles.loadButton}>
              📂 Load Workouts from File
            </button>
            {statusMessage && <p style={styles.statusMessage}>{statusMessage}</p>}
            <p style={styles.fileSystemNote}>
              💡 You can load previously saved workout files (.c2workout)
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.title}>Workout History</h2>
        {history.length > 0 && (
          <div style={styles.headerActions}>
            {isFileSystemSupported && (
              <>
                <button onClick={handleSaveToFile} style={styles.saveButton}>
                  💾 Save to File
                </button>
                <button onClick={handleLoadFromFile} style={styles.loadButton}>
                  📂 Load from File
                </button>
              </>
            )}
            <button onClick={() => handleExport('csv')} style={styles.exportButton}>
              Export CSV
            </button>
            <button onClick={onClear} style={styles.clearButton}>
              Clear History
            </button>
          </div>
        )}
      </div>

      {statusMessage && (
        <div style={styles.statusBanner}>
          {statusMessage}
        </div>
      )}

      {isFileSystemSupported && (
        <div style={styles.fileSystemInfo}>
          <span style={styles.infoIcon}>ℹ️</span>
          <span>File System Access enabled - your workouts can be saved as local files</span>
        </div>
      )}

      {stats && (
        <div style={styles.statsContainer}>
          <h3>Overall Statistics</h3>
          <div style={styles.statsGrid}>
            <div style={styles.stat}>
              <div style={styles.statLabel}>Total Workouts</div>
              <div style={styles.statValue}>{stats.totalWorkouts}</div>
            </div>
            <div style={styles.stat}>
              <div style={styles.statLabel}>Total Distance</div>
              <div style={styles.statValue}>{(stats.totalDistance / 1000).toFixed(1)} km</div>
            </div>
            <div style={styles.stat}>
              <div style={styles.statLabel}>Total Time</div>
              <div style={styles.statValue}>{formatTime(stats.totalTime)}</div>
            </div>
            <div style={styles.stat}>
              <div style={styles.statLabel}>Avg Power</div>
              <div style={styles.statValue}>{stats.avgPower} W</div>
            </div>
            <div style={styles.stat}>
              <div style={styles.statLabel}>Best Power</div>
              <div style={styles.statValue}>{stats.bestPower} W</div>
            </div>
            <div style={styles.stat}>
              <div style={styles.statLabel}>This Week</div>
              <div style={styles.statValue}>{stats.workoutsThisWeek} workouts</div>
            </div>
          </div>
        </div>
      )}

      <div style={styles.workoutList}>
        {history.map((workout) => (
          <div key={workout.id} style={styles.workoutCard}>
            <div 
              style={styles.workoutHeader}
              onClick={() => toggleExpanded(workout.id)}
            >
              <div>
                <div style={styles.workoutDate}>{formatDate(workout.date)}</div>
                <div style={styles.workoutSummary}>
                  {workout.config?.intervals || 0} intervals • 
                  {formatTime(workout.totalTime || 0)} • 
                  {workout.avgPower || 0}W avg
                </div>
              </div>
              <div style={styles.actions}>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(workout.id);
                  }}
                  style={styles.deleteButton}
                >
                  Delete
                </button>
                <span style={styles.expandIcon}>
                  {expandedWorkout === workout.id ? '▼' : '▶'}
                </span>
              </div>
            </div>

            {expandedWorkout === workout.id && (
              <div style={styles.workoutDetails}>
                <div style={styles.detailsGrid}>
                  <div>
                    <strong>Total Distance:</strong> {workout.totalDistance || 0}m
                  </div>
                  <div>
                    <strong>Avg Pace:</strong> {formatPace(workout.avgPace)}/500m
                  </div>
                  <div>
                    <strong>Avg Stroke Rate:</strong> {workout.avgStrokeRate || 0} spm
                  </div>
                  {workout.config?.targetPower && (
                    <div>
                      <strong>Target Power:</strong> {workout.config.targetPower}W
                    </div>
                  )}
                </div>

                {workout.intervals && workout.intervals.length > 0 && (
                  <div style={styles.intervalsSection}>
                    <h4>Intervals</h4>
                    <div style={styles.intervalsList}>
                      {workout.intervals.map((interval, idx) => (
                        <div key={idx} style={styles.intervalItem}>
                          <span>#{idx + 1}</span>
                          <span>{interval?.avgPower || 0}W</span>
                          <span>{interval?.avgStrokeRate || 0}spm</span>
                          <span>{formatPace(interval?.avgPace)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  container: {
    padding: '20px',
    maxWidth: '800px',
    margin: '0 auto',
    color: '#212529'
  },
  title: {
    color: '#f8f9fa',
    fontSize: '28px',
    fontWeight: '700',
    margin: 0,
    letterSpacing: '-0.5px'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px'
  },
  headerActions: {
    display: 'flex',
    gap: '10px',
    flexWrap: 'wrap'
  },
  exportButton: {
    padding: '8px 16px',
    backgroundColor: '#28a745',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '14px'
  },
  clearButton: {
    padding: '8px 16px',
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '14px'
  },
  emptyState: {
    textAlign: 'center',
    padding: '40px',
    color: '#6c757d'
  },
  statsContainer: {
    marginBottom: '30px',
    padding: '20px',
    backgroundColor: '#f8f9fa',
    borderRadius: '8px'
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
    gap: '15px',
    marginTop: '15px'
  },
  stat: {
    textAlign: 'center'
  },
  statLabel: {
    fontSize: '12px',
    color: '#6c757d',
    marginBottom: '5px'
  },
  statValue: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#212529'
  },
  workoutList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
  },
  workoutCard: {
    backgroundColor: '#fff',
    border: '1px solid #dee2e6',
    borderRadius: '8px',
    overflow: 'hidden'
  },
  workoutHeader: {
    padding: '15px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    cursor: 'pointer',
    backgroundColor: '#f8f9fa'
  },
  workoutDate: {
    fontWeight: 'bold',
    marginBottom: '5px',
    color: '#212529'
  },
  workoutSummary: {
    fontSize: '14px',
    color: '#6c757d'
  },
  actions: {
    display: 'flex',
    gap: '10px',
    alignItems: 'center'
  },
  deleteButton: {
    padding: '4px 8px',
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px'
  },
  expandIcon: {
    fontSize: '12px',
    color: '#6c757d'
  },
  workoutDetails: {
    padding: '15px',
    borderTop: '1px solid #dee2e6',
    color: '#495057'
  },
  detailsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '10px',
    marginBottom: '15px'
  },
  intervalsSection: {
    marginTop: '15px'
  },
  intervalsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '5px',
    marginTop: '10px'
  },
  intervalItem: {
    display: 'grid',
    gridTemplateColumns: '40px 60px 60px 80px',
    gap: '10px',
    padding: '5px',
    backgroundColor: '#f8f9fa',
    borderRadius: '4px',
    fontSize: '14px'
  },
  saveButton: {
    padding: '8px 16px',
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '14px'
  },
  loadButton: {
    padding: '8px 16px',
    backgroundColor: '#6f42c1',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '14px'
  },
  fileActions: {
    marginTop: '20px',
    textAlign: 'center'
  },
  fileSystemNote: {
    fontSize: '12px',
    color: '#6c757d',
    marginTop: '10px',
    fontStyle: 'italic'
  },
  statusMessage: {
    fontSize: '14px',
    color: '#28a745',
    marginTop: '10px',
    fontWeight: 'bold'
  },
  statusBanner: {
    padding: '10px',
    backgroundColor: '#d4edda',
    color: '#155724',
    borderRadius: '4px',
    marginBottom: '20px',
    textAlign: 'center',
    fontWeight: 'bold'
  },
  fileSystemInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px',
    backgroundColor: '#e3f2fd',
    color: '#1565c0',
    borderRadius: '4px',
    marginBottom: '20px',
    fontSize: '14px'
  },
  infoIcon: {
    fontSize: '16px'
  }
};

export default WorkoutHistory;