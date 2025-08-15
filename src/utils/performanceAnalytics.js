/**
 * Performance Analytics Engine
 * Analyzes workout history to determine user capabilities and training needs
 */

export class PerformanceAnalytics {
  constructor(workoutHistory) {
    this.history = workoutHistory;
    this.analytics = this.analyzePerformance();
  }

  analyzePerformance() {
    if (!this.history || this.history.length === 0) {
      return this.getDefaultProfile();
    }

    const recentWorkouts = this.getRecentWorkouts(30); // Last 30 days
    const powerData = this.extractPowerData();
    const volumeData = this.extractVolumeData();
    
    return {
      // Performance baselines
      currentFitness: this.calculateCurrentFitness(),
      powerProfile: this.analyzePowerProfile(),
      enduranceProfile: this.analyzeEnduranceProfile(),
      
      // Training patterns
      trainingLoad: this.calculateTrainingLoad(),
      recoveryNeeds: this.assessRecoveryNeeds(),
      progressTrend: this.analyzeProgressTrend(),
      
      // Personalized zones
      trainingZones: this.calculatePersonalZones(),
      
      // Recommendations
      focusAreas: this.identifyFocusAreas(),
      nextWorkoutType: this.recommendNextWorkoutType()
    };
  }

  getDefaultProfile() {
    return {
      currentFitness: 'beginner',
      powerProfile: { threshold: 150, peak: 200, endurance: 120 },
      enduranceProfile: { baseDistance: 2000, maxDistance: 5000, avgPace: 140 },
      trainingLoad: 'low',
      recoveryNeeds: 'moderate',
      progressTrend: 'stable',
      trainingZones: {
        recovery: { power: [80, 110], pace: [160, 180] },
        endurance: { power: [110, 140], pace: [140, 160] },
        threshold: { power: [140, 170], pace: [120, 140] },
        power: { power: [170, 220], pace: [100, 120] },
        peak: { power: [220, 300], pace: [90, 110] }
      },
      focusAreas: ['base_building'],
      nextWorkoutType: 'endurance'
    };
  }

  getRecentWorkouts(days = 30) {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    
    return this.history.filter(workout => {
      const workoutDate = new Date(workout.date);
      return workoutDate >= cutoff;
    });
  }

  extractPowerData() {
    return this.history
      .filter(w => w.avgPower && w.avgPower > 0)
      .map(w => ({
        date: new Date(w.date),
        avgPower: w.avgPower,
        duration: w.totalTime,
        intensity: this.calculateIntensity(w)
      }))
      .sort((a, b) => a.date - b.date);
  }

  extractVolumeData() {
    return this.history.map(w => ({
      date: new Date(w.date),
      distance: w.totalDistance || 0,
      time: w.totalTime || 0,
      workload: this.calculateWorkload(w)
    }));
  }

  calculateCurrentFitness() {
    const recent = this.getRecentWorkouts(14);
    if (recent.length < 3) return 'beginner';
    
    const avgPower = recent.reduce((sum, w) => sum + (w.avgPower || 0), 0) / recent.length;
    const maxDuration = Math.max(...recent.map(w => w.totalTime || 0));
    const frequency = recent.length / 2; // workouts per week
    
    if (avgPower > 250 && maxDuration > 3600 && frequency > 5) return 'elite';
    if (avgPower > 200 && maxDuration > 2400 && frequency > 4) return 'advanced';
    if (avgPower > 150 && maxDuration > 1800 && frequency > 3) return 'intermediate';
    return 'beginner';
  }

  analyzePowerProfile() {
    const powerData = this.extractPowerData();
    if (powerData.length < 5) return this.getDefaultProfile().powerProfile;

    // Calculate different power capabilities
    const shortEfforts = powerData.filter(d => d.duration < 300); // < 5min
    const mediumEfforts = powerData.filter(d => d.duration >= 300 && d.duration < 1200); // 5-20min
    const longEfforts = powerData.filter(d => d.duration >= 1200); // > 20min

    return {
      peak: shortEfforts.length > 0 ? Math.max(...shortEfforts.map(e => e.avgPower)) : 200,
      threshold: mediumEfforts.length > 0 ? this.percentile(mediumEfforts.map(e => e.avgPower), 80) : 150,
      endurance: longEfforts.length > 0 ? this.percentile(longEfforts.map(e => e.avgPower), 50) : 120
    };
  }

  analyzeEnduranceProfile() {
    const volumeData = this.extractVolumeData();
    if (volumeData.length < 5) return this.getDefaultProfile().enduranceProfile;

    const distances = volumeData.map(d => d.distance).filter(d => d > 0);
    const paces = this.history
      .filter(w => w.avgPace && w.avgPace > 0)
      .map(w => w.avgPace);

    return {
      baseDistance: distances.length > 0 ? this.percentile(distances, 25) : 2000,
      maxDistance: distances.length > 0 ? Math.max(...distances) : 5000,
      avgPace: paces.length > 0 ? this.median(paces) : 140
    };
  }

  calculateTrainingLoad() {
    const recent = this.getRecentWorkouts(7);
    if (recent.length === 0) return 'low';

    const totalWorkload = recent.reduce((sum, w) => sum + this.calculateWorkload(w), 0);
    const avgWorkload = totalWorkload / recent.length;

    if (avgWorkload > 300) return 'very_high';
    if (avgWorkload > 200) return 'high';
    if (avgWorkload > 100) return 'moderate';
    return 'low';
  }

