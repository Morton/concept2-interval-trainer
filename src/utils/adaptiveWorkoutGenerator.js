/**
 * Adaptive Workout Generator
 * Creates personalized workouts based on performance analytics
 */

import { PerformanceAnalytics } from './performanceAnalytics.js';

export class AdaptiveWorkoutGenerator {
  constructor(workoutHistory) {
    this.analytics = new PerformanceAnalytics(workoutHistory);
    this.profile = this.analytics.analytics;
  }

  generateWorkout(preferences = {}) {
    const {
      duration = 'auto', // 'short' (15-25min), 'medium' (25-45min), 'long' (45+min), 'auto'
      focus = 'auto', // 'endurance', 'power', 'threshold', 'recovery', 'auto'
      difficulty = 'auto' // 'easy', 'moderate', 'hard', 'auto'
    } = preferences;

    const workoutType = focus === 'auto' ? this.profile.nextWorkoutType : focus;
    const targetDuration = this.calculateTargetDuration(duration);
    const targetDifficulty = this.calculateTargetDifficulty(difficulty, workoutType);

    const workout = this.createWorkout(workoutType, targetDuration, targetDifficulty);
    
    return {
      ...workout,
      reasoning: this.explainWorkout(workout, workoutType),
      adaptations: this.suggestAdaptations(workout),
      nextRecommendation: this.getNextWorkoutPreview()
    };
  }

  calculateTargetDuration(durationPreference) {
    if (durationPreference !== 'auto') {
      const durations = {
        'short': 20 * 60,
        'medium': 35 * 60,
        'long': 50 * 60
      };
      return durations[durationPreference] || durations.medium;
    }

    // Auto-determine based on training load and fitness
    const load = this.profile.trainingLoad;
    const fitness = this.profile.currentFitness;
    
    const baseDurations = {
      'beginner': 20 * 60,
      'intermediate': 30 * 60,
      'advanced': 40 * 60,
      'elite': 45 * 60
    };

    let duration = baseDurations[fitness] || baseDurations.intermediate;

    // Adjust for training load
    if (load === 'high' || load === 'very_high') duration *= 0.8;
    if (load === 'low') duration *= 1.2;

    return Math.round(duration);
  }

  calculateTargetDifficulty(difficultyPreference, workoutType) {
    if (difficultyPreference !== 'auto') {
      return difficultyPreference;
    }

    const recovery = this.profile.recoveryNeeds;
    const trend = this.profile.progressTrend;

    if (recovery === 'high') return 'easy';
    if (workoutType === 'recovery') return 'easy';
    if (trend === 'declining') return 'moderate';
    if (trend === 'improving') return 'hard';
    
    return 'moderate';
  }

  createWorkout(type, duration, difficulty) {
    const generators = {
      'recovery': () => this.generateRecoveryWorkout(duration, difficulty),
      'endurance': () => this.generateEnduranceWorkout(duration, difficulty),
      'threshold': () => this.generateThresholdWorkout(duration, difficulty),
      'power': () => this.generatePowerWorkout(duration, difficulty),
      'variety': () => this.generateVarietyWorkout(duration, difficulty)
    };

    const generator = generators[type] || generators.endurance;
    return {
      ...generator(),
      type,
      difficulty,
      estimatedDuration: Math.round(duration / 60),
      personalizedFor: this.profile.currentFitness,
      generated: new Date().toISOString()
    };
  }

  generateRecoveryWorkout(duration, difficulty) {
    const zones = this.profile.trainingZones;
    const powerRange = zones.recovery.power;
    const strokeRate = 18 + (difficulty === 'moderate' ? 2 : 0);

    return {
      name: '🌱 Active Recovery Session',
      description: 'Low-intensity rowing to promote recovery and maintain movement quality',
      category: 'RECOVERY',
      icon: '🌱',
      color: '#10b981',
      intensity: 'Recovery',
      
      // Simple steady state for recovery
      intervals: 1,
      workDuration: duration - 300, // Leave 5min for warm-up/cool-down
      restDuration: 0,
      targetPower: Math.round((powerRange[0] + powerRange[1]) / 2),
      targetStrokeRate: strokeRate,
      
      instructions: `Row at a comfortable, conversational pace. Focus on smooth technique and relaxation. Power should feel very easy at ${Math.round((powerRange[0] + powerRange[1]) / 2)}W.`,
      
      warmup: { duration: 150, description: 'Gradual warm-up building to recovery pace' },
      cooldown: { duration: 150, description: 'Easy cool-down with stretching' }
    };
  }

