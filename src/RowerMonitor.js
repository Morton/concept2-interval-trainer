import React, { useState, useEffect } from "react";
import { useConcept2Bluetooth } from "./useConcept2Rower";
import IntervalConfig from "./IntervalConfig";
import IntervalDisplay from "./IntervalDisplay";
import { useIntervalTimer, WORKOUT_STATES } from "./useIntervalTimer";
import { useAudioAlerts } from "./useAudioAlerts";
import { useWorkoutHistory } from "./useWorkoutHistory";
import WorkoutSummary from "./WorkoutSummary";
import WorkoutHistory from "./WorkoutHistory";

function DisplayWattageAndStrokeRate({ rowData, targetPower, targetStrokeRate }) {
  if (!rowData || !rowData.additionalStatus1 || !rowData.additionalStrokeData) {
    return <p>Waiting for data...</p>;
  }

  const watts = rowData.additionalStrokeData.strokePowerWatt || 0;
  const strokesPerMinute = rowData.additionalStatus1.strokeRateSPM || 0;

  const getPowerColor = () => {
    if (!targetPower) return 'white';
    const diff = Math.abs(watts - targetPower);
    if (diff <= 10) return '#28a745';
    if (diff <= 25) return '#ffc107';
    return '#dc3545';
  };

  const getStrokeRateColor = () => {
    if (!targetStrokeRate) return 'white';
    const diff = Math.abs(strokesPerMinute - targetStrokeRate);
    if (diff <= 2) return '#28a745';
    if (diff <= 4) return '#ffc107';
    return '#dc3545';
  };

  return (
    <div style={styles.metricsContainer}>
      <div style={styles.metric}>
        <div style={styles.metricLabel}>Power</div>
        <div style={{ ...styles.metricValue, color: getPowerColor() }}>
          {watts} W
        </div>
        {targetPower && (
          <div style={styles.metricTarget}>Target: {targetPower} W</div>
        )}
      </div>
      
      <div style={styles.metric}>
        <div style={styles.metricLabel}>Stroke Rate</div>
        <div style={{ ...styles.metricValue, color: getStrokeRateColor() }}>
          {strokesPerMinute} spm
        </div>
        {targetStrokeRate && (
          <div style={styles.metricTarget}>Target: {targetStrokeRate} spm</div>
        )}
      </div>

      <div style={styles.metric}>
        <div style={styles.metricLabel}>Distance</div>
        <div style={styles.metricValue}>
          {(rowData.generalStatus?.distanceM || 0).toFixed(1)} m
        </div>
      </div>

      <div style={styles.metric}>
        <div style={styles.metricLabel}>Pace</div>
        <div style={styles.metricValue}>
          {formatPace(rowData.additionalStatus1?.currentPaceSecPer500m || 0)}
        </div>
      </div>
    </div>
  );
}

