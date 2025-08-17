import React, { useState } from 'react';

const TRAINING_ZONES = {
  UT2: { name: 'Aerobic Base (UT2)', hrPercent: [65, 75], description: 'Long steady distance, aerobic base building' },
  UT1: { name: 'Aerobic Threshold (UT1)', hrPercent: [75, 85], description: 'Sustained aerobic power, lactate threshold' },
  AT: { name: 'Anaerobic Threshold (AT)', hrPercent: [85, 90], description: 'Race pace, maximal aerobic power' },
  TR: { name: 'Transport (TR)', hrPercent: [90, 95], description: 'VO2 max training, neuromuscular power' },
  AN: { name: 'Anaerobic (AN)', hrPercent: [95, 100], description: 'Alactic power, speed development' }
};

const WORKOUT_CATEGORIES = {
  ENDURANCE: {
    name: 'Endurance',
    description: 'Build aerobic capacity and base fitness',
    icon: '🏃‍♂️',
    color: '#22c55e'
  },
  POWER: {
    name: 'Power',
    description: 'Develop maximal power and strength',
    icon: '💪',
    color: '#ef4444'
  },
  HIIT: {
    name: 'HIIT',
    description: 'High-intensity intervals for conditioning',
    icon: '🔥',
    color: '#f59e0b'
  },
  TECHNIQUE: {
    name: 'Technique',
    description: 'Focus on form and efficiency',
    icon: '⚙️',
    color: '#3b82f6'
  },
  RACE_PREP: {
    name: 'Race Prep',
    description: 'Specific preparation for competitions',
    icon: '🏆',
    color: '#8b5cf6'
  }
};

