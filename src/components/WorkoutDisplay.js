import React from 'react';
import { WORKOUT_STATES } from '../useIntervalTimer';

const WorkoutDisplay = ({ 
  state, 
  currentInterval, 
  totalIntervals, 
  timeRemaining, 
  totalElapsed,
  config,
  intervalData,
  rowData,
  connected 
}) => {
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

  const getWorkoutProgress = () => {
    if (!config) return 0;
    const completedIntervals = state === WORKOUT_STATES.REST ? currentInterval : currentInterval - 1;
    return (completedIntervals / totalIntervals) * 100;
  };

  const getStateTheme = () => {
    switch (state) {
      case WORKOUT_STATES.COUNTDOWN: 
        return { 
          color: '#fbbf24', 
          bg: 'rgba(251, 191, 36, 0.1)',
          text: 'GET READY',
          icon: '⏳',
          pulse: true
        };
      case WORKOUT_STATES.WORK: 
        return { 
          color: '#ef4444', 
          bg: 'rgba(239, 68, 68, 0.1)',
          text: 'PUSH HARD',
          icon: '🔥',
          pulse: false
        };
      case WORKOUT_STATES.REST: 
        return { 
          color: '#10b981', 
          bg: 'rgba(16, 185, 129, 0.1)',
          text: 'RECOVER',
          icon: '😮‍💨',
          pulse: false
        };
      case WORKOUT_STATES.COMPLETE: 
        return { 
          color: '#3b82f6', 
          bg: 'rgba(59, 130, 246, 0.1)',
          text: 'WORKOUT COMPLETE',
          icon: '🎉',
          pulse: false
        };
      case WORKOUT_STATES.PAUSED: 
        return { 
          color: '#6b7280', 
          bg: 'rgba(107, 114, 128, 0.1)',
          text: 'PAUSED',
          icon: '⏸️',
          pulse: true
        };
      default: 
        return { 
          color: '#6b7280', 
          bg: 'rgba(107, 114, 128, 0.1)',
          text: 'READY',
          icon: '⏹️',
          pulse: false
        };
    }
  };

  const theme = getStateTheme();
  const isActive = state !== WORKOUT_STATES.IDLE && state !== WORKOUT_STATES.COMPLETE;

  const getUpcomingIntervals = () => {
    if (!isActive || !config) return [];
    
    const upcoming = [];
    let startInterval = state === WORKOUT_STATES.REST ? currentInterval + 1 : currentInterval;
    
    for (let i = startInterval; i <= Math.min(startInterval + 2, totalIntervals); i++) {
      if (i <= totalIntervals) {
        upcoming.push({
          number: i,
          type: 'work',
          duration: config.workDuration
        });
      }
    }
    
    return upcoming;
  };

  const upcomingIntervals = getUpcomingIntervals();

  return (
    <div style={styles.container}>
      <div style={{ ...styles.mainDisplay, backgroundColor: theme.bg }}>
        <div style={styles.stateIndicator}>
          <span style={styles.stateIcon}>{theme.icon}</span>
          <h2 style={{ ...styles.stateText, color: theme.color, ...(theme.pulse ? styles.pulse : {}) }}>
            {theme.text}
          </h2>
        </div>

        {isActive && (
          <>
            <div style={styles.timerSection}>
              <div style={styles.mainTimer}>
                <span style={{ ...styles.timerValue, color: theme.color }}>
                  {formatTime(timeRemaining)}
                </span>
              </div>
              
              <div style={styles.intervalProgress}>
                <div style={styles.intervalCounter}>
                  <span style={styles.intervalCurrent}>{currentInterval}</span>
                  <span style={styles.intervalDivider}>/</span>
                  <span style={styles.intervalTotal}>{totalIntervals}</span>
                </div>
                <div style={styles.intervalLabel}>INTERVAL</div>
              </div>
            </div>

            {/* Real-time rowing metrics */}
            {connected && rowData && (
              <div style={styles.liveMetrics}>
                <div style={styles.metricItem}>
                  <span style={styles.metricValue}>
                    {rowData?.generalStatus?.distanceM?.toFixed(0) || '0'}m
                  </span>
                  <span style={styles.metricLabel}>DISTANCE</span>
                </div>
                <div style={styles.metricItem}>
                  <span style={styles.metricValue}>
                    {rowData?.additionalStatus1?.strokeRateSPM || '0'}
                  </span>
                  <span style={styles.metricLabel}>STROKE RATE</span>
                </div>
                <div style={styles.metricItem}>
                  <span style={styles.metricValue}>
                    {rowData?.additionalStatus1?.averagePowerWatt || '0'}W
                  </span>
                  <span style={styles.metricLabel}>POWER</span>
                </div>
              </div>
            )}

            <div style={styles.progressSection}>
              <div style={styles.progressLabel}>Interval Progress</div>
              <div style={styles.progressBar}>
                <div 
                  style={{
                    ...styles.progressFill,
                    width: `${getProgressPercentage()}%`,
                    backgroundColor: theme.color
                  }}
                />
              </div>
              
              <div style={{ ...styles.progressLabel, marginTop: '16px' }}>Overall Progress</div>
              <div style={styles.progressBar}>
                <div 
                  style={{
                    ...styles.progressFill,
                    width: `${getWorkoutProgress()}%`,
                    backgroundColor: '#8b5cf6'
                  }}
                />
              </div>
            </div>
          </>
        )}

        {state === WORKOUT_STATES.COMPLETE && (
          <div style={styles.completeStats}>
            <div style={styles.completeStat}>
              <span style={styles.completeValue}>{totalIntervals}</span>
              <span style={styles.completeLabel}>Intervals Completed</span>
            </div>
            <div style={styles.completeStat}>
              <span style={styles.completeValue}>{formatTime(totalElapsed)}</span>
              <span style={styles.completeLabel}>Total Time</span>
            </div>
          </div>
        )}
      </div>

      {isActive && upcomingIntervals.length > 0 && (
        <div style={styles.upcomingSection}>
          <h3 style={styles.upcomingTitle}>Next Up</h3>
          <div style={styles.upcomingIntervals}>
            {upcomingIntervals.map((interval, index) => (
              <div key={interval.number} style={{ 
                ...styles.upcomingInterval,
                opacity: 1 - (index * 0.3)
              }}>
                <span style={styles.upcomingNumber}>#{interval.number}</span>
                <span style={styles.upcomingDuration}>{formatTime(interval.duration)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={styles.statsBar}>
        <div style={styles.stat}>
          <span style={styles.statIcon}>⏱️</span>
          <div style={styles.statContent}>
            <span style={styles.statValue}>{formatTime(totalElapsed)}</span>
            <span style={styles.statLabel}>Elapsed</span>
          </div>
        </div>
        
        {config?.targetPower && (
          <div style={styles.stat}>
            <span style={styles.statIcon}>⚡</span>
            <div style={styles.statContent}>
              <span style={styles.statValue}>{config.targetPower}W</span>
              <span style={styles.statLabel}>Target Power</span>
            </div>
          </div>
        )}
        
        {config?.targetStrokeRate && (
          <div style={styles.stat}>
            <span style={styles.statIcon}>🚣</span>
            <div style={styles.statContent}>
              <span style={styles.statValue}>{config.targetStrokeRate}</span>
              <span style={styles.statLabel}>Target SPM</span>
            </div>
          </div>
        )}

        {intervalData && intervalData.length > 0 && (
          <div style={styles.stat}>
            <span style={styles.statIcon}>📊</span>
            <div style={styles.statContent}>
              <span style={styles.statValue}>
                {Math.round(intervalData.reduce((sum, d) => sum + (d.avgPower || 0), 0) / intervalData.length)}W
              </span>
              <span style={styles.statLabel}>Avg Power</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '900px',
    margin: '0 auto'
  },
  mainDisplay: {
    borderRadius: '20px',
    padding: '32px',
    marginBottom: '20px',
    border: '2px solid rgba(255, 255, 255, 0.1)',
    backdropFilter: 'blur(10px)',
    background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.9) 0%, rgba(15, 23, 42, 0.9) 100%)'
  },
  stateIndicator: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '16px',
    marginBottom: '24px'
  },
  stateIcon: {
    fontSize: '36px'
  },
  stateText: {
    fontSize: '28px',
    fontWeight: '800',
    letterSpacing: '2px',
    margin: 0,
    textTransform: 'uppercase'
  },
  pulse: {
    animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite'
  },
  timerSection: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '48px',
    marginBottom: '32px'
  },
  mainTimer: {
    textAlign: 'center'
  },
  timerValue: {
    fontSize: '84px',
    fontWeight: '700',
    fontFamily: 'system-ui, -apple-system, "Segoe UI", monospace',
    lineHeight: '1',
    textShadow: '0 4px 20px rgba(0, 0, 0, 0.3)'
  },
  intervalProgress: {
    textAlign: 'center'
  },
  intervalCounter: {
    display: 'flex',
    alignItems: 'baseline',
    gap: '8px',
    justifyContent: 'center'
  },
  intervalCurrent: {
    fontSize: '48px',
    fontWeight: '700',
    color: '#f3f4f6'
  },
  intervalDivider: {
    fontSize: '24px',
    color: '#6b7280'
  },
  intervalTotal: {
    fontSize: '28px',
    color: '#9ca3af'
  },
  intervalLabel: {
    fontSize: '12px',
    color: '#6b7280',
    letterSpacing: '1px',
    marginTop: '8px'
  },
  progressSection: {
    marginTop: '24px'
  },
  progressLabel: {
    fontSize: '12px',
    color: '#9ca3af',
    marginBottom: '8px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  },
  progressBar: {
    height: '12px',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: '6px',
    overflow: 'hidden',
    position: 'relative'
  },
  progressFill: {
    height: '100%',
    transition: 'width 1s linear',
    borderRadius: '6px',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.2)'
  },
  upcomingSection: {
    background: 'rgba(255, 255, 255, 0.05)',
    borderRadius: '12px',
    padding: '16px',
    marginBottom: '20px'
  },
  upcomingTitle: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#9ca3af',
    marginBottom: '12px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  },
  upcomingIntervals: {
    display: 'flex',
    gap: '12px'
  },
  upcomingInterval: {
    background: 'rgba(255, 255, 255, 0.1)',
    borderRadius: '8px',
    padding: '12px 16px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    transition: 'opacity 0.3s ease'
  },
  upcomingNumber: {
    fontWeight: '600',
    color: '#e5e7eb'
  },
  upcomingDuration: {
    color: '#9ca3af',
    fontSize: '14px'
  },
  statsBar: {
    display: 'flex',
    gap: '16px',
    flexWrap: 'wrap',
    justifyContent: 'center',
    background: 'rgba(255, 255, 255, 0.05)',
    borderRadius: '12px',
    padding: '20px'
  },
  stat: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '0 16px'
  },
  statIcon: {
    fontSize: '20px'
  },
  statContent: {
    display: 'flex',
    flexDirection: 'column'
  },
  statValue: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#f3f4f6'
  },
  statLabel: {
    fontSize: '11px',
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  },
  completeStats: {
    display: 'flex',
    justifyContent: 'center',
    gap: '48px',
    marginTop: '32px'
  },
  completeStat: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '8px'
  },
  completeValue: {
    fontSize: '48px',
    fontWeight: '700',
    color: '#3b82f6'
  },
  completeLabel: {
    fontSize: '14px',
    color: '#9ca3af',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  },
  liveMetrics: {
    display: 'flex',
    justifyContent: 'space-around',
    padding: '20px',
    marginTop: '20px',
    marginBottom: '20px',
    background: 'rgba(255, 255, 255, 0.05)',
    borderRadius: '12px',
    border: '1px solid rgba(255, 255, 255, 0.1)'
  },
  metricItem: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '4px'
  },
  metricValue: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#f3f4f6'
  },
  metricLabel: {
    fontSize: '10px',
    color: '#9ca3af',
    textTransform: 'uppercase',
    letterSpacing: '1px'
  }
};

export default WorkoutDisplay;