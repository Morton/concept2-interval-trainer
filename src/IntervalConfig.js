import React, { useState } from 'react';
import AdvancedWorkouts from './components/AdvancedWorkouts';

const PRESET_WORKOUTS = [
  { 
    name: '8x500m', 
    intervals: 8, 
    workDuration: 120, 
    restDuration: 90,
    targetPower: 250,
    targetStrokeRate: 28
  },
  { 
    name: '5x1000m', 
    intervals: 5, 
    workDuration: 240, 
    restDuration: 180,
    targetPower: 220,
    targetStrokeRate: 26
  },
  { 
    name: 'Pyramid', 
    intervals: 5, 
    workDuration: 180, 
    restDuration: 120,
    targetPower: 200,
    targetStrokeRate: 24,
    pyramid: [60, 120, 180, 120, 60]
  },
  { 
    name: 'Tabata', 
    intervals: 8, 
    workDuration: 20, 
    restDuration: 10,
    targetPower: 350,
    targetStrokeRate: 32
  }
];

function IntervalConfig({ onStartWorkout, connected }) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [config, setConfig] = useState({
    intervals: 8,
    workDuration: 120,
    restDuration: 90,
    targetPower: null,
    targetStrokeRate: null,
    targetHeartRate: null
  });

  const handleInputChange = (field, value) => {
    setConfig(prev => ({
      ...prev,
      [field]: value === '' ? null : Number(value)
    }));
  };

  const loadPreset = (preset) => {
    setConfig({
      intervals: preset.intervals,
      workDuration: preset.workDuration,
      restDuration: preset.restDuration,
      targetPower: preset.targetPower,
      targetStrokeRate: preset.targetStrokeRate,
      targetHeartRate: preset.targetHeartRate || null,
      pyramid: preset.pyramid || null
    });
  };

  const handleStart = () => {
    if (config.intervals > 0 && config.workDuration > 0) {
      onStartWorkout(config);
    }
  };

  if (showAdvanced) {
    return (
      <AdvancedWorkouts 
        onStartWorkout={onStartWorkout} 
        connected={connected} 
        onBack={() => setShowAdvanced(false)}
      />
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2>Interval Configuration</h2>
        <button 
          onClick={() => setShowAdvanced(true)}
          style={styles.advancedButton}
        >
          🏆 Advanced Workouts
        </button>
      </div>
      
      <div style={styles.presets}>
        <h3>Preset Workouts</h3>
        <div style={styles.presetButtons}>
          {PRESET_WORKOUTS.map((preset, idx) => (
            <button 
              key={idx}
              onClick={() => loadPreset(preset)}
              style={styles.presetButton}
            >
              {preset.name}
            </button>
          ))}
        </div>
      </div>

      <div style={styles.form}>
        <div style={styles.formGroup}>
          <label>Number of Intervals</label>
          <input
            type="number"
            value={config.intervals}
            onChange={(e) => handleInputChange('intervals', e.target.value)}
            min="1"
            max="99"
            style={styles.input}
          />
        </div>

        <div style={styles.formGroup}>
          <label>Work Duration (seconds)</label>
          <input
            type="number"
            value={config.workDuration}
            onChange={(e) => handleInputChange('workDuration', e.target.value)}
            min="10"
            max="3600"
            style={styles.input}
          />
        </div>

        <div style={styles.formGroup}>
          <label>Rest Duration (seconds)</label>
          <input
            type="number"
            value={config.restDuration}
            onChange={(e) => handleInputChange('restDuration', e.target.value)}
            min="0"
            max="600"
            style={styles.input}
          />
        </div>

        <div style={styles.formGroup}>
          <label>Target Power (watts) - Optional</label>
          <input
            type="number"
            value={config.targetPower || ''}
            onChange={(e) => handleInputChange('targetPower', e.target.value)}
            min="50"
            max="1000"
            placeholder="e.g., 250"
            style={styles.input}
          />
        </div>

        <div style={styles.formGroup}>
          <label>Target Stroke Rate (spm) - Optional</label>
          <input
            type="number"
            value={config.targetStrokeRate || ''}
            onChange={(e) => handleInputChange('targetStrokeRate', e.target.value)}
            min="10"
            max="50"
            placeholder="e.g., 28"
            style={styles.input}
          />
        </div>

        <div style={styles.formGroup}>
          <label>Target Heart Rate (bpm) - Optional</label>
          <input
            type="number"
            value={config.targetHeartRate || ''}
            onChange={(e) => handleInputChange('targetHeartRate', e.target.value)}
            min="60"
            max="220"
            placeholder="e.g., 150"
            style={styles.input}
          />
        </div>
      </div>

      <button 
        onClick={handleStart}
        disabled={!connected || config.intervals <= 0 || config.workDuration <= 0}
        style={{
          ...styles.startButton,
          opacity: (!connected || config.intervals <= 0 || config.workDuration <= 0) ? 0.5 : 1
        }}
      >
        {!connected ? 'Connect Rower First' : 'Start Workout'}
      </button>
    </div>
  );
}

const styles = {
  container: {
    padding: '20px',
    maxWidth: '600px',
    margin: '0 auto'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px'
  },
  advancedButton: {
    padding: '8px 16px',
    backgroundColor: '#8b5cf6',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600'
  },
  presets: {
    marginBottom: '30px'
  },
  presetButtons: {
    display: 'flex',
    gap: '10px',
    flexWrap: 'wrap'
  },
  presetButton: {
    padding: '8px 16px',
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '14px'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px'
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '5px'
  },
  input: {
    padding: '8px',
    fontSize: '16px',
    borderRadius: '4px',
    border: '1px solid #ccc'
  },
  startButton: {
    marginTop: '20px',
    padding: '12px 24px',
    backgroundColor: '#28a745',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    fontSize: '18px',
    cursor: 'pointer'
  }
};

export default IntervalConfig;