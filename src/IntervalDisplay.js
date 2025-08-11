import React from 'react';
import { WORKOUT_STATES } from './useIntervalTimer';

function IntervalDisplay({ 
  state, 
  currentInterval, 
  totalIntervals, 
  timeRemaining, 
  totalElapsed,
  config 
}) {
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getProgressPercentage = () => {
    if (state === WORKOUT_STATES.IDLE || state === WORKOUT_STATES.COMPLETE) return 0;
    
    let totalDuration = 0;
    if (state === WORKOUT_STATES.COUNTDOWN) {
      totalDuration = 5;
    } else if (state === WORKOUT_STATES.WORK) {
      totalDuration = config?.workDuration || 0;
    } else if (state === WORKOUT_STATES.REST) {
      totalDuration = config?.restDuration || 0;
    }
    
    if (totalDuration === 0) return 0;
    return ((totalDuration - timeRemaining) / totalDuration) * 100;
  };

  const getStateColor = () => {
    switch (state) {
      case WORKOUT_STATES.COUNTDOWN: return '#ffc107';
      case WORKOUT_STATES.WORK: return '#dc3545';
      case WORKOUT_STATES.REST: return '#28a745';
      case WORKOUT_STATES.COMPLETE: return '#17a2b8';
      case WORKOUT_STATES.PAUSED: return '#6c757d';
      default: return '#6c757d';
    }
  };

  const getStateText = () => {
    switch (state) {
      case WORKOUT_STATES.COUNTDOWN: return 'Get Ready!';
      case WORKOUT_STATES.WORK: return 'WORK';
      case WORKOUT_STATES.REST: return 'REST';
      case WORKOUT_STATES.COMPLETE: return 'Workout Complete!';
      case WORKOUT_STATES.PAUSED: return 'PAUSED';
      default: return 'Ready';
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.statusSection}>
        <h2 style={{ ...styles.stateText, color: getStateColor() }}>
          {getStateText()}
        </h2>
        
        {state !== WORKOUT_STATES.IDLE && state !== WORKOUT_STATES.COMPLETE && (
          <>
            <div style={styles.intervalInfo}>
              Interval {currentInterval} of {totalIntervals}
            </div>
            
            <div style={styles.mainTimer}>
              {formatTime(timeRemaining)}
            </div>

            <div style={styles.progressContainer}>
              <div 
                style={{
                  ...styles.progressBar,
                  width: `${getProgressPercentage()}%`,
                  backgroundColor: getStateColor()
                }}
              />
            </div>
          </>
        )}
      </div>

      <div style={styles.statsRow}>
        <div style={styles.stat}>
          <div style={styles.statLabel}>Total Time</div>
          <div style={styles.statValue}>{formatTime(totalElapsed)}</div>
        </div>
        
        {config?.targetPower && (
          <div style={styles.stat}>
            <div style={styles.statLabel}>Target Power</div>
            <div style={styles.statValue}>{config.targetPower}W</div>
          </div>
        )}
        
        {config?.targetStrokeRate && (
          <div style={styles.stat}>
            <div style={styles.statLabel}>Target Rate</div>
            <div style={styles.statValue}>{config.targetStrokeRate} spm</div>
          </div>
        )}
      </div>

      {state === WORKOUT_STATES.COMPLETE && (
        <div style={styles.completeMessage}>
          Great job! You completed {totalIntervals} intervals in {formatTime(totalElapsed)}.
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    padding: '20px',
    backgroundColor: '#1a1a1a',
    borderRadius: '8px',
    margin: '20px 0',
    color: 'white'
  },
  statusSection: {
    textAlign: 'center',
    marginBottom: '20px'
  },
  stateText: {
    fontSize: '32px',
    margin: '10px 0',
    fontWeight: 'bold'
  },
  intervalInfo: {
    fontSize: '18px',
    marginBottom: '10px',
    color: '#ccc'
  },
  mainTimer: {
    fontSize: '72px',
    fontWeight: 'bold',
    fontFamily: 'monospace',
    margin: '20px 0'
  },
  progressContainer: {
    width: '100%',
    height: '20px',
    backgroundColor: '#333',
    borderRadius: '10px',
    overflow: 'hidden',
    marginTop: '20px'
  },
  progressBar: {
    height: '100%',
    transition: 'width 1s linear'
  },
  statsRow: {
    display: 'flex',
    justifyContent: 'space-around',
    marginTop: '20px',
    borderTop: '1px solid #333',
    paddingTop: '20px'
  },
  stat: {
    textAlign: 'center'
  },
  statLabel: {
    fontSize: '12px',
    color: '#888',
    marginBottom: '5px',
    textTransform: 'uppercase'
  },
  statValue: {
    fontSize: '24px',
    fontWeight: 'bold'
  },
  completeMessage: {
    textAlign: 'center',
    fontSize: '18px',
    marginTop: '20px',
    padding: '20px',
    backgroundColor: '#28a745',
    borderRadius: '8px'
  }
};

export default IntervalDisplay;