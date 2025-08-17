import React, { useState } from 'react';
import AdvancedWorkouts from './components/AdvancedWorkouts';
import SmartWorkouts from './components/SmartWorkouts';

const PRESET_WORKOUTS = [
  { 
    name: '8x500m Power', 
    description: 'Classic 500m intervals for speed and power development',
    icon: '⚡',
    color: '#ef4444',
    duration: '20min',
    intensity: 'High',
    intervals: 8, 
    workDuration: 120, 
    restDuration: 90,
    targetPower: 250,
    targetStrokeRate: 28,
    tips: 'Aim for consistent split times. Focus on powerful drive phase.'
  },
  { 
    name: '5x1000m Endurance', 
    description: 'Longer intervals for aerobic power and race preparation',
    icon: '🏃‍♂️',
    color: '#22c55e', 
    duration: '30min',
    intensity: 'Moderate-High',
    intervals: 5, 
    workDuration: 240, 
    restDuration: 180,
    targetPower: 220,
    targetStrokeRate: 26,
    tips: 'Maintain steady pace throughout. Build aerobic capacity.'
  },
  { 
    name: 'Time Pyramid', 
    description: 'Progressive time intervals building to peak then descending',
    icon: '🔺',
    color: '#3b82f6',
    duration: '18min',
    intensity: 'Variable',
    intervals: 5, 
    workDuration: 180, 
    restDuration: 120,
    targetPower: 200,
    targetStrokeRate: 24,
    pyramid: [60, 120, 180, 120, 60],
    tips: 'Start conservative, peak at middle interval, finish strong.'
  },
  { 
    name: 'Tabata HIIT', 
    description: 'High-intensity 20s intervals with 10s rest',
    icon: '🔥',
    color: '#f59e0b',
    duration: '4min',
    intensity: 'Maximum',
    intervals: 8, 
    workDuration: 20, 
    restDuration: 10,
    targetPower: 350,
    targetStrokeRate: 32,
    tips: 'All-out effort for 20s. Prepare for maximum intensity!'
  },
  {
    name: 'Steady State',
    description: 'Continuous rowing for aerobic base building',
    icon: '🎯',
    color: '#10b981',
    duration: '20min',
    intensity: 'Low-Moderate',
    intervals: 1,
    workDuration: 1200,
    restDuration: 0,
    targetPower: 180,
    targetStrokeRate: 20,
    tips: 'Maintain consistent pace and technique. Build endurance base.'
  },
  {
    name: 'Sprint Intervals',
    description: 'Short bursts for anaerobic power and speed',
    icon: '💨',
    color: '#8b5cf6',
    duration: '15min',
    intensity: 'Very High',
    intervals: 10,
    workDuration: 30,
    restDuration: 60,
    targetPower: 400,
    targetStrokeRate: 34,
    tips: 'Maximum power for 30s. Focus on explosive start and finish.'
  }
];

