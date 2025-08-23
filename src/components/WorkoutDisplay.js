import React from 'react';
import { WORKOUT_STATES } from '../useIntervalTimer';
import MetricDisplay from './atoms/MetricDisplay';
import TimerDisplay from './atoms/TimerDisplay';
import ProgressBar from './atoms/ProgressBar';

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

  const getTimerState = () => {
    if (timeRemaining <= 10 && timeRemaining > 0) return 'warning';
    return 'default';
  };

  const getProgressColor = () => {
    switch (state) {
      case WORKOUT_STATES.WORK:
        return 'error';
      case WORKOUT_STATES.REST:
        return 'success';
      case WORKOUT_STATES.COUNTDOWN:
        return 'warning';
      default:
        return 'primary';
    }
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
          color: 'var(--state-ready)', 
          bg: 'var(--state-ready-bg)',
          text: 'GET READY',
          icon: '⏳',
          pulse: true
        };
      case WORKOUT_STATES.WORK: 
        return { 
          color: 'var(--state-work)', 
          bg: 'var(--state-work-bg)',
          text: 'PUSH HARD',
          icon: '🔥',
          pulse: false
        };
      case WORKOUT_STATES.REST: 
        return { 
          color: 'var(--state-rest)', 
          bg: 'var(--state-rest-bg)',
          text: 'RECOVER',
          icon: '😮‍💨',
          pulse: false
        };
      case WORKOUT_STATES.COMPLETE: 
        return { 
          color: 'var(--state-complete)', 
          bg: 'var(--state-complete-bg)',
          text: 'WORKOUT COMPLETE',
          icon: '🎉',
          pulse: false
        };
      case WORKOUT_STATES.PAUSED: 
        return { 
          color: 'var(--state-paused)', 
          bg: 'var(--state-paused-bg)',
          text: 'PAUSED',
          icon: '⏸️',
          pulse: true
        };
      default: 
        return { 
          color: 'var(--state-paused)', 
          bg: 'var(--state-paused-bg)',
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
    <div className="workout-display app-container">
      <div className="card card-lg" style={{ backgroundColor: theme.bg }}>
        <div className="flex items-center justify-center gap-4 mb-6">
          <span style={{ fontSize: 'var(--text-4xl)' }}>{theme.icon}</span>
          <h2 
            style={{ 
              fontSize: 'var(--text-3xl)', 
              fontWeight: 'var(--font-black)',
              letterSpacing: '2px',
              margin: 0,
              textTransform: 'uppercase',
              color: theme.color,
              ...(theme.pulse ? { animation: 'pulse 2s ease-in-out infinite' } : {})
            }}
          >
            {theme.text}
          </h2>
        </div>

        {isActive && (
          <>
            <div className="grid col-12 tablet:col-8 desktop:col-6 mx-auto gap-6 mb-8">
              <div className="col-8 flex justify-center">
                <TimerDisplay 
                  time={timeRemaining}
                  variant="primary"
                  state={getTimerState()}
                  animated={true}
                  showProgress={true}
                  maxTime={state === WORKOUT_STATES.WORK ? config?.workDuration : config?.restDuration}
                />
              </div>
              
              <div className="col-4 flex flex-col items-center justify-center">
                <div className="flex items-baseline gap-2">
                  <MetricDisplay 
                    value={currentInterval} 
                    variant="secondary" 
                    className="current-interval"
                  />
                  <span style={{ fontSize: 'var(--text-xl)', color: 'var(--text-muted)' }}>/</span>
                  <MetricDisplay 
                    value={totalIntervals} 
                    variant="tertiary" 
                    className="total-intervals"
                  />
                </div>
                <div 
                  style={{
                    fontSize: 'var(--text-xs)',
                    color: 'var(--text-muted)',
                    letterSpacing: '1px',
                    marginTop: 'var(--space-2)',
                    textTransform: 'uppercase'
                  }}
                >
                  INTERVAL
                </div>
              </div>
            </div>

            {/* Real-time rowing metrics */}
            {connected && rowData && (
              <div className="metrics-grid mb-6">
                <div className="card card-sm flex flex-col items-center gap-2">
                  <MetricDisplay 
                    value={rowData?.generalStatus?.distanceM?.toFixed(0) || '0'} 
                    unit="m"
                    variant="tertiary"
                  />
                  <span 
                    style={{
                      fontSize: 'var(--text-xs)',
                      color: 'var(--text-muted)',
                      textTransform: 'uppercase',
                      letterSpacing: '1px'
                    }}
                  >
                    DISTANCE
                  </span>
                </div>
                <div className="card card-sm flex flex-col items-center gap-2">
                  <MetricDisplay 
                    value={rowData?.additionalStatus1?.strokeRateSPM || '0'}
                    variant="tertiary"
                  />
                  <span 
                    style={{
                      fontSize: 'var(--text-xs)',
                      color: 'var(--text-muted)',
                      textTransform: 'uppercase',
                      letterSpacing: '1px'
                    }}
                  >
                    STROKE RATE
                  </span>
                </div>
                <div className="card card-sm flex flex-col items-center gap-2">
                  <MetricDisplay 
                    value={rowData?.additionalStatus1?.averagePowerWatt || '0'}
                    unit="W"
                    variant="tertiary"
                  />
                  <span 
                    style={{
                      fontSize: 'var(--text-xs)',
                      color: 'var(--text-muted)',
                      textTransform: 'uppercase',
                      letterSpacing: '1px'
                    }}
                  >
                    POWER
                  </span>
                </div>
              </div>
            )}

            <div className="mb-6">
              <div 
                style={{
                  fontSize: 'var(--text-xs)',
                  color: 'var(--text-muted)',
                  marginBottom: 'var(--space-2)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}
              >
                Interval Progress
              </div>
              <ProgressBar 
                value={getProgressPercentage()}
                color={getProgressColor()}
                size="md"
                animated={true}
              />
              
              <div 
                style={{
                  fontSize: 'var(--text-xs)',
                  color: 'var(--text-muted)',
                  marginBottom: 'var(--space-2)',
                  marginTop: 'var(--space-4)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}
              >
                Overall Progress
              </div>
              <ProgressBar 
                value={getWorkoutProgress()}
                color="primary"
                size="md"
                animated={true}
              />
            </div>
          </>
        )}

        {state === WORKOUT_STATES.COMPLETE && (
          <div className="flex justify-center gap-12 mt-8">
            <div className="flex flex-col items-center gap-2">
              <MetricDisplay 
                value={totalIntervals}
                variant="secondary"
                state="success"
              />
              <span 
                style={{
                  fontSize: 'var(--text-sm)',
                  color: 'var(--text-muted)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}
              >
                Intervals Completed
              </span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <TimerDisplay 
                time={totalElapsed}
                variant="secondary"
                state="success"
              />
              <span 
                style={{
                  fontSize: 'var(--text-sm)',
                  color: 'var(--text-muted)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}
              >
                Total Time
              </span>
            </div>
          </div>
        )}
      </div>

      {isActive && upcomingIntervals.length > 0 && (
        <div className="card mb-5">
          <h3 
            style={{
              fontSize: 'var(--text-sm)',
              fontWeight: 'var(--font-semibold)',
              color: 'var(--text-muted)',
              marginBottom: 'var(--space-3)',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}
          >
            Next Up
          </h3>
          <div className="flex gap-3">
            {upcomingIntervals.map((interval, index) => (
              <div 
                key={interval.number}
                className="card card-sm flex items-center gap-3" 
                style={{ opacity: 1 - (index * 0.3) }}
              >
                <span 
                  style={{
                    fontWeight: 'var(--font-semibold)',
                    color: 'var(--text-primary)'
                  }}
                >
                  #{interval.number}
                </span>
                <TimerDisplay 
                  time={interval.duration}
                  variant="tertiary"
                  format="MM:SS"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card flex flex-wrap justify-center gap-4">
        <div className="flex items-center gap-3 px-4">
          <span style={{ fontSize: 'var(--text-xl)' }}>⏱️</span>
          <div className="flex flex-col">
            <TimerDisplay 
              time={totalElapsed}
              variant="tertiary"
              format="MM:SS"
            />
            <span 
              style={{
                fontSize: 'var(--text-xs)',
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}
            >
              Elapsed
            </span>
          </div>
        </div>
        
        {config?.targetPower && (
          <div className="flex items-center gap-3 px-4">
            <span style={{ fontSize: 'var(--text-xl)' }}>⚡</span>
            <div className="flex flex-col">
              <MetricDisplay 
                value={config.targetPower}
                unit="W"
                variant="tertiary"
              />
              <span 
                style={{
                  fontSize: 'var(--text-xs)',
                  color: 'var(--text-muted)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}
              >
                Target Power
              </span>
            </div>
          </div>
        )}
        
        {config?.targetStrokeRate && (
          <div className="flex items-center gap-3 px-4">
            <span style={{ fontSize: 'var(--text-xl)' }}>🚣</span>
            <div className="flex flex-col">
              <MetricDisplay 
                value={config.targetStrokeRate}
                variant="tertiary"
              />
              <span 
                style={{
                  fontSize: 'var(--text-xs)',
                  color: 'var(--text-muted)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}
              >
                Target SPM
              </span>
            </div>
          </div>
        )}

        {intervalData && intervalData.length > 0 && (
          <div className="flex items-center gap-3 px-4">
            <span style={{ fontSize: 'var(--text-xl)' }}>📊</span>
            <div className="flex flex-col">
              <MetricDisplay 
                value={Math.round(intervalData.reduce((sum, d) => sum + (d.avgPower || 0), 0) / intervalData.length)}
                unit="W"
                variant="tertiary"
              />
              <span 
                style={{
                  fontSize: 'var(--text-xs)',
                  color: 'var(--text-muted)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}
              >
                Avg Power
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Styles are now managed through design tokens and utility classes
const styles = {};

export default WorkoutDisplay;