function formatPace(secondsPer500m) {
  if (secondsPer500m === 0) return '--:--';
  const mins = Math.floor(secondsPer500m / 60);
  const secs = Math.floor(secondsPer500m % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export default function Concept2Monitor() {
  const { connected, connect, disconnect, rowData } = useConcept2Bluetooth();
  const [workoutConfig, setWorkoutConfig] = useState(null);
  const [showConfig, setShowConfig] = useState(true);
  const [showHistory, setShowHistory] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  
  const timer = useIntervalTimer(workoutConfig);
  useAudioAlerts(timer.state, timer.timeRemaining);
  const workoutHistory = useWorkoutHistory();

  useEffect(() => {
    if (timer.state === WORKOUT_STATES.WORK && rowData) {
      const intervalMetrics = {
        avgPower: rowData.additionalStatus1?.averagePowerWatt || 0,
        avgStrokeRate: rowData.additionalStatus1?.strokeRateSPM || 0,
        distance: rowData.generalStatus?.distanceM || 0,
        avgPace: rowData.additionalStatus1?.averagePaceSecPer500m || 0
      };
      timer.recordIntervalData(intervalMetrics);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timer.state, timer.recordIntervalData, rowData]);

  useEffect(() => {
    if (timer.state === WORKOUT_STATES.COMPLETE) {
      setShowSummary(true);
    }
  }, [timer.state]);

  const handleStartWorkout = (config) => {
    setWorkoutConfig(config);
    setShowConfig(false);
    timer.startWorkout();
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
      <h1>Concept2 PM5 Interval Trainer</h1>
      
      <div style={styles.connectionStatus}>
        {connected ? (
          <>
            <span style={styles.connectedText}>✓ Connected</span>
            <button onClick={disconnect} style={styles.disconnectButton}>
              Disconnect
            </button>
          </>
        ) : (
          <>
            <span style={styles.disconnectedText}>○ Not Connected</span>
            <button onClick={connect} style={styles.connectButton}>
              Connect to Rower
            </button>
          </>
        )}
      </div>

      <div style={styles.navigation}>
        <button 
          onClick={() => { setShowHistory(false); setShowConfig(true); }}
          style={{ ...styles.navButton, ...(showConfig && !showHistory ? styles.activeNavButton : {}) }}
        >
          Workout
        </button>
        <button 
          onClick={() => { setShowHistory(true); setShowConfig(false); }}
          style={{ ...styles.navButton, ...(showHistory ? styles.activeNavButton : {}) }}
        >
          History ({workoutHistory.history.length})
        </button>
      </div>

      {showHistory ? (
        <WorkoutHistory 
          history={workoutHistory.history}
          stats={workoutHistory.getStats()}
          onDelete={workoutHistory.deleteWorkout}
          onClear={workoutHistory.clearHistory}
        />
      ) : showSummary ? (
        <WorkoutSummary 
          workoutData={{ totalElapsed: timer.totalElapsed }}
          intervalData={timer.intervalData}
          config={workoutConfig}
          onSave={handleSaveWorkout}
          onDiscard={handleDiscardWorkout}
        />
      ) : showConfig && !timer.isActive ? (
        <IntervalConfig onStartWorkout={handleStartWorkout} connected={connected} />
      ) : (
        <>
          <IntervalDisplay 
            state={timer.state}
            currentInterval={timer.currentInterval}
            totalIntervals={timer.totalIntervals}
            timeRemaining={timer.timeRemaining}
            totalElapsed={timer.isActive ? timer.totalElapsed : Math.floor(rowData?.generalStatus?.elapsedTimeSec || 0)}
            config={workoutConfig}
          />
          
          {connected && (
            <DisplayWattageAndStrokeRate 
              rowData={rowData}
              targetPower={workoutConfig?.targetPower}
              targetStrokeRate={workoutConfig?.targetStrokeRate}
            />
          )}

          <div style={styles.controls}>
            {timer.state === WORKOUT_STATES.PAUSED ? (
              <button onClick={timer.resumeWorkout} style={styles.resumeButton}>
                Resume
              </button>
            ) : timer.isActive ? (
              <button onClick={timer.pauseWorkout} style={styles.pauseButton}>
                Pause
              </button>
            ) : null}
            
            {timer.isActive || timer.state === WORKOUT_STATES.COMPLETE ? (
              <button onClick={handleStopWorkout} style={styles.stopButton}>
                {timer.state === WORKOUT_STATES.COMPLETE ? 'New Workout' : 'Stop Workout'}
              </button>
            ) : null}
          </div>
        </>
      )}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '800px',
    margin: '0 auto',
    padding: '20px'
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
  connectedText: {
    color: '#28a745',
    fontWeight: 'bold'
  },
  disconnectedText: {
    color: '#6c757d'
  },
  connectButton: {
    padding: '8px 16px',
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  },
  disconnectButton: {
    padding: '8px 16px',
    backgroundColor: '#6c757d',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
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