  generateEnduranceWorkout(duration, difficulty) {
    const zones = this.profile.trainingZones;
    const powerRange = zones.endurance.power;
    const basePower = Math.round((powerRange[0] + powerRange[1]) / 2);
    
    const difficultyMultipliers = {
      'easy': { power: 0.9, intervals: 1 },
      'moderate': { power: 1.0, intervals: 2 },
      'hard': { power: 1.1, intervals: 3 }
    };
    
    const multiplier = difficultyMultipliers[difficulty];
    const targetPower = Math.round(basePower * multiplier.power);
    const intervals = multiplier.intervals;

    if (intervals === 1) {
      // Steady state
      return {
        name: `🎯 ${duration >= 2400 ? 'Long' : 'Steady'} State Endurance`,
        description: 'Sustained aerobic effort to build endurance base and improve fat oxidation',
        category: 'ENDURANCE',
        icon: '🎯',
        color: '#22c55e',
        intensity: 'Moderate',
        
        intervals: 1,
        workDuration: duration - 600,
        restDuration: 0,
        targetPower: targetPower,
        targetStrokeRate: 20,
        
        instructions: `Maintain steady effort at ${targetPower}W. Focus on consistent split times and efficient technique. Should feel comfortably hard but sustainable.`,
        
        warmup: { duration: 300, description: '5min progressive warm-up to target power' },
        cooldown: { duration: 300, description: '5min easy cool-down' }
      };
    } else {
      // Interval endurance
      const workTime = Math.round((duration - 600) / intervals * 0.8);
      const restTime = Math.round((duration - 600) / intervals * 0.2);
      
      return {
        name: `💪 ${intervals}x${Math.round(workTime/60)}min Endurance Intervals`,
        description: 'Moderate intensity intervals to develop aerobic power and pacing skills',
        category: 'ENDURANCE',
        icon: '💪',
        color: '#22c55e',
        intensity: difficulty === 'hard' ? 'Moderate-High' : 'Moderate',
        
        intervals,
        workDuration: workTime,
        restDuration: restTime,
        targetPower: targetPower,
        targetStrokeRate: 22,
        
        instructions: `${intervals} sustained efforts at ${targetPower}W. Aim for negative splits - each interval slightly faster than the last. Rest should feel easy but keep moving.`,
        
        warmup: { duration: 300, description: '5min build to first interval pace' },
        cooldown: { duration: 300, description: '5min progressive cool-down' }
      };
    }
  }

  generateThresholdWorkout(duration, difficulty) {
    const zones = this.profile.trainingZones;
    const powerRange = zones.threshold.power;
    const basePower = Math.round((powerRange[0] + powerRange[1]) / 2);
    
    const difficultyConfigs = {
      'easy': { intervals: 3, workTime: 8, restTime: 3, powerMult: 0.95 },
      'moderate': { intervals: 4, workTime: 6, restTime: 2, powerMult: 1.0 },
      'hard': { intervals: 5, workTime: 5, restTime: 2, powerMult: 1.05 }
    };
    
    const config = difficultyConfigs[difficulty];
    const targetPower = Math.round(basePower * config.powerMult);
    
    return {
      name: `⚡ ${config.intervals}x${config.workTime}min Threshold Intervals`,
      description: 'Race pace efforts to improve lactate threshold and anaerobic capacity',
      category: 'THRESHOLD',
      icon: '⚡',
      color: '#f59e0b',
      intensity: 'High',
      
      intervals: config.intervals,
      workDuration: config.workTime * 60,
      restDuration: config.restTime * 60,
      targetPower: targetPower,
      targetStrokeRate: 26,
      
      instructions: `${config.intervals} hard efforts at ${targetPower}W - this should feel like race pace. Focus on staying relaxed while maintaining power. Recovery should be easy rowing.`,
      
      warmup: { 
        duration: 600, 
        description: '10min progressive warm-up with 3x30s builds to threshold pace' 
      },
      cooldown: { duration: 300, description: '5min easy cool-down' }
    };
  }

  generatePowerWorkout(duration, difficulty) {
    const zones = this.profile.trainingZones;
    const powerRange = zones.power.power;
    const basePower = Math.round((powerRange[0] + powerRange[1]) / 2);
    
    const difficultyConfigs = {
      'easy': { 
        type: 'medium', 
        intervals: 6, 
        workTime: 90, 
        restTime: 90, 
        powerMult: 0.9,
        strokeRate: 28 
      },
      'moderate': { 
        type: 'short', 
        intervals: 8, 
        workTime: 45, 
        restTime: 75, 
        powerMult: 1.0,
        strokeRate: 30 
      },
      'hard': { 
        type: 'micro', 
        intervals: 12, 
        workTime: 20, 
        restTime: 40, 
        powerMult: 1.1,
        strokeRate: 32 
      }
    };
    
    const config = difficultyConfigs[difficulty];
    const targetPower = Math.round(basePower * config.powerMult);
    
    const typeNames = {
      'micro': 'Micro',
      'short': 'Short',
      'medium': 'Medium'
    };
    
    return {
      name: `🚀 ${config.intervals}x${config.workTime}s ${typeNames[config.type]} Power`,
      description: 'High-intensity intervals to develop anaerobic power and neuromuscular recruitment',
      category: 'POWER',
      icon: '🚀',
      color: '#ef4444',
      intensity: 'Very High',
      
      intervals: config.intervals,
      workDuration: config.workTime,
      restDuration: config.restTime,
      targetPower: targetPower,
      targetStrokeRate: config.strokeRate,
      
      instructions: `${config.intervals} maximum efforts at ${targetPower}W+. Start explosive and maintain power. Full recovery between intervals - this should feel very hard but brief.`,
      
      warmup: { 
        duration: 900, 
        description: '15min progressive warm-up with 4x10s strides at target rate' 
      },
      cooldown: { duration: 600, description: '10min easy cool-down with light stretching' }
    };
  }

