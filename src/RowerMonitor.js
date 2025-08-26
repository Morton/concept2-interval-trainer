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
import HeartRateMonitor from "./components/HeartRateMonitor";
import UnifiedHeartRateDisplay from "./components/UnifiedHeartRateDisplay";
import { useAppleWatchHeartRate } from "./useAppleWatchHeartRate";
import { useHeartRateManager } from "./useHeartRateManager";

export default function Concept2Monitor() {
  const { connected, connect, disconnect, rowData } = useConcept2Bluetooth();
  const [workoutConfig, setWorkoutConfig] = useState(null);
  const [showConfig, setShowConfig] = useState(true);
  const [showHistory, setShowHistory] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [showDevices, setShowDevices] = useState(false);
  
  const timer = useIntervalTimer(workoutConfig, rowData, connected);
  useAudioAlerts(timer.state, timer.timeRemaining);
  const workoutHistory = useWorkoutHistory();
  
  // Heart rate management
  const appleWatch = useAppleWatchHeartRate();
  const heartRateManager = useHeartRateManager(rowData, appleWatch);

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
            onClick={() => { setShowHistory(false); setShowConfig(true); setShowDevices(false); }}
            style={{
              ...styles.tabButton,
              ...(showConfig && !showHistory && !showDevices ? styles.activeTab : {})
            }}
          >
            <span style={styles.tabIcon}>💪</span>
            <span>Workout</span>
          </button>
          <button 
            onClick={() => { setShowHistory(true); setShowConfig(false); setShowDevices(false); }}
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
          <button 
            onClick={() => { setShowHistory(false); setShowConfig(false); setShowDevices(true); }}
            style={{
              ...styles.tabButton,
              ...(showDevices ? styles.activeTab : {})
            }}
          >
            <span style={styles.tabIcon}>📱</span>
            <span>Devices</span>
          </button>
        </nav>
      </header>

      {/* Unified Heart Rate Display */}
      <div style={{ padding: '0 var(--space-5)', marginBottom: 'var(--space-4)' }}>
        <UnifiedHeartRateDisplay 
          heartRateManager={heartRateManager}
          compact={true} 
          showSource={true}
        />
      </div>

      <div style={styles.content}>
        {showDevices ? (
          <div>
            <h2 style={{ color: 'var(--text-primary)', marginBottom: 'var(--space-6)' }}>Device Connections</h2>
            <div style={{ display: 'grid', gap: 'var(--space-6)', maxWidth: '800px' }}>
              {/* PM5 Rower Connection */}
              <div>
                <h3 style={{ color: 'var(--text-primary)', marginBottom: 'var(--space-4)' }}>Concept2 PM5 Rower</h3>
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
                        {connected ? 'Ready to row' : 'Connect your rower to start training'}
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
                    {connected ? 'Disconnect' : 'Connect Rower'}
                  </button>
                </div>
              </div>

              {/* Heart Rate Monitor */}
              <div>
                <h3 style={{ color: 'var(--text-primary)', marginBottom: 'var(--space-4)' }}>Apple Watch Heart Rate</h3>
                <HeartRateMonitor 
                  showConnectionButton={true}
                  appleWatch={appleWatch}
                />
                
                {/* Unified Heart Rate Status */}
                <div style={{ marginTop: 'var(--space-4)' }}>
                  <h4 style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-3)', fontSize: 'var(--text-sm)' }}>
                    Active Heart Rate Source
                  </h4>
                  <UnifiedHeartRateDisplay 
                    heartRateManager={heartRateManager}
                    variant="tertiary"
                    showSource={true}
                  />
                </div>
              </div>
            </div>
          </div>
        ) : showHistory ? (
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
    padding: '0 var(--space-5) var(--space-5) var(--space-5)'
  },
  header: {
    background: 'linear-gradient(135deg, var(--primary-500) 0%, var(--state-complete) 100%)',
    borderRadius: '0 0 var(--radius-3xl) var(--radius-3xl)',
    padding: 'var(--space-8)',
    marginBottom: 'var(--space-8)',
    boxShadow: 'var(--shadow-lg)'
  },
  headerTop: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 'var(--space-6)',
    flexWrap: 'wrap',
    gap: 'var(--space-5)'
  },
  logoSection: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-4)'
  },
  logo: {
    fontSize: 'var(--text-5xl)',
    background: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 'var(--radius-xl)',
    width: '70px',
    height: '70px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  title: {
    margin: 0,
    fontSize: 'var(--text-3xl)',
    fontWeight: 'var(--font-bold)',
    color: 'white',
    letterSpacing: '-0.5px'
  },
  tagline: {
    margin: 'var(--space-1) 0 0 0',
    fontSize: 'var(--text-sm)',
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: 'var(--font-regular)'
  },
  connectionCard: {
    background: 'rgba(255, 255, 255, 0.15)',
    backdropFilter: 'blur(10px)',
    borderRadius: 'var(--radius-xl)',
    padding: 'var(--space-4) var(--space-5)',
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-5)',
    border: '1px solid rgba(255, 255, 255, 0.2)'
  },
  connectionIndicator: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-3)'
  },
  statusDot: {
    width: 'var(--space-3)',
    height: 'var(--space-3)',
    borderRadius: '50%',
    boxShadow: '0 0 10px currentColor'
  },
  connectionLabel: {
    fontSize: 'var(--text-sm)',
    fontWeight: 'var(--font-semibold)',
    color: 'white'
  },
  connectionDetail: {
    fontSize: 'var(--text-xs)',
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 'var(--space-1)'
  },
  connectionButton: {
    padding: 'var(--space-2) var(--space-5)',
    border: 'none',
    borderRadius: 'var(--radius-md)',
    color: 'white',
    fontWeight: 'var(--font-semibold)',
    fontSize: 'var(--text-sm)',
    cursor: 'pointer',
    transition: 'all var(--transition-slow) ease',
    boxShadow: 'var(--shadow-md)'
  },
  navigationTabs: {
    display: 'flex',
    gap: 'var(--space-2)',
    background: 'rgba(0, 0, 0, 0.1)',
    borderRadius: 'var(--radius-lg)',
    padding: 'var(--space-1)'
  },
  tabButton: {
    flex: 1,
    padding: 'var(--space-3) var(--space-6)',
    background: 'transparent',
    border: 'none',
    borderRadius: 'var(--radius-md)',
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 'var(--text-base)',
    fontWeight: 'var(--font-semibold)',
    cursor: 'pointer',
    transition: 'all var(--transition-slow) ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 'var(--space-2)',
    position: 'relative'
  },
  activeTab: {
    background: 'rgba(255, 255, 255, 0.2)',
    color: 'white',
    boxShadow: 'var(--shadow-sm)'
  },
  tabIcon: {
    fontSize: 'var(--text-xl)'
  },
  badge: {
    background: 'var(--error)',
    color: 'white',
    fontSize: 'var(--text-xs)',
    fontWeight: 'var(--font-bold)',
    padding: 'var(--space-1) var(--space-2)',
    borderRadius: 'var(--radius-md)',
    minWidth: '18px',
    textAlign: 'center',
    marginLeft: 'var(--space-1)'
  },
  connectionStatus: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-3)',
    marginBottom: 'var(--space-5)',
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
