import React, { useState, useEffect } from 'react';
import { useAdaptiveWorkouts } from '../hooks/useAdaptiveWorkouts.js';

// Add CSS animation for spinner
const spinKeyframes = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

// Add the animation to document head if not already present
if (typeof document !== 'undefined' && !document.querySelector('#spin-animation')) {
  const style = document.createElement('style');
  style.id = 'spin-animation';
  style.textContent = spinKeyframes;
  document.head.appendChild(style);
}

const SmartWorkouts = ({ workoutHistory, onStartWorkout, connected, onBack, hideBackButton }) => {
  const {
    generateAdaptiveWorkout,
    getPerformanceInsights,
    getRecommendations,
    getTrainingZones,
    isReady,
    isAnalyzing,
    hasHistory
  } = useAdaptiveWorkouts(workoutHistory);

  const [generatedWorkout, setGeneratedWorkout] = useState(null);
  const [preferences, setPreferences] = useState({
    duration: 'auto',
    focus: 'auto',
    difficulty: 'auto'
  });
  const [showInsights, setShowInsights] = useState(false);

  useEffect(() => {
    if (isReady && hasHistory) {
      // Auto-generate initial workout
      const workout = generateAdaptiveWorkout();
      setGeneratedWorkout(workout);
    }
  }, [isReady, hasHistory, generateAdaptiveWorkout]);

  const handleGenerateWorkout = () => {
    const workout = generateAdaptiveWorkout(preferences);
    setGeneratedWorkout(workout);
  };

  const handleStartWorkout = () => {
    if (generatedWorkout && connected) {
      // Convert adaptive workout to standard format
      const workoutConfig = {
        intervals: generatedWorkout.intervals,
        workDuration: generatedWorkout.workDuration,
        restDuration: generatedWorkout.restDuration,
        targetPower: generatedWorkout.targetPower,
        targetStrokeRate: generatedWorkout.targetStrokeRate,
        pyramid: generatedWorkout.pyramid,
        workoutName: generatedWorkout.name,
        instructions: generatedWorkout.instructions,
        category: generatedWorkout.category,
        isAdaptive: true
      };
      onStartWorkout(workoutConfig);
    }
  };

  if (!hasHistory) {
    return (
      <div style={styles.container}>
        <div style={styles.header}>
          {!hideBackButton && onBack ? (
            <button onClick={onBack} style={styles.backButton}>
              ← Back
            </button>
          ) : (
            <div></div>
          )}
          <h2 style={styles.title}>🧠 Smart Workouts</h2>
          <div></div>
        </div>

        <div style={styles.noHistoryCard}>
          <div style={styles.noHistoryIcon}>🏃‍♂️</div>
          <h3 style={styles.noHistoryTitle}>Complete a Few Workouts First</h3>
          <p style={styles.noHistoryText}>
            Smart workouts analyze your performance history to create personalized training sessions.
            Complete 3-5 workouts first, then return here for AI-powered recommendations!
          </p>
          <div style={styles.noHistoryFeatures}>
            <div style={styles.feature}>
              <span style={styles.featureIcon}>📊</span>
              <span>Performance Analysis</span>
            </div>
            <div style={styles.feature}>
              <span style={styles.featureIcon}>🎯</span>
              <span>Personalized Training Zones</span>
            </div>
            <div style={styles.feature}>
              <span style={styles.featureIcon}>🔄</span>
              <span>Adaptive Difficulty</span>
            </div>
            <div style={styles.feature}>
              <span style={styles.featureIcon}>🧠</span>
              <span>AI Workout Generation</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isAnalyzing) {
    return (
      <div style={styles.container}>
        <div style={styles.header}>
          {!hideBackButton && onBack ? (
            <button onClick={onBack} style={styles.backButton}>
              ← Back
            </button>
          ) : (
            <div></div>
          )}
          <h2 style={styles.title}>🧠 Smart Workouts</h2>
          <div></div>
        </div>
        
        <div style={styles.loadingCard}>
          <div style={styles.loadingSpinner}></div>
          <h3 style={styles.loadingTitle}>Analyzing Your Performance...</h3>
          <p style={styles.loadingText}>
            Processing {workoutHistory.length} workouts to understand your fitness level and create personalized recommendations.
          </p>
        </div>
      </div>
    );
  }

  const insights = getPerformanceInsights();
  const recommendations = getRecommendations();
  const zones = getTrainingZones();

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        {!hideBackButton && onBack ? (
          <button onClick={onBack} style={styles.backButton}>
            ← Back
          </button>
        ) : (
          <div></div>
        )}
        <h2 style={styles.title}>🧠 Smart Workouts</h2>
        <button 
          onClick={() => setShowInsights(!showInsights)} 
          style={styles.insightsButton}
        >
          📊 Insights
        </button>
      </div>

      {showInsights && (
        <div style={styles.insightsPanel}>
          <PerformanceInsights 
            insights={insights} 
            recommendations={recommendations}
            zones={zones}
          />
        </div>
      )}

      {generatedWorkout && (
        <AdaptiveWorkoutCard 
          workout={generatedWorkout}
          onStartWorkout={handleStartWorkout}
          connected={connected}
        />
      )}

      <div style={styles.preferencesCard}>
        <h3 style={styles.cardTitle}>🎛️ Workout Preferences</h3>
        <div style={styles.preferencesGrid}>
          <div style={styles.preferenceGroup}>
            <label style={styles.preferenceLabel}>Duration</label>
            <select 
              value={preferences.duration}
              onChange={(e) => setPreferences(prev => ({ ...prev, duration: e.target.value }))}
              style={styles.select}
            >
              <option value="auto">🤖 Smart Choice</option>
              <option value="short">⚡ Short (15-25min)</option>
              <option value="medium">🎯 Medium (25-45min)</option>
              <option value="long">🏔️ Long (45+ min)</option>
            </select>
          </div>

          <div style={styles.preferenceGroup}>
            <label style={styles.preferenceLabel}>Focus</label>
            <select 
              value={preferences.focus}
              onChange={(e) => setPreferences(prev => ({ ...prev, focus: e.target.value }))}
              style={styles.select}
            >
              <option value="auto">🤖 Smart Choice</option>
              <option value="recovery">🌱 Recovery</option>
              <option value="endurance">🏃‍♂️ Endurance</option>
              <option value="threshold">⚡ Threshold</option>
              <option value="power">🚀 Power</option>
            </select>
          </div>

          <div style={styles.preferenceGroup}>
            <label style={styles.preferenceLabel}>Difficulty</label>
            <select 
              value={preferences.difficulty}
              onChange={(e) => setPreferences(prev => ({ ...prev, difficulty: e.target.value }))}
              style={styles.select}
            >
              <option value="auto">🤖 Smart Choice</option>
              <option value="easy">😌 Easy</option>
              <option value="moderate">😊 Moderate</option>
              <option value="hard">😤 Hard</option>
            </select>
          </div>
        </div>

        <button 
          onClick={handleGenerateWorkout}
          style={styles.generateButton}
        >
          🎲 Generate New Workout
        </button>
      </div>
    </div>
  );
};

