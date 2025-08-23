import React, { useState, useEffect, useRef } from "react";
import { useConcept2Bluetooth } from "./useConcept2Rower";
import IntervalConfig from "./IntervalConfig";
import { useIntervalTimer, WORKOUT_STATES } from "./useIntervalTimer";
import { useAudioAlerts } from "./useAudioAlerts";
import { useWorkoutHistory } from "./useWorkoutHistory";
import WorkoutSummary from "./WorkoutSummary";
import WorkoutHistory from "./WorkoutHistory";
import EnhancedMetrics from "./components/EnhancedMetrics";
import WorkoutDisplay from "./components/WorkoutDisplay";
import CoachingFeedback from "./components/CoachingFeedback";

export default function Concept2Monitor() {
  const { connected, connect, disconnect, rowData } = useConcept2Bluetooth();
  const [workoutConfig, setWorkoutConfig] = useState(null);
  const [showConfig, setShowConfig] = useState(true);
  const [showHistory, setShowHistory] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  
  const timer = useIntervalTimer(workoutConfig, rowData, connected);
  useAudioAlerts(timer.state, timer.timeRemaining);
  const workoutHistory = useWorkoutHistory();

  // Track interval start distance and metrics
  const intervalStartDistanceRef = useRef(0);
  const intervalMetricsRef = useRef({ powers: [], strokeRates: [], paces: [] });
  const lastIntervalRef = useRef(0);

  useEffect(() => {
    if (timer.state === WORKOUT_STATES.WORK && rowData) {
      // When starting a new interval, reset tracking
      if (timer.currentInterval !== lastIntervalRef.current) {
        intervalStartDistanceRef.current = rowData.generalStatus?.distanceM || 0;
        intervalMetricsRef.current = { powers: [], strokeRates: [], paces: [] };
        lastIntervalRef.current = timer.currentInterval;
      }

      // Collect metrics during the interval
      const currentPower = rowData.additionalStatus1?.averagePowerWatt;
      const currentStrokeRate = rowData.additionalStatus1?.strokeRateSPM;
      const currentPace = rowData.additionalStatus1?.currentPaceSecPer500m;

      if (currentPower > 0) intervalMetricsRef.current.powers.push(currentPower);
      if (currentStrokeRate > 0) intervalMetricsRef.current.strokeRates.push(currentStrokeRate);
      if (currentPace > 0) intervalMetricsRef.current.paces.push(currentPace);

      // Calculate interval metrics
      const intervalDistance = (rowData.generalStatus?.distanceM || 0) - intervalStartDistanceRef.current;
      const avgPower = intervalMetricsRef.current.powers.length > 0 
        ? intervalMetricsRef.current.powers.reduce((a, b) => a + b, 0) / intervalMetricsRef.current.powers.length
        : 0;
      const avgStrokeRate = intervalMetricsRef.current.strokeRates.length > 0
        ? intervalMetricsRef.current.strokeRates.reduce((a, b) => a + b, 0) / intervalMetricsRef.current.strokeRates.length
        : 0;
      const avgPace = intervalMetricsRef.current.paces.length > 0
        ? intervalMetricsRef.current.paces.reduce((a, b) => a + b, 0) / intervalMetricsRef.current.paces.length
        : 0;

      const intervalMetrics = {
        avgPower: Math.round(avgPower),
        avgStrokeRate: Math.round(avgStrokeRate),
        distance: Math.round(intervalDistance),
        avgPace: avgPace
      };
      timer.recordIntervalData(intervalMetrics);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timer.state, timer.currentInterval, timer.recordIntervalData, rowData]);

  useEffect(() => {
    if (timer.state === WORKOUT_STATES.COMPLETE) {
      setShowSummary(true);
    }
  }, [timer.state]);

  // Start workout when config is set
  useEffect(() => {
    if (workoutConfig && !showConfig && timer.state === WORKOUT_STATES.IDLE) {
      timer.startWorkout();
    }
  }, [workoutConfig, showConfig, timer.state, timer.startWorkout]);

  const handleStartWorkout = (config) => {
    setWorkoutConfig(config);
    setShowConfig(false);
    // Timer will start via useEffect when workoutConfig changes
  };

  const handleStopWorkout = () => {
    timer.stopWorkout();
    setShowConfig(true);
    setShowSummary(false);
    setWorkoutConfig(null);
  };

  const handleSaveWorkout = (workoutData) => {
    workoutHistory.saveWorkout({
      ...workoutData,
      totalTime: timer.totalElapsed,
      totalDistance: rowData?.generalStatus?.distanceM || 0
    });
    setShowSummary(false);
    setShowConfig(true);
    setWorkoutConfig(null);
    timer.stopWorkout();
  };

  const handleDiscardWorkout = () => {
    setShowSummary(false);
    setShowConfig(true);
    setWorkoutConfig(null);
    timer.stopWorkout();
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <div style={styles.headerTop}>
          <div style={styles.logoSection}>
            <div style={styles.logo}>🚣‍♂️</div>
            <div>
              <h1 style={styles.title}>Concept2 PM5 Interval Trainer</h1>
              <p style={styles.tagline}>Advanced training for serious rowers</p>
            </div>
          </div>
          
          <div style={styles.connectionCard}>
            <div style={styles.connectionIndicator}>
              <div style={{
                ...styles.statusDot,
                backgroundColor: connected ? '#22c55e' : '#6b7280'
              }}></div>
              <div>
                <div style={styles.connectionLabel}>
                  {connected ? 'PM5 Connected' : 'Not Connected'}
                </div>
                <div style={styles.connectionDetail}>
                  {connected ? 'Ready to row' : 'Connect your rower to start'}
                </div>
              </div>
            </div>
            <button 
              onClick={connected ? disconnect : connect} 
              style={{
                ...styles.connectionButton,
                backgroundColor: connected ? '#ef4444' : '#3b82f6'
              }}
            >
              {connected ? 'Disconnect' : 'Connect to Rower'}
            </button>
          </div>
        </div>

        <nav style={styles.navigationTabs}>
          <button 
            onClick={() => { setShowHistory(false); setShowConfig(true); }}
            style={{
              ...styles.tabButton,
              ...(showConfig && !showHistory ? styles.activeTab : {})
            }}
          >
            <span style={styles.tabIcon}>💪</span>
            <span>Workout</span>
          </button>
          <button 
            onClick={() => { setShowHistory(true); setShowConfig(false); }}
            style={{
              ...styles.tabButton,
              ...(showHistory ? styles.activeTab : {})
            }}
          >
            <span style={styles.tabIcon}>📊</span>
            <span>History</span>
            {workoutHistory.history.length > 0 && (
              <span style={styles.badge}>{workoutHistory.history.length}</span>
            )}
          </button>
        </nav>
      </header>

      <div style={styles.content}>
        {showHistory ? (
          <WorkoutHistory 
            history={workoutHistory.history}
            stats={workoutHistory.getStats()}
            onDelete={workoutHistory.deleteWorkout}
            onClear={workoutHistory.clearHistory}
            saveToFile={workoutHistory.saveToFile}
            loadFromFile={workoutHistory.loadFromFile}
            isFileSystemSupported={workoutHistory.isFileSystemSupported}
          />
        ) : showSummary ? (
          <WorkoutSummary 
            workoutData={{ totalElapsed: timer.totalElapsed }}
            intervalData={timer.intervalData}
            config={workoutConfig}
            onSave={handleSaveWorkout}
            onDiscard={handleDiscardWorkout}
          />
        ) : (timer.state === WORKOUT_STATES.IDLE && showConfig) ? (
          <IntervalConfig onStartWorkout={handleStartWorkout} connected={connected} workoutHistory={workoutHistory} />
        ) : (
        <>
          <WorkoutDisplay 
            state={timer.state}
            currentInterval={timer.currentInterval}
            totalIntervals={timer.totalIntervals}
            timeRemaining={timer.timeRemaining}
            totalElapsed={timer.isActive ? timer.totalElapsed : Math.floor(rowData?.generalStatus?.elapsedTimeSec || 0)}
            config={workoutConfig}
            intervalData={timer.intervalData}
            rowData={rowData}
            connected={connected}
          />
          
          {connected && (
            <>
              <CoachingFeedback 
                rowData={rowData}
                targetPower={timer.getCurrentTargets?.()?.power || workoutConfig?.targetPower}
                targetStrokeRate={timer.getCurrentTargets?.()?.strokeRate || workoutConfig?.targetStrokeRate}
                state={timer.state}
              />
              <EnhancedMetrics 
                rowData={rowData}
                targetPower={timer.getCurrentTargets?.()?.power || workoutConfig?.targetPower}
                targetStrokeRate={timer.getCurrentTargets?.()?.strokeRate || workoutConfig?.targetStrokeRate}
                intervalData={timer.intervalData}
              />
            </>
          )}

          <div style={styles.controls}>
            {timer.state === WORKOUT_STATES.PAUSED ? (
              <button onClick={timer.resumeWorkout} style={styles.resumeButton}>
                Resume
              </button>
            ) : (timer.state === WORKOUT_STATES.WORK || timer.state === WORKOUT_STATES.REST || timer.state === WORKOUT_STATES.COUNTDOWN) ? (
              <button onClick={timer.pauseWorkout} style={styles.pauseButton}>
                Pause
              </button>
            ) : null}
            
            {(timer.state !== WORKOUT_STATES.IDLE) ? (
              <button onClick={handleStopWorkout} style={styles.stopButton}>
                {timer.state === WORKOUT_STATES.COMPLETE ? 'New Workout' : 'End Workout Early'}
              </button>
            ) : null}
          </div>
        </>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0'
  },
  content: {
    padding: '0 20px 20px 20px'
  },
  header: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    borderRadius: '0 0 30px 30px',
    padding: '30px',
    marginBottom: '30px',
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.2)'
  },
  headerTop: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
    flexWrap: 'wrap',
    gap: '20px'
  },
  logoSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px'
  },
  logo: {
    fontSize: '48px',
    background: 'rgba(255, 255, 255, 0.2)',
    borderRadius: '16px',
    width: '70px',
    height: '70px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  title: {
    margin: 0,
    fontSize: '28px',
    fontWeight: '700',
    color: 'white',
    letterSpacing: '-0.5px'
  },
  tagline: {
    margin: '4px 0 0 0',
    fontSize: '14px',
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '400'
  },
  connectionCard: {
    background: 'rgba(255, 255, 255, 0.15)',
    backdropFilter: 'blur(10px)',
    borderRadius: '16px',
    padding: '16px 20px',
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
    border: '1px solid rgba(255, 255, 255, 0.2)'
  },
  connectionIndicator: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  statusDot: {
    width: '12px',
    height: '12px',
    borderRadius: '50%',
    boxShadow: '0 0 10px currentColor'
  },
  connectionLabel: {
    fontSize: '14px',
    fontWeight: '600',
    color: 'white'
  },
  connectionDetail: {
    fontSize: '12px',
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: '2px'
  },
  connectionButton: {
    padding: '10px 20px',
    border: 'none',
    borderRadius: '10px',
    color: 'white',
    fontWeight: '600',
    fontSize: '14px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
  },
  navigationTabs: {
    display: 'flex',
    gap: '8px',
    background: 'rgba(0, 0, 0, 0.1)',
    borderRadius: '12px',
    padding: '4px'
  },
  tabButton: {
    flex: 1,
    padding: '12px 24px',
    background: 'transparent',
    border: 'none',
    borderRadius: '8px',
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    position: 'relative'
  },
  activeTab: {
    background: 'rgba(255, 255, 255, 0.2)',
    color: 'white',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
  },
  tabIcon: {
    fontSize: '20px'
  },
  badge: {
    background: '#ef4444',
    color: 'white',
    fontSize: '11px',
    fontWeight: '700',
    padding: '2px 6px',
    borderRadius: '10px',
    minWidth: '18px',
    textAlign: 'center',
    marginLeft: '4px'
  },
  connectionStatus: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '20px',
    padding: '10px',
    backgroundColor: '#f8f9fa',
    borderRadius: '8px'
  },
  navigation: {
    display: 'flex',
    gap: '10px',
    marginBottom: '20px'
  },
  navButton: {
    padding: '10px 20px',
    backgroundColor: '#f8f9fa',
    border: '1px solid #dee2e6',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '16px'
  },
  activeNavButton: {
    backgroundColor: '#007bff',
    color: 'white',
    borderColor: '#007bff'
  },
  metricsContainer: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: '20px',
    marginTop: '20px',
    padding: '20px',
    backgroundColor: '#f8f9fa',
    borderRadius: '8px'
  },
  metric: {
    textAlign: 'center'
  },
  metricLabel: {
    fontSize: '12px',
    color: '#6c757d',
    marginBottom: '5px',
    textTransform: 'uppercase'
  },
  metricValue: {
    fontSize: '28px',
    fontWeight: 'bold',
    fontFamily: 'monospace'
  },
  metricTarget: {
    fontSize: '12px',
    color: '#6c757d',
    marginTop: '5px'
  },
  controls: {
    display: 'flex',
    gap: '10px',
    justifyContent: 'center',
    marginTop: '20px'
  },
  pauseButton: {
    padding: '12px 24px',
    backgroundColor: '#ffc107',
    color: 'black',
    border: 'none',
    borderRadius: '4px',
    fontSize: '16px',
    cursor: 'pointer'
  },
  resumeButton: {
    padding: '12px 24px',
    backgroundColor: '#28a745',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    fontSize: '16px',
    cursor: 'pointer'
  },
  stopButton: {
    padding: '12px 24px',
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    fontSize: '16px',
    cursor: 'pointer'
  }
};