  calculateWorkload(workout) {
    // Simple training stress score approximation
    const duration = (workout.totalTime || 0) / 60; // minutes
    const intensity = this.calculateIntensity(workout);
    return duration * intensity * intensity / 100;
  }

  calculateIntensity(workout) {
    const power = workout.avgPower || 0;
    const threshold = this.analytics?.powerProfile?.threshold || 150;
    return Math.max(0.3, Math.min(2.0, power / threshold));
  }

  assessRecoveryNeeds() {
    const recent = this.getRecentWorkouts(3);
    const trend = this.analyzePerformanceTrend(recent);
    const load = this.calculateTrainingLoad();

    if (trend === 'declining' || load === 'very_high') return 'high';
    if (load === 'high') return 'moderate';
    return 'low';
  }

  analyzeProgressTrend() {
    const powerData = this.extractPowerData();
    if (powerData.length < 10) return 'stable';

    // Compare recent vs older performance
    const recent = powerData.slice(-5);
    const older = powerData.slice(-15, -5);

    if (recent.length < 3 || older.length < 3) return 'stable';

    const recentAvg = recent.reduce((sum, d) => sum + d.avgPower, 0) / recent.length;
    const olderAvg = older.reduce((sum, d) => sum + d.avgPower, 0) / older.length;

    const improvement = (recentAvg - olderAvg) / olderAvg;

    if (improvement > 0.05) return 'improving';
    if (improvement < -0.05) return 'declining';
    return 'stable';
  }

  calculatePersonalZones() {
    const powerProfile = this.analytics?.powerProfile || this.getDefaultProfile().powerProfile;
    const enduranceProfile = this.analytics?.enduranceProfile || this.getDefaultProfile().enduranceProfile;

    const threshold = powerProfile.threshold;
    const endurancePace = enduranceProfile.avgPace;

    return {
      recovery: {
        power: [Math.round(threshold * 0.5), Math.round(threshold * 0.65)],
        pace: [Math.round(endurancePace * 1.2), Math.round(endurancePace * 1.4)],
        description: 'Active recovery and base building'
      },
      endurance: {
        power: [Math.round(threshold * 0.65), Math.round(threshold * 0.85)],
        pace: [Math.round(endurancePace * 1.0), Math.round(endurancePace * 1.2)],
        description: 'Aerobic base and fat burning'
      },
      threshold: {
        power: [Math.round(threshold * 0.85), Math.round(threshold * 1.05)],
        pace: [Math.round(endurancePace * 0.85), Math.round(endurancePace * 1.0)],
        description: 'Lactate threshold and race pace'
      },
      power: {
        power: [Math.round(threshold * 1.05), Math.round(threshold * 1.3)],
        pace: [Math.round(endurancePace * 0.7), Math.round(endurancePace * 0.85)],
        description: 'VO2 max and anaerobic power'
      },
      peak: {
        power: [Math.round(threshold * 1.3), Math.round(threshold * 1.8)],
        pace: [Math.round(endurancePace * 0.55), Math.round(endurancePace * 0.7)],
        description: 'Neuromuscular power and speed'
      }
    };
  }

  identifyFocusAreas() {
    const areas = [];
    const fitness = this.analytics?.currentFitness || 'beginner';
    const trend = this.analytics?.progressTrend || 'stable';
    const powerProfile = this.analytics?.powerProfile || {};

    // Base building for beginners
    if (fitness === 'beginner') {
      areas.push('base_building', 'technique');
    }

    // Power development if threshold is low relative to peak
    if (powerProfile.peak && powerProfile.threshold) {
      const ratio = powerProfile.threshold / powerProfile.peak;
      if (ratio < 0.7) areas.push('threshold_development');
      if (ratio > 0.9) areas.push('peak_power');
    }

    // Recovery if performance declining
    if (trend === 'declining') {
      areas.push('recovery');
    }

    // Variety if plateau
    if (trend === 'stable' && fitness !== 'beginner') {
      areas.push('variety');
    }

    return areas.length > 0 ? areas : ['base_building'];
  }

  recommendNextWorkoutType() {
    const recent = this.getRecentWorkouts(5);
    const recoveryNeeds = this.analytics?.recoveryNeeds || 'low';
    const focusAreas = this.analytics?.focusAreas || ['base_building'];

    // Force recovery if needed
    if (recoveryNeeds === 'high') return 'recovery';

    // Look at recent workout types to ensure variety
    const recentTypes = recent.map(w => this.classifyWorkoutType(w));
    
    // If last 2 workouts were intense, suggest easier
    if (recentTypes.slice(-2).every(type => ['power', 'threshold'].includes(type))) {
      return 'endurance';
    }

    // Based on focus areas
    if (focusAreas.includes('recovery')) return 'recovery';
    if (focusAreas.includes('base_building')) return 'endurance';
    if (focusAreas.includes('threshold_development')) return 'threshold';
    if (focusAreas.includes('peak_power')) return 'power';

    return 'endurance'; // Default
  }

  classifyWorkoutType(workout) {
    const intensity = this.calculateIntensity(workout);
    const duration = workout.totalTime || 0;

    if (intensity < 0.7) return 'recovery';
    if (intensity < 0.9 && duration > 1200) return 'endurance';
    if (intensity < 1.1) return 'threshold';
    return 'power';
  }

  // Utility functions
  percentile(arr, p) {
    const sorted = arr.sort((a, b) => a - b);
    const index = Math.ceil(sorted.length * (p / 100)) - 1;
    return sorted[Math.max(0, index)];
  }

  median(arr) {
    return this.percentile(arr, 50);
  }
}

export default PerformanceAnalytics;