const AdaptiveWorkoutCard = ({ workout, onStartWorkout, connected }) => {
  const [showDetails, setShowDetails] = useState(false);

  const formatDuration = (seconds) => {
    if (typeof seconds !== 'number') return 'Variable';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
  };

  return (
    <div style={styles.workoutCard}>
      <div style={styles.workoutHeader}>
        <div style={styles.workoutTitleSection}>
          <span style={styles.workoutIcon}>{workout.icon}</span>
          <div>
            <h3 style={styles.workoutTitle}>{workout.name}</h3>
            <div style={styles.workoutMeta}>
              <span style={{...styles.intensityBadge, backgroundColor: workout.color}}>
                {workout.intensity}
              </span>
              <span style={styles.duration}>{workout.estimatedDuration}min</span>
              <span style={styles.fitnessLevel}>For: {workout.personalizedFor}</span>
            </div>
          </div>
        </div>
        <button 
          onClick={() => setShowDetails(!showDetails)}
          style={styles.detailsToggle}
        >
          {showDetails ? '▼' : '▶'}
        </button>
      </div>

      <p style={styles.workoutDescription}>{workout.description}</p>

      <div style={styles.workoutSpecs}>
        <div style={styles.spec}>
          <span style={styles.specLabel}>Intervals:</span>
          <span style={styles.specValue}>{workout.intervals}</span>
        </div>
        <div style={styles.spec}>
          <span style={styles.specLabel}>Work:</span>
          <span style={styles.specValue}>{formatDuration(workout.workDuration)}</span>
        </div>
        <div style={styles.spec}>
          <span style={styles.specLabel}>Rest:</span>
          <span style={styles.specValue}>{formatDuration(workout.restDuration)}</span>
        </div>
        {workout.targetPower && (
          <div style={styles.spec}>
            <span style={styles.specLabel}>Power:</span>
            <span style={styles.specValue}>{workout.targetPower}W</span>
          </div>
        )}
      </div>

      {showDetails && (
        <div style={styles.workoutDetails}>
          <div style={styles.detailSection}>
            <h4 style={styles.detailTitle}>🎯 Instructions</h4>
            <p style={styles.detailText}>{workout.instructions}</p>
          </div>

          {workout.reasoning && workout.reasoning.length > 0 && (
            <div style={styles.detailSection}>
              <h4 style={styles.detailTitle}>🧠 Why This Workout?</h4>
              <ul style={styles.reasoningList}>
                {workout.reasoning.map((reason, idx) => (
                  <li key={idx} style={styles.reasoningItem}>{reason}</li>
                ))}
              </ul>
            </div>
          )}

          {workout.adaptations && workout.adaptations.length > 0 && (
            <div style={styles.detailSection}>
              <h4 style={styles.detailTitle}>🔧 Adaptations</h4>
              {workout.adaptations.map((adaptation, idx) => (
                <div key={idx} style={styles.adaptationGroup}>
                  <div style={styles.adaptation}>
                    <span style={styles.adaptationLabel}>If feeling easy:</span>
                    <span style={styles.adaptationText}>{adaptation.harder}</span>
                  </div>
                  <div style={styles.adaptation}>
                    <span style={styles.adaptationLabel}>If feeling hard:</span>
                    <span style={styles.adaptationText}>{adaptation.easier}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {workout.nextRecommendation && (
            <div style={styles.detailSection}>
              <h4 style={styles.detailTitle}>⏭️ What's Next?</h4>
              <p style={styles.detailText}>
                {workout.nextRecommendation.description}
                {workout.nextRecommendation.recommendedGap > 0 && 
                  ` (Recommended rest: ${workout.nextRecommendation.recommendedGap} day${workout.nextRecommendation.recommendedGap > 1 ? 's' : ''})`
                }
              </p>
            </div>
          )}
        </div>
      )}

      <button 
        onClick={onStartWorkout}
        disabled={!connected}
        style={{
          ...styles.startButton,
          opacity: !connected ? 0.5 : 1
        }}
      >
        {!connected ? 'Connect Rower First' : 'Start Smart Workout'}
      </button>
    </div>
  );
};

const PerformanceInsights = ({ insights, recommendations, zones }) => {
  return (
    <div style={styles.insights}>
      <div style={styles.insightsGrid}>
        <div style={styles.insightCard}>
          <h4 style={styles.insightTitle}>🏃‍♂️ Current Level</h4>
          <div style={styles.insightValue}>{insights.currentLevel}</div>
          <div style={styles.insightDetail}>
            Training Load: {insights.trainingLoad}
          </div>
        </div>

        <div style={styles.insightCard}>
          <h4 style={styles.insightTitle}>📈 Progress</h4>
          <div style={styles.insightValue}>{insights.progressTrend}</div>
          <div style={styles.insightDetail}>
            Recovery: {insights.recoveryNeeds}
          </div>
        </div>

        <div style={styles.insightCard}>
          <h4 style={styles.insightTitle}>⚡ Power Profile</h4>
          <div style={styles.powerProfile}>
            <div style={styles.powerStat}>
              <span>Peak:</span>
              <span>{insights.powerProfile.peak}W</span>
            </div>
            <div style={styles.powerStat}>
              <span>Threshold:</span>
              <span>{insights.powerProfile.threshold}W</span>
            </div>
            <div style={styles.powerStat}>
              <span>Endurance:</span>
              <span>{insights.powerProfile.endurance}W</span>
            </div>
          </div>
        </div>
      </div>

      {recommendations && recommendations.length > 0 && (
        <div style={styles.recommendationsSection}>
          <h4 style={styles.sectionTitle}>💡 Recommendations</h4>
          <div style={styles.recommendations}>
            {recommendations.map((rec, idx) => (
              <div key={idx} style={styles.recommendation}>
                <span style={styles.recommendationIcon}>{rec.icon}</span>
                <div style={styles.recommendationContent}>
                  <div style={styles.recommendationTitle}>{rec.title}</div>
                  <div style={styles.recommendationText}>{rec.description}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    padding: '20px',
    maxWidth: '1000px',
    margin: '0 auto',
    color: '#e5e7eb'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '32px'
  },
  backButton: {
    padding: '8px 16px',
    backgroundColor: '#6b7280',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px'
  },
  title: {
    margin: 0,
    color: '#f3f4f6',
    fontSize: '28px',
    fontWeight: '700'
  },
  insightsButton: {
    padding: '8px 16px',
    backgroundColor: '#3b82f6',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px'
  },
  noHistoryCard: {
    background: 'rgba(255, 255, 255, 0.08)',
    borderRadius: '20px',
    padding: '40px',
    textAlign: 'center',
    border: '1px solid rgba(255, 255, 255, 0.1)'
  },
  noHistoryIcon: {
    fontSize: '64px',
    marginBottom: '20px'
  },
  noHistoryTitle: {
    fontSize: '24px',
    fontWeight: '600',
    color: '#f3f4f6',
    marginBottom: '16px'
  },
  noHistoryText: {
    fontSize: '16px',
    color: '#9ca3af',
    lineHeight: '1.6',
    marginBottom: '32px',
    maxWidth: '600px',
    margin: '0 auto 32px'
  },
  noHistoryFeatures: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '16px',
    maxWidth: '800px',
    margin: '0 auto'
  },
  feature: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '16px',
    background: 'rgba(255, 255, 255, 0.05)',
    borderRadius: '12px'
  },
  featureIcon: {
    fontSize: '24px'
  },
  loadingCard: {
    background: 'rgba(255, 255, 255, 0.08)',
    borderRadius: '20px',
    padding: '40px',
    textAlign: 'center',
    border: '1px solid rgba(255, 255, 255, 0.1)'
  },
  loadingSpinner: {
    width: '40px',
    height: '40px',
    border: '4px solid rgba(59, 130, 246, 0.3)',
    borderTop: '4px solid #3b82f6',
    borderRadius: '50%',
    margin: '0 auto 20px',
    animation: 'spin 1s linear infinite'
  },
  loadingTitle: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#f3f4f6',
    marginBottom: '12px'
  },
  loadingText: {
    color: '#9ca3af',
    fontSize: '16px'
  },
  insightsPanel: {
    marginBottom: '32px'
  },
  workoutCard: {
    background: 'rgba(255, 255, 255, 0.08)',
    borderRadius: '20px',
    padding: '24px',
    marginBottom: '24px',
    border: '1px solid rgba(255, 255, 255, 0.1)'
  },
  workoutHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '16px'
  },
  workoutTitleSection: {
    display: 'flex',
    gap: '16px',
    alignItems: 'flex-start'
  },
  workoutIcon: {
    fontSize: '32px',
    marginTop: '4px'
  },
  workoutTitle: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#f3f4f6',
    margin: '0 0 8px 0'
  },
  workoutMeta: {
    display: 'flex',
    gap: '12px',
    alignItems: 'center'
  },
  intensityBadge: {
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '600',
    color: 'white'
  },
  duration: {
    color: '#9ca3af',
    fontSize: '14px'
  },
  fitnessLevel: {
    color: '#9ca3af',
    fontSize: '14px',
    fontStyle: 'italic'
  },
  detailsToggle: {
    background: 'none',
    border: 'none',
    color: '#9ca3af',
    cursor: 'pointer',
    fontSize: '16px'
  },
  workoutDescription: {
    color: '#d1d5db',
    lineHeight: '1.5',
    marginBottom: '20px'
  },
  workoutSpecs: {
    display: 'flex',
    gap: '24px',
    marginBottom: '20px',
    flexWrap: 'wrap'
  },
  spec: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },
  specLabel: {
    fontSize: '12px',
    color: '#6b7280',
    textTransform: 'uppercase'
  },
  specValue: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#e5e7eb'
  },
  workoutDetails: {
    marginTop: '24px',
    paddingTop: '24px',
    borderTop: '1px solid rgba(255, 255, 255, 0.1)'
  },
  detailSection: {
    marginBottom: '20px'
  },
  detailTitle: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#f3f4f6',
    marginBottom: '8px'
  },
  detailText: {
    color: '#d1d5db',
    lineHeight: '1.5'
  },
  reasoningList: {
    margin: 0,
    paddingLeft: '16px'
  },
  reasoningItem: {
    color: '#d1d5db',
    marginBottom: '4px'
  },
  adaptationGroup: {
    marginBottom: '12px'
  },
  adaptation: {
    display: 'flex',
    gap: '8px',
    marginBottom: '4px'
  },
  adaptationLabel: {
    color: '#9ca3af',
    fontSize: '14px',
    fontWeight: '500',
    minWidth: '120px'
  },
  adaptationText: {
    color: '#d1d5db',
    fontSize: '14px'
  },
  startButton: {
    width: '100%',
    padding: '16px',
    backgroundColor: '#22c55e',
    color: 'white',
    border: 'none',
    borderRadius: '12px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },
  preferencesCard: {
    background: 'rgba(255, 255, 255, 0.05)',
    borderRadius: '16px',
    padding: '24px',
    border: '1px solid rgba(255, 255, 255, 0.1)'
  },
  cardTitle: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#f3f4f6',
    marginBottom: '20px'
  },
  preferencesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '20px',
    marginBottom: '24px'
  },
  preferenceGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  preferenceLabel: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#e5e7eb'
  },
  select: {
    padding: '12px',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    borderRadius: '8px',
    color: '#e5e7eb',
    fontSize: '14px'
  },
  generateButton: {
    padding: '12px 24px',
    backgroundColor: '#8b5cf6',
    color: 'white',
    border: 'none',
    borderRadius: '12px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },
  insights: {
    background: 'rgba(255, 255, 255, 0.05)',
    borderRadius: '16px',
    padding: '24px',
    border: '1px solid rgba(255, 255, 255, 0.1)'
  },
  insightsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '20px',
    marginBottom: '24px'
  },
  insightCard: {
    background: 'rgba(255, 255, 255, 0.05)',
    borderRadius: '12px',
    padding: '20px',
    textAlign: 'center'
  },
  insightTitle: {
    fontSize: '14px',
    color: '#9ca3af',
    marginBottom: '8px',
    textTransform: 'uppercase'
  },
  insightValue: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#f3f4f6',
    marginBottom: '8px',
    textTransform: 'capitalize'
  },
  insightDetail: {
    fontSize: '14px',
    color: '#d1d5db'
  },
  powerProfile: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  powerStat: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '14px'
  },
  recommendationsSection: {
    marginTop: '24px',
    paddingTop: '24px',
    borderTop: '1px solid rgba(255, 255, 255, 0.1)'
  },
  sectionTitle: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#f3f4f6',
    marginBottom: '16px'
  },
  recommendations: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  recommendation: {
    display: 'flex',
    gap: '12px',
    padding: '16px',
    background: 'rgba(255, 255, 255, 0.05)',
    borderRadius: '12px'
  },
  recommendationIcon: {
    fontSize: '20px',
    marginTop: '2px'
  },
  recommendationContent: {
    flex: 1
  },
  recommendationTitle: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#f3f4f6',
    marginBottom: '4px'
  },
  recommendationText: {
    fontSize: '13px',
    color: '#9ca3af',
    lineHeight: '1.4'
  }
};

export default SmartWorkouts;