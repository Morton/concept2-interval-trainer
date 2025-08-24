import { useState, useEffect, useCallback } from 'react';
import { AdaptiveWorkoutGenerator } from '../utils/adaptiveWorkoutGenerator.js';

export function useAdaptiveWorkouts(workoutHistory) {
  const [generator, setGenerator] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(true);

  useEffect(() => {
    // Always create generator, even with empty history
    setIsAnalyzing(true);
    
    try {
      // Create generator and analyze performance
      // AdaptiveWorkoutGenerator handles empty history with defaults
      const workoutGen = new AdaptiveWorkoutGenerator(workoutHistory || []);
      setGenerator(workoutGen);
      setAnalytics(workoutGen.analytics.analytics);
      setIsAnalyzing(false);
    } catch (error) {
      console.error('[useAdaptiveWorkouts] Error creating generator:', error);
      // Create a generator with empty history as fallback
      try {
        const workoutGen = new AdaptiveWorkoutGenerator([]);
        setGenerator(workoutGen);
        setAnalytics(workoutGen.analytics.analytics);
      } catch (fallbackError) {
        console.error('[useAdaptiveWorkouts] Fallback generator also failed:', fallbackError);
      }
      setIsAnalyzing(false);
    }
  }, [workoutHistory]);

  const generateAdaptiveWorkout = useCallback((preferences = {}) => {
    if (!generator) return null;
    
    try {
      return generator.generateWorkout(preferences);
    } catch (error) {
      console.error('Error generating adaptive workout:', error);
      return null;
    }
  }, [generator]);

  const getPerformanceInsights = useCallback(() => {
    if (!analytics) return null;

    return {
      currentLevel: analytics.currentFitness,
      trainingLoad: analytics.trainingLoad,
      recoveryNeeds: analytics.recoveryNeeds,
      progressTrend: analytics.progressTrend,
      focusAreas: analytics.focusAreas,
      powerProfile: analytics.powerProfile,
      enduranceProfile: analytics.enduranceProfile,
      personalZones: analytics.trainingZones
    };
  }, [analytics]);

  const getRecommendations = useCallback(() => {
    if (!analytics) return null;

    const insights = getPerformanceInsights();
    const recommendations = [];

    // Training recommendations
    if (insights.recoveryNeeds === 'high') {
      recommendations.push({
        type: 'recovery',
        priority: 'high',
        title: 'Take a recovery day',
        description: 'Your training load is high. Consider an easy session or rest day.',
        icon: '🛌'
      });
    }

    if (insights.progressTrend === 'improving') {
      recommendations.push({
        type: 'progression',
        priority: 'medium',
        title: 'You\'re improving!',
        description: 'Performance is trending up. Consider increasing training intensity.',
        icon: '📈'
      });
    }

    if (insights.focusAreas.includes('base_building')) {
      recommendations.push({
        type: 'focus',
        priority: 'medium',
        title: 'Focus on base building',
        description: 'More endurance work will improve your aerobic foundation.',
        icon: '🏗️'
      });
    }

    if (insights.focusAreas.includes('threshold_development')) {
      recommendations.push({
        type: 'focus',
        priority: 'medium',
        title: 'Develop your threshold',
        description: 'Race pace intervals will improve your lactate threshold.',
        icon: '⚡'
      });
    }

    // Performance insights
    if (insights.powerProfile.peak && insights.powerProfile.threshold) {
      const ratio = insights.powerProfile.threshold / insights.powerProfile.peak;
      if (ratio < 0.7) {
        recommendations.push({
          type: 'balance',
          priority: 'low',
          title: 'Balance your power profile',
          description: 'Your sustained power could be improved relative to peak power.',
          icon: '⚖️'
        });
      }
    }

    return recommendations;
  }, [analytics, getPerformanceInsights]);

  const getTrainingZones = useCallback(() => {
    return analytics?.trainingZones || null;
  }, [analytics]);

  return {
    // Core functions
    generateAdaptiveWorkout,
    getPerformanceInsights,
    getRecommendations,
    getTrainingZones,
    
    // State
    isReady: !isAnalyzing && generator !== null,
    isAnalyzing,
    hasHistory: Array.isArray(workoutHistory) && workoutHistory.length > 0,
    
    // Raw data (for debugging/advanced use)
    analytics,
    generator
  };
}

export default useAdaptiveWorkouts;