import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'concept2_workout_history';
const MAX_HISTORY_ITEMS = 100;

export function useWorkoutHistory() {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setHistory(Array.isArray(parsed) ? parsed : []);
      } catch (error) {
        console.error('Failed to parse workout history:', error);
        setHistory([]);
      }
    }
  }, []);

  const saveWorkout = useCallback((workoutData) => {
    const workout = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      ...workoutData,
      intervals: workoutData.intervals || [],
      totalDistance: workoutData.totalDistance || 0,
      totalTime: workoutData.totalTime || 0,
      avgPower: workoutData.avgPower || 0,
      avgStrokeRate: workoutData.avgStrokeRate || 0,
      avgPace: workoutData.avgPace || 0,
      config: workoutData.config || {}
    };

    setHistory(prev => {
      const updated = [workout, ...prev].slice(0, MAX_HISTORY_ITEMS);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });

    return workout;
  }, []);

  const deleteWorkout = useCallback((workoutId) => {
    setHistory(prev => {
      const updated = prev.filter(w => w.id !== workoutId);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const getStats = useCallback(() => {
    if (history.length === 0) return null;

    const totalWorkouts = history.length;
    const totalDistance = history.reduce((sum, w) => sum + (w.totalDistance || 0), 0);
    const totalTime = history.reduce((sum, w) => sum + (w.totalTime || 0), 0);
    const avgPower = history.reduce((sum, w) => sum + (w.avgPower || 0), 0) / totalWorkouts;
    const bestPower = Math.max(...history.map(w => w.avgPower || 0));
    
    const last7Days = history.filter(w => {
      const workoutDate = new Date(w.date);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return workoutDate >= weekAgo;
    });

    return {
      totalWorkouts,
      totalDistance,
      totalTime,
      avgPower: Math.round(avgPower),
      bestPower,
      workoutsThisWeek: last7Days.length,
      distanceThisWeek: last7Days.reduce((sum, w) => sum + (w.totalDistance || 0), 0)
    };
  }, [history]);

  return {
    history,
    saveWorkout,
    deleteWorkout,
    clearHistory,
    getStats
  };
}