function IntervalConfig({ onStartWorkout, connected, workoutHistory }) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showSmart, setShowSmart] = useState(false);
  const [config, setConfig] = useState({
    intervals: 8,
    workDuration: 120,
    restDuration: 90,
    targetPower: null,
    targetStrokeRate: null,
    targetHeartRate: null
  });

  const formatDuration = (seconds) => {
    if (seconds < 60) return `${seconds}s`;
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
  };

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
    if (!connected) {
      alert('Please connect your Concept2 rower before starting a workout.');
      return;
    }
    if (config.intervals > 0 && config.workDuration > 0) {
      onStartWorkout(config);
    }
  };

  // Determine current mode
  const currentMode = showSmart ? 'smart' : showAdvanced ? 'advanced' : 'basic';

  return (
    <div style={styles.container}>
      {/* Persistent Training Mode Selector */}
      <div style={styles.modeSelector}>
        <div style={styles.modeSelectorHeader}>
          <h2 style={styles.modeSelectorTitle}>Training Mode</h2>
          <p style={styles.modeSelectorSubtitle}>Switch between different workout systems</p>
        </div>
        <div style={styles.modeTabs}>
          <button 
            onClick={() => { setShowAdvanced(false); setShowSmart(false); }}
            style={{
              ...styles.modeTab,
              ...(currentMode === 'basic' ? styles.activeMode : {})
            }}
          >
            <span style={styles.modeTabIcon}>🎯</span>
            <div>
              <div style={styles.modeTabTitle}>Basic</div>
              <div style={styles.modeTabDescription}>Quick presets</div>
            </div>
          </button>
          <button 
            onClick={() => { setShowAdvanced(true); setShowSmart(false); }}
            style={{
              ...styles.modeTab,
              ...(currentMode === 'advanced' ? styles.activeMode : {})
            }}
          >
            <span style={styles.modeTabIcon}>🏆</span>
            <div>
              <div style={styles.modeTabTitle}>Advanced</div>
              <div style={styles.modeTabDescription}>Structured programs</div>
            </div>
          </button>
          <button 
            onClick={() => { setShowAdvanced(false); setShowSmart(true); }}
            style={{
              ...styles.modeTab,
              ...(currentMode === 'smart' ? styles.activeMode : {})
            }}
          >
            <span style={styles.modeTabIcon}>🧠</span>
            <div>
              <div style={styles.modeTabTitle}>Smart</div>
              <div style={styles.modeTabDescription}>AI-powered</div>
            </div>
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div style={styles.modeContent}>
        {showSmart ? (
          <SmartWorkouts 
            workoutHistory={workoutHistory?.history || []}
            onStartWorkout={onStartWorkout} 
            connected={connected} 
            hideBackButton={true}
          />
        ) : showAdvanced ? (
          <AdvancedWorkouts 
            onStartWorkout={onStartWorkout} 
            connected={connected} 
            hideBackButton={true}
          />
        ) : (
          <div>
      
      <div style={styles.presetsSection}>
        <div style={styles.sectionHeader}>
          <h3 style={styles.sectionTitle}>🎯 Quick Start Workouts</h3>
          <p style={styles.sectionSubtitle}>Choose a proven workout or customize your own below</p>
        </div>
        
        <div style={styles.presetGrid}>
          {PRESET_WORKOUTS.map((preset, idx) => (
            <div 
              key={idx}
              onClick={() => loadPreset(preset)}
              className="preset-card"
              style={{
                ...styles.presetCard,
                borderColor: preset.color
              }}
            >
              <div style={styles.presetHeader}>
                <span style={styles.presetIcon}>{preset.icon}</span>
                <div style={styles.presetInfo}>
                  <h4 style={styles.presetName}>{preset.name}</h4>
                  <div style={styles.presetMeta}>
                    <span style={{...styles.presetBadge, backgroundColor: preset.color}}>
                      {preset.intensity}
                    </span>
                    <span style={styles.presetDuration}>{preset.duration}</span>
                  </div>
                </div>
              </div>
              
              <p style={styles.presetDescription}>{preset.description}</p>
              
              <div style={styles.presetDetails}>
                <div style={styles.presetDetail}>
                  <span style={styles.detailLabel}>Intervals:</span>
                  <span style={styles.detailValue}>{preset.intervals}</span>
                </div>
                <div style={styles.presetDetail}>
                  <span style={styles.detailLabel}>Work:</span>
                  <span style={styles.detailValue}>{formatDuration(preset.workDuration)}</span>
                </div>
                <div style={styles.presetDetail}>
                  <span style={styles.detailLabel}>Rest:</span>
                  <span style={styles.detailValue}>{formatDuration(preset.restDuration)}</span>
                </div>
              </div>
              
              <div style={styles.presetTip}>
                <span style={styles.tipIcon}>💡</span>
                <span style={styles.tipText}>{preset.tips}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={styles.customSection}>
        <div style={styles.sectionHeader}>
          <h3 style={styles.sectionTitle}>⚙️ Custom Workout</h3>
          <p style={styles.sectionSubtitle}>Design your own interval training session</p>
        </div>
        
        <div style={styles.formGrid}>
          <div style={styles.formCard}>
            <h4 style={styles.cardTitle}>Workout Structure</h4>
            <div style={styles.formRow}>
              <div style={styles.formGroup}>
                <label style={styles.label}>
                  <span style={styles.labelIcon}>🔄</span>
                  Number of Intervals
                </label>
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
                <label style={styles.label}>
                  <span style={styles.labelIcon}>⏱️</span>
                  Work Duration
                </label>
                <div style={styles.inputGroup}>
                  <input
                    type="number"
                    value={config.workDuration}
                    onChange={(e) => handleInputChange('workDuration', e.target.value)}
                    min="10"
                    max="3600"
                    style={styles.input}
                  />
                  <span style={styles.inputSuffix}>seconds</span>
                </div>
              </div>
              
              <div style={styles.formGroup}>
                <label style={styles.label}>
                  <span style={styles.labelIcon}>😮‍💨</span>
                  Rest Duration
                </label>
                <div style={styles.inputGroup}>
                  <input
                    type="number"
                    value={config.restDuration}
                    onChange={(e) => handleInputChange('restDuration', e.target.value)}
                    min="0"
                    max="600"
                    style={styles.input}
                  />
                  <span style={styles.inputSuffix}>seconds</span>
                </div>
              </div>
            </div>
          </div>
          
          <div style={styles.formCard}>
            <h4 style={styles.cardTitle}>Target Metrics (Optional)</h4>
            <div style={styles.formRow}>
              <div style={styles.formGroup}>
                <label style={styles.label}>
                  <span style={styles.labelIcon}>⚡</span>
                  Target Power
                </label>
                <div style={styles.inputGroup}>
                  <input
                    type="number"
                    value={config.targetPower || ''}
                    onChange={(e) => handleInputChange('targetPower', e.target.value)}
                    min="50"
                    max="1000"
                    placeholder="e.g., 250"
                    style={styles.input}
                  />
                  <span style={styles.inputSuffix}>watts</span>
                </div>
              </div>
              
              <div style={styles.formGroup}>
                <label style={styles.label}>
                  <span style={styles.labelIcon}>🚣</span>
                  Stroke Rate
                </label>
                <div style={styles.inputGroup}>
                  <input
                    type="number"
                    value={config.targetStrokeRate || ''}
                    onChange={(e) => handleInputChange('targetStrokeRate', e.target.value)}
                    min="10"
                    max="50"
                    placeholder="e.g., 28"
                    style={styles.input}
                  />
                  <span style={styles.inputSuffix}>spm</span>
                </div>
              </div>
              
              <div style={styles.formGroup}>
                <label style={styles.label}>
                  <span style={styles.labelIcon}>❤️</span>
                  Heart Rate
                </label>
                <div style={styles.inputGroup}>
                  <input
                    type="number"
                    value={config.targetHeartRate || ''}
                    onChange={(e) => handleInputChange('targetHeartRate', e.target.value)}
                    min="60"
                    max="220"
                    placeholder="e.g., 150"
                    style={styles.input}
                  />
                  <span style={styles.inputSuffix}>bpm</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {(config.intervals > 0 && config.workDuration > 0) && (
          <div style={styles.workoutPreview}>
            <h4 style={styles.previewTitle}>📊 Workout Preview</h4>
            <div style={styles.previewStats}>
              <div style={styles.previewStat}>
                <span style={styles.previewLabel}>Total Time:</span>
                <span style={styles.previewValue}>
                  {formatDuration((config.workDuration * config.intervals) + (config.restDuration * (config.intervals - 1)))}
                </span>
              </div>
              <div style={styles.previewStat}>
                <span style={styles.previewLabel}>Work Time:</span>
                <span style={styles.previewValue}>{formatDuration(config.workDuration * config.intervals)}</span>
              </div>
              <div style={styles.previewStat}>
                <span style={styles.previewLabel}>Rest Time:</span>
                <span style={styles.previewValue}>{formatDuration(config.restDuration * (config.intervals - 1))}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <button 
        onClick={handleStart}
        disabled={config.intervals <= 0 || config.workDuration <= 0 || !connected}
        style={{
          ...styles.startButton,
          opacity: (config.intervals <= 0 || config.workDuration <= 0 || !connected) ? 0.5 : 1,
          backgroundColor: !connected ? '#6b7280' : styles.startButton.backgroundColor
        }}
      >
        {!connected ? '🚣‍♂️ Connect Rower to Start' : 'Start Workout'}
      </button>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    padding: '20px',
    maxWidth: '1000px',
    margin: '0 auto',
    color: '#e5e7eb'
  },
  modeSelector: {
    background: 'rgba(255, 255, 255, 0.05)',
    borderRadius: '20px',
    padding: '24px',
    marginBottom: '32px',
    border: '1px solid rgba(255, 255, 255, 0.1)'
  },
  modeSelectorHeader: {
    textAlign: 'center',
    marginBottom: '24px'
  },
  modeSelectorTitle: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#f3f4f6',
    margin: '0 0 8px 0'
  },
  modeSelectorSubtitle: {
    fontSize: '14px',
    color: '#9ca3af',
    margin: 0
  },
  modeTabs: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '12px'
  },
  modeTab: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '16px',
    background: 'rgba(255, 255, 255, 0.05)',
    border: '2px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '12px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    color: '#9ca3af'
  },
  activeMode: {
    background: 'rgba(59, 130, 246, 0.2)',
    borderColor: '#3b82f6',
    color: '#f3f4f6'
  },
  modeTabIcon: {
    fontSize: '28px'
  },
  modeTabTitle: {
    fontSize: '16px',
    fontWeight: '600',
    marginBottom: '2px'
  },
  modeTabDescription: {
    fontSize: '12px',
    opacity: 0.8
  },
  modeContent: {
    minHeight: '400px'
  },
  header: {
    marginBottom: '48px'
  },
  headerContent: {
    textAlign: 'center'
  },
  titleSection: {
    marginBottom: '32px'
  },
  title: {
    fontSize: '32px',
    fontWeight: '700',
    color: '#f3f4f6',
    margin: '0 0 8px 0'
  },
  subtitle: {
    fontSize: '16px',
    color: '#9ca3af',
    margin: 0,
    lineHeight: '1.5'
  },
  workoutModes: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '20px',
    maxWidth: '900px',
    margin: '0 auto'
  },
  modeCard: {
    background: 'rgba(255, 255, 255, 0.08)',
    border: '2px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '20px',
    padding: '24px',
    textAlign: 'center',
    transition: 'all 0.3s ease',
    cursor: 'pointer',
    position: 'relative',
    textDecoration: 'none',
    color: 'inherit',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
  },
  modeIcon: {
    fontSize: '40px',
    marginBottom: '16px',
    display: 'block'
  },
  modeTitle: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#f3f4f6',
    margin: '0 0 8px 0'
  },
  modeDescription: {
    fontSize: '14px',
    color: '#9ca3af',
    lineHeight: '1.4',
    margin: '0 0 16px 0'
  },
  modeActive: {
    display: 'inline-block',
    padding: '6px 12px',
    backgroundColor: '#22c55e',
    color: 'white',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '600'
  },
  modeAction: {
    display: 'inline-block',
    padding: '6px 12px',
    backgroundColor: '#3b82f6',
    color: 'white',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '600',
    transition: 'all 0.3s ease'
  },
  navigationButtons: {
    display: 'flex',
    gap: '12px'
  },
  navButton: {
    padding: '12px 20px',
    backgroundColor: '#8b5cf6',
    color: 'white',
    border: 'none',
    borderRadius: '12px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
    transition: 'all 0.3s ease',
    whiteSpace: 'nowrap'
  },
  advancedButton: {
    padding: '12px 20px',
    backgroundColor: '#8b5cf6',
    color: 'white',
    border: 'none',
    borderRadius: '12px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 12px rgba(139, 92, 246, 0.3)'
  },
  presetsSection: {
    marginBottom: '40px'
  },
  sectionHeader: {
    marginBottom: '24px',
    textAlign: 'center'
  },
  sectionTitle: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#f3f4f6',
    margin: '0 0 8px 0'
  },
  sectionSubtitle: {
    fontSize: '16px',
    color: '#9ca3af',
    margin: 0
  },
  presetGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
    gap: '20px'
  },
  presetCard: {
    background: 'rgba(255, 255, 255, 0.08)',
    borderRadius: '16px',
    padding: '20px',
    border: '2px solid transparent',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    backdropFilter: 'blur(10px)',
    position: 'relative',
    overflow: 'hidden'
  },
  presetHeader: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '16px',
    marginBottom: '12px'
  },
  presetIcon: {
    fontSize: '32px',
    marginTop: '4px'
  },
  presetInfo: {
    flex: 1
  },
  presetName: {
    fontSize: '18px',
    fontWeight: '700',
    color: '#f3f4f6',
    margin: '0 0 8px 0'
  },
  presetMeta: {
    display: 'flex',
    gap: '12px',
    alignItems: 'center'
  },
  presetBadge: {
    padding: '4px 10px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '600',
    color: 'white',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  },
  presetDuration: {
    fontSize: '14px',
    color: '#9ca3af',
    fontWeight: '500'
  },
  presetDescription: {
    fontSize: '14px',
    color: '#d1d5db',
    lineHeight: '1.5',
    marginBottom: '16px'
  },
  presetDetails: {
    display: 'flex',
    gap: '16px',
    marginBottom: '16px',
    paddingBottom: '16px',
    borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
  },
  presetDetail: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },
  detailLabel: {
    fontSize: '11px',
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  },
  detailValue: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#e5e7eb'
  },
  presetTip: {
    display: 'flex',
    gap: '8px',
    padding: '12px',
    background: 'rgba(255, 255, 255, 0.05)',
    borderRadius: '8px',
    fontSize: '13px',
    color: '#9ca3af',
    lineHeight: '1.4'
  },
  tipIcon: {
    fontSize: '14px',
    marginTop: '1px'
  },
  tipText: {
    flex: 1
  },
  customSection: {
    marginBottom: '32px'
  },
  formGrid: {
    display: 'grid',
    gap: '24px',
    marginBottom: '24px'
  },
  formCard: {
    background: 'rgba(255, 255, 255, 0.05)',
    borderRadius: '16px',
    padding: '24px',
    border: '1px solid rgba(255, 255, 255, 0.1)'
  },
  cardTitle: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#f3f4f6',
    marginBottom: '20px',
    margin: '0 0 20px 0'
  },
  formRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '20px'
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  label: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '14px',
    fontWeight: '600',
    color: '#e5e7eb',
    marginBottom: '4px'
  },
  labelIcon: {
    fontSize: '16px'
  },
  inputGroup: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center'
  },
  input: {
    padding: '12px 16px',
    fontSize: '16px',
    borderRadius: '12px',
    border: '2px solid rgba(255, 255, 255, 0.1)',
    background: 'rgba(255, 255, 255, 0.08)',
    color: '#f3f4f6',
    width: '100%',
    transition: 'all 0.3s ease',
    outline: 'none'
  },
  inputSuffix: {
    position: 'absolute',
    right: '16px',
    fontSize: '14px',
    color: '#9ca3af',
    pointerEvents: 'none'
  },
  workoutPreview: {
    background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(139, 92, 246, 0.1) 100%)',
    borderRadius: '16px',
    padding: '24px',
    border: '1px solid rgba(59, 130, 246, 0.2)'
  },
  previewTitle: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#f3f4f6',
    marginBottom: '16px',
    margin: '0 0 16px 0'
  },
  previewStats: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: '16px'
  },
  previewStat: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },
  previewLabel: {
    fontSize: '12px',
    color: '#9ca3af',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  },
  previewValue: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#3b82f6'
  },
  startButton: {
    marginTop: '32px',
    padding: '16px 32px',
    backgroundColor: '#22c55e',
    color: 'white',
    border: 'none',
    borderRadius: '16px',
    fontSize: '18px',
    fontWeight: '700',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 8px 24px rgba(34, 197, 94, 0.3)',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    width: '100%'
  }
};

export default IntervalConfig;