const ADVANCED_WORKOUTS = {
  // Endurance Workouts
  steady_state_20: {
    name: '20min Steady State (Beginner)',
    category: 'ENDURANCE',
    zone: 'UT2',
    description: 'Beginner aerobic base building workout. Build your endurance foundation.',
    duration: 20,
    intervals: 1,
    workDuration: 1200,
    restDuration: 0,
    targetStrokeRate: 20,
    difficulty: 1,
    instructions: 'Row at 65-70% max HR. Focus on establishing good rhythm and technique.',
    progression: 'steady_state_30'
  },

  steady_state_30: {
    name: '30min Steady State (Intermediate)',
    category: 'ENDURANCE',
    zone: 'UT2',
    description: 'Aerobic base building workout. Maintain consistent pace and heart rate.',
    duration: 30,
    intervals: 1,
    workDuration: 1800,
    restDuration: 0,
    targetStrokeRate: 20,
    difficulty: 2,
    instructions: 'Row at 70-75% max HR. Focus on long, controlled strokes with good catch timing.',
    progression: 'steady_state_45'
  },

  steady_state_45: {
    name: '45min Steady State (Advanced)',
    category: 'ENDURANCE',
    zone: 'UT2',
    description: 'Extended aerobic base building for advanced fitness development.',
    duration: 45,
    intervals: 1,
    workDuration: 2700,
    restDuration: 0,
    targetStrokeRate: 20,
    difficulty: 3,
    instructions: 'Row at 70-75% max HR. Mental focus essential for longer duration.',
    prerequisites: ['steady_state_30']
  },
  
  pyramid_distance: {
    name: 'Distance Pyramid',
    category: 'ENDURANCE',
    zone: 'UT1',
    description: 'Progressive distance pyramid building aerobic power.',
    intervals: 9,
    workDuration: 'varied',
    restDuration: 60,
    targetStrokeRate: 24,
    difficulty: 4,
    pyramid: [500, 750, 1000, 1250, 1500, 1250, 1000, 750, 500],
    instructions: 'Each piece slightly faster than steady state. 1min rest between pieces.',
    estimatedTime: 35
  },

  // Power Workouts
  power_10s: {
    name: '10s Power Strokes',
    category: 'POWER',
    zone: 'AN',
    description: 'Maximum power development with full recovery.',
    intervals: 10,
    workDuration: 10,
    restDuration: 50,
    targetStrokeRate: 36,
    targetPower: 450,
    difficulty: 5,
    instructions: 'All-out effort for 10s. Focus on explosive drive and quick hands.',
    estimatedTime: 12
  },

  step_ups: {
    name: '2x20min Step-ups',
    category: 'POWER',
    zone: 'AT',
    description: 'Power endurance with progressive intensity increases.',
    intervals: 2,
    workDuration: 1200,
    restDuration: 300,
    targetStrokeRate: 26,
    difficulty: 4,
    instructions: 'Start at UT1 pace, increase 2-3 watts every 2 minutes. Finish last 4min at AT pace.',
    estimatedTime: 45,
    stepUp: { startWatts: 200, increment: 3, intervalMinutes: 2 }
  },

  // HIIT Workouts
  tabata_classic: {
    name: 'Tabata Protocol',
    category: 'HIIT',
    zone: 'AN',
    description: 'Classic 4-minute Tabata for maximum metabolic stress.',
    intervals: 8,
    workDuration: 20,
    restDuration: 10,
    targetStrokeRate: 32,
    targetPower: 400,
    difficulty: 5,
    instructions: 'Maximum effort for 20s, easy rowing for 10s. Prepare for pain!',
    estimatedTime: 8
  },

  vo2_max_intervals: {
    name: '5x3min VO2 Max',
    category: 'HIIT',
    zone: 'TR',
    description: 'VO2 max development intervals at high intensity.',
    intervals: 5,
    workDuration: 180,
    restDuration: 180,
    targetStrokeRate: 30,
    difficulty: 4,
    instructions: 'Hard but sustainable for 3min. Equal rest. Target your 6min test pace.',
    estimatedTime: 30
  },

  pyramid_time: {
    name: 'Time Pyramid',
    category: 'HIIT',
    zone: 'TR',
    description: 'Classic pyramid building to peak then descending.',
    intervals: 7,
    workDuration: 'varied',
    restDuration: 60,
    targetStrokeRate: 28,
    difficulty: 4,
    pyramid: [60, 90, 120, 150, 120, 90, 60],
    instructions: 'Progressive effort. Peak interval should be close to your 2k pace.',
    estimatedTime: 25
  },

  // Technique Workouts
  stroke_rate_ladder: {
    name: 'Stroke Rate Ladder',
    category: 'TECHNIQUE',
    zone: 'UT2',
    description: 'Focus on maintaining power across different stroke rates.',
    intervals: 6,
    workDuration: 300,
    restDuration: 60,
    targetStrokeRate: 'varied',
    difficulty: 2,
    instructions: 'Maintain same power output: 18-20-22-24-26-28 spm. Focus on efficiency.',
    estimatedTime: 35,
    rateProgression: [18, 20, 22, 24, 26, 28]
  },

  power_stroke_development: {
    name: 'Power Stroke Development',
    category: 'TECHNIQUE',
    zone: 'UT1',
    description: 'Develop powerful stroke with emphasis on drive phase.',
    intervals: 8,
    workDuration: 90,
    restDuration: 90,
    targetStrokeRate: 20,
    difficulty: 3,
    instructions: 'First 20 strokes normal, next 10 strokes power focus, last 15 strokes normal.',
    estimatedTime: 25
  },

  // Race Prep Workouts
  race_pace_2k: {
    name: '2K Race Simulation',
    category: 'RACE_PREP',
    zone: 'AT',
    description: 'Practice race pacing and mental preparation for 2000m.',
    intervals: 4,
    workDuration: 120,
    restDuration: 120,
    targetStrokeRate: 32,
    difficulty: 5,
    instructions: 'Target your 2K split +2-3 seconds. Practice race rhythm and breathing.',
    estimatedTime: 20
  },

  race_starts: {
    name: 'Race Start Practice',
    category: 'RACE_PREP',
    zone: 'AN',
    description: 'Practice explosive race starts and settle phases.',
    intervals: 6,
    workDuration: 60,
    restDuration: 240,
    targetStrokeRate: 40,
    difficulty: 4,
    instructions: '10 strokes high rate start, 20 strokes settle to race pace, 15 strokes race pace.',
    estimatedTime: 30
  }
};