  generateVarietyWorkout(duration, difficulty) {
    // Mixed workout combining different zones
    const zones = this.profile.trainingZones;
    
    return {
      name: '🎨 Variety Training Session',
      description: 'Mixed-intensity workout targeting multiple energy systems and preventing adaptation',
      category: 'VARIETY',
      icon: '🎨',
      color: '#8b5cf6',
      intensity: 'Variable',
      
      // Create a pyramid-style workout
      intervals: 7,
      workDuration: 'varied',
      restDuration: 90,
      targetPower: Math.round((zones.endurance.power[1] + zones.threshold.power[0]) / 2),
      targetStrokeRate: 24,
      pyramid: [120, 180, 240, 300, 240, 180, 120], // 2-3-4-5-4-3-2 minute pyramid
      
      instructions: 'Progressive pyramid building intensity to peak then descending. Start conservative, build each piece, finish strong.',
      
      warmup: { duration: 600, description: '10min progressive warm-up' },
      cooldown: { duration: 300, description: '5min easy cool-down' }
    };
  }

  explainWorkout(workout, type) {
    const reasons = [];
    
    // Performance-based reasoning
    if (this.profile.recoveryNeeds === 'high') {
      reasons.push('Your recent training load suggests you need recovery');
    }
    
    if (this.profile.progressTrend === 'improving') {
      reasons.push('Your performance is trending upward - time to push harder');
    }
    
    if (this.profile.progressTrend === 'declining') {
      reasons.push('Performance has dipped recently - focusing on moderate intensity');
    }
    
    // Focus area reasoning
    const focusAreas = this.profile.focusAreas;
    if (focusAreas.includes('base_building')) {
      reasons.push('Building your aerobic base for long-term improvements');
    }
    
    if (focusAreas.includes('threshold_development')) {
      reasons.push('Your lactate threshold needs development for better race performance');
    }
    
    if (focusAreas.includes('peak_power')) {
      reasons.push('Time to work on explosive power and sprint capabilities');
    }
    
    // Workout type specific
    const typeExplanations = {
      'recovery': 'Active recovery promotes adaptation while maintaining movement quality',
      'endurance': 'Endurance work builds your aerobic engine and fat-burning capacity',
      'threshold': 'Threshold training improves your race pace and lactate tolerance',
      'power': 'Power intervals develop neuromuscular recruitment and anaerobic capacity'
    };
    
    if (typeExplanations[type]) {
      reasons.push(typeExplanations[type]);
    }
    
    return reasons.length > 0 ? reasons : ['Balanced training based on your current fitness level'];
  }

  suggestAdaptations(workout) {
    const adaptations = [];
    
    // Power adaptations
    if (workout.targetPower) {
      adaptations.push({
        type: 'power',
        easier: `Reduce power to ${Math.round(workout.targetPower * 0.9)}W if feeling fatigued`,
        harder: `Increase power to ${Math.round(workout.targetPower * 1.1)}W if feeling strong`
      });
    }
    
    // Duration adaptations
    if (workout.intervals > 1) {
      adaptations.push({
        type: 'volume',
        easier: `Reduce to ${workout.intervals - 1} intervals if needed`,
        harder: `Add 1-2 intervals if recovering well`
      });
    }
    
    // Intensity adaptations
    adaptations.push({
      type: 'intensity',
      easier: 'Focus on technique and consistency over hitting exact targets',
      harder: 'Push negative splits - make each interval slightly faster'
    });
    
    return adaptations;
  }

  getNextWorkoutPreview() {
    // Simulate what the next workout might be
    const currentType = this.profile.nextWorkoutType;
    const sequence = {
      'recovery': 'endurance',
      'endurance': this.profile.focusAreas.includes('threshold_development') ? 'threshold' : 'power',
      'threshold': 'recovery',
      'power': 'endurance'
    };
    
    const nextType = sequence[currentType] || 'endurance';
    
    const previews = {
      'recovery': 'Easy recovery session to promote adaptation',
      'endurance': 'Moderate aerobic work to build base fitness',
      'threshold': 'Race pace intervals to improve lactate threshold',
      'power': 'High-intensity intervals for anaerobic development'
    };
    
    return {
      type: nextType,
      description: previews[nextType],
      recommendedGap: this.calculateRestDays(currentType, nextType)
    };
  }

  calculateRestDays(currentType, nextType) {
    const intensity = { 'recovery': 1, 'endurance': 2, 'threshold': 4, 'power': 5 };
    const currentIntensity = intensity[currentType] || 2;
    const nextIntensity = intensity[nextType] || 2;
    
    if (currentIntensity >= 4 && nextIntensity >= 4) return 2; // Hard -> Hard needs 2 days
    if (currentIntensity >= 4) return 1; // Hard -> Easy needs 1 day
    return 0; // Easy can be consecutive
  }
}

export default AdaptiveWorkoutGenerator;