const AdvancedWorkouts = ({ onStartWorkout, connected, onBack, hideBackButton }) => {
  const [selectedCategory, setSelectedCategory] = useState('ENDURANCE');
  const [selectedWorkout, setSelectedWorkout] = useState(null);
  const [customConfig, setCustomConfig] = useState({});

  const categoryWorkouts = Object.entries(ADVANCED_WORKOUTS).filter(
    ([_, workout]) => workout.category === selectedCategory
  );

  const handleWorkoutSelect = (workoutKey, workout) => {
    setSelectedWorkout({ key: workoutKey, ...workout });
    setCustomConfig({
      intervals: workout.intervals,
      workDuration: Array.isArray(workout.pyramid) ? workout.pyramid[0] : workout.workDuration,
      restDuration: workout.restDuration,
      targetPower: workout.targetPower || null,
      targetStrokeRate: workout.targetStrokeRate || null,
      pyramid: workout.pyramid || null,
      stepUp: workout.stepUp || null,
      rateProgression: workout.rateProgression || null
    });
  };

  const handleStartWorkout = () => {
    if (selectedWorkout && connected) {
      onStartWorkout({
        ...customConfig,
        workoutName: selectedWorkout.name,
        category: selectedWorkout.category,
        zone: selectedWorkout.zone,
        instructions: selectedWorkout.instructions
      });
    }
  };

  const getDifficultyStars = (difficulty) => {
    return '★'.repeat(difficulty) + '☆'.repeat(5 - difficulty);
  };

  const getZoneColor = (zone) => {
    const colors = {
      UT2: '#22c55e',
      UT1: '#3b82f6', 
      AT: '#f59e0b',
      TR: '#ef4444',
      AN: '#dc2626'
    };
    return colors[zone] || '#6b7280';
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        {!hideBackButton && onBack ? (
          <button onClick={onBack} style={styles.backButton}>
            ← Basic Workouts
          </button>
        ) : (
          <div></div>
        )}
        <h2 style={styles.title}>Advanced Rowing Workouts</h2>
        <div></div>
      </div>
      
      <div style={styles.categorySelector}>
        {Object.entries(WORKOUT_CATEGORIES).map(([key, category]) => (
          <button
            key={key}
            onClick={() => setSelectedCategory(key)}
            style={{
              ...styles.categoryButton,
              backgroundColor: selectedCategory === key ? category.color : 'rgba(255,255,255,0.1)',
              color: selectedCategory === key ? 'white' : '#e5e7eb'
            }}
          >
            <span style={styles.categoryIcon}>{category.icon}</span>
            <span>{category.name}</span>
          </button>
        ))}
      </div>

      <div style={styles.categoryDescription}>
        <h3>{WORKOUT_CATEGORIES[selectedCategory].name} Training</h3>
        <p>{WORKOUT_CATEGORIES[selectedCategory].description}</p>
      </div>

      <div style={styles.workoutGrid}>
        {categoryWorkouts.map(([key, workout]) => (
          <div
            key={key}
            onClick={() => handleWorkoutSelect(key, workout)}
            style={{
              ...styles.workoutCard,
              border: selectedWorkout?.key === key ? '2px solid #3b82f6' : '1px solid rgba(255,255,255,0.2)'
            }}
          >
            <div style={styles.workoutHeader}>
              <h4 style={styles.workoutName}>{workout.name}</h4>
              <div style={styles.workoutMeta}>
                <span style={{ ...styles.zone, color: getZoneColor(workout.zone) }}>
                  {workout.zone}
                </span>
                <span style={styles.difficulty}>{getDifficultyStars(workout.difficulty)}</span>
              </div>
            </div>
            
            <p style={styles.workoutDescription}>{workout.description}</p>
            
            <div style={styles.workoutSpecs}>
              <div style={styles.spec}>
                <span style={styles.specLabel}>Duration:</span>
                <span>{workout.estimatedTime || Math.ceil((workout.workDuration * workout.intervals + workout.restDuration * (workout.intervals - 1)) / 60)}min</span>
              </div>
              <div style={styles.spec}>
                <span style={styles.specLabel}>Intervals:</span>
                <span>{workout.intervals}</span>
              </div>
              {workout.targetStrokeRate && (
                <div style={styles.spec}>
                  <span style={styles.specLabel}>Stroke Rate:</span>
                  <span>{workout.targetStrokeRate} spm</span>
                </div>
              )}
            </div>
            
            {(workout.progression || workout.prerequisites) && (
              <div style={styles.progressionInfo}>
                {workout.progression && (
                  <div style={styles.nextWorkout}>
                    <span style={styles.progressionLabel}>↗️ Next: </span>
                    <span>{ADVANCED_WORKOUTS[workout.progression]?.name}</span>
                  </div>
                )}
                {workout.prerequisites && (
                  <div style={styles.prerequisite}>
                    <span style={styles.progressionLabel}>⚠️ Requires: </span>
                    <span>{workout.prerequisites.map(p => ADVANCED_WORKOUTS[p]?.name).join(', ')}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {selectedWorkout && (
        <div style={styles.workoutDetails}>
          <h3>Selected: {selectedWorkout.name}</h3>
          <div style={styles.instructions}>
            <h4>Instructions:</h4>
            <p>{selectedWorkout.instructions}</p>
          </div>
          
          {selectedWorkout.zone && TRAINING_ZONES[selectedWorkout.zone] && (
            <div style={styles.zoneInfo}>
              <h4>Training Zone: {TRAINING_ZONES[selectedWorkout.zone].name}</h4>
              <p>{TRAINING_ZONES[selectedWorkout.zone].description}</p>
              <p>Target HR: {TRAINING_ZONES[selectedWorkout.zone].hrPercent[0]}-{TRAINING_ZONES[selectedWorkout.zone].hrPercent[1]}% of max</p>
            </div>
          )}

          <button
            onClick={handleStartWorkout}
            disabled={!connected}
            style={{
              ...styles.startButton,
              opacity: !connected ? 0.5 : 1
            }}
          >
            {!connected ? 'Connect Rower First' : 'Start Workout'}
          </button>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    padding: '20px',
    maxWidth: '1200px',
    margin: '0 auto',
    color: '#e5e7eb'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '30px'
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
    color: '#f3f4f6'
  },
  categorySelector: {
    display: 'flex',
    gap: '12px',
    marginBottom: '24px',
    flexWrap: 'wrap',
    justifyContent: 'center'
  },
  categoryButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '12px 20px',
    border: 'none',
    borderRadius: '12px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    fontWeight: '600'
  },
  categoryIcon: {
    fontSize: '20px'
  },
  categoryDescription: {
    textAlign: 'center',
    marginBottom: '30px',
    padding: '20px',
    background: 'rgba(255,255,255,0.05)',
    borderRadius: '12px'
  },
  workoutGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '20px',
    marginBottom: '30px'
  },
  workoutCard: {
    padding: '20px',
    background: 'rgba(255,255,255,0.05)',
    borderRadius: '12px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    backdropFilter: 'blur(10px)'
  },
  workoutHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '12px'
  },
  workoutName: {
    color: '#f3f4f6',
    fontSize: '18px',
    fontWeight: '600',
    margin: 0
  },
  workoutMeta: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: '4px'
  },
  zone: {
    fontSize: '12px',
    fontWeight: '600',
    padding: '2px 8px',
    borderRadius: '4px',
    background: 'rgba(255,255,255,0.1)'
  },
  difficulty: {
    fontSize: '14px',
    color: '#fbbf24'
  },
  workoutDescription: {
    color: '#9ca3af',
    fontSize: '14px',
    marginBottom: '16px',
    lineHeight: '1.4'
  },
  workoutSpecs: {
    display: 'flex',
    gap: '16px',
    flexWrap: 'wrap'
  },
  spec: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px'
  },
  specLabel: {
    fontSize: '11px',
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  },
  progressionInfo: {
    marginTop: '12px',
    padding: '8px',
    background: 'rgba(255,255,255,0.05)',
    borderRadius: '6px',
    fontSize: '12px'
  },
  nextWorkout: {
    color: '#10b981',
    marginBottom: '4px'
  },
  prerequisite: {
    color: '#f59e0b'
  },
  progressionLabel: {
    fontWeight: '600'
  },
  workoutDetails: {
    padding: '24px',
    background: 'rgba(255,255,255,0.08)',
    borderRadius: '16px',
    border: '1px solid rgba(255,255,255,0.1)'
  },
  instructions: {
    marginBottom: '20px'
  },
  zoneInfo: {
    marginBottom: '24px',
    padding: '16px',
    background: 'rgba(255,255,255,0.05)',
    borderRadius: '8px'
  },
  startButton: {
    width: '100%',
    padding: '16px',
    backgroundColor: '#22c55e',
    color: 'white',
    border: 'none',
    borderRadius: '12px',
    fontSize: '18px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  }
};

export default AdvancedWorkouts;