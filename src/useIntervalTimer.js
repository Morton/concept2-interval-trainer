import { useState, useEffect, useCallback, useRef } from 'react';

export const WORKOUT_STATES = {
  IDLE: 'idle',
  COUNTDOWN: 'countdown',
  WORK: 'work',
  REST: 'rest',
  COMPLETE: 'complete',
  PAUSED: 'paused'
};

export function useIntervalTimer(config, rowData, connected) {
  const [state, setState] = useState(WORKOUT_STATES.IDLE);
  const [currentInterval, setCurrentInterval] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [totalElapsed, setTotalElapsed] = useState(0);
  const [intervalData, setIntervalData] = useState([]);
  
  const intervalRef = useRef(null);
  const workoutStartTimeRef = useRef(null);
  const intervalStartTimeRef = useRef(null);
  const pausedTimeRef = useRef(0);
  const lastRowerTimeRef = useRef(0);
  const currentRowerTimeRef = useRef(0);

  const getDuration = useCallback(() => {
    if (!config) return 0;
    
    if (state === WORKOUT_STATES.COUNTDOWN) return 5;
    if (state === WORKOUT_STATES.WORK) {
      if (config.pyramid && currentInterval > 0) {
        return config.pyramid[currentInterval - 1] || config.workDuration;
      }
      return config.workDuration;
    }
    if (state === WORKOUT_STATES.REST) {
      // For advanced workouts, rest might vary by interval
      if (config.restProgression && currentInterval > 0) {
        return config.restProgression[currentInterval - 1] || config.restDuration;
      }
      return config.restDuration;
    }
    return 0;
  }, [state, config, currentInterval]);

  const getCurrentTargets = useCallback(() => {
    if (!config || currentInterval <= 0) return {};
    
    const targets = {
      power: config.targetPower,
      strokeRate: config.targetStrokeRate,
      heartRate: config.targetHeartRate
    };

    // Handle step-up workouts
    if (config.stepUp && state === WORKOUT_STATES.WORK) {
      const intervalTime = getDuration() - timeRemaining;
      const stepNumber = Math.floor(intervalTime / (config.stepUp.intervalMinutes * 60));
      targets.power = config.stepUp.startWatts + (stepNumber * config.stepUp.increment);
    }

    // Handle stroke rate progression
    if (config.rateProgression && currentInterval > 0) {
      targets.strokeRate = config.rateProgression[currentInterval - 1] || config.targetStrokeRate;
    }

    return targets;
  }, [config, currentInterval, state, timeRemaining, getDuration]);

  const startWorkout = useCallback(() => {
    if (!config || config.intervals <= 0) return;
    
    setState(WORKOUT_STATES.COUNTDOWN);
    setCurrentInterval(0);
    setTimeRemaining(5);
    setTotalElapsed(0);
    setIntervalData([]);
    
    // Use rower's elapsed time as reference
    if (connected && rowData?.generalStatus?.elapsedTimeSec !== undefined) {
      workoutStartTimeRef.current = rowData.generalStatus.elapsedTimeSec;
      lastRowerTimeRef.current = rowData.generalStatus.elapsedTimeSec;
    } else {
      console.error('Cannot start workout: Rower not connected or no elapsed time data');
      return;
    }
    
    intervalStartTimeRef.current = workoutStartTimeRef.current;
    pausedTimeRef.current = 0;
  }, [config, connected, rowData]);

  const pauseWorkout = useCallback(() => {
    if (state === WORKOUT_STATES.WORK || state === WORKOUT_STATES.REST) {
      pausedTimeRef.current = Date.now();
      setState(WORKOUT_STATES.PAUSED);
    }
  }, [state]);

  const resumeWorkout = useCallback(() => {
    if (state === WORKOUT_STATES.PAUSED) {
      const pauseDuration = Date.now() - pausedTimeRef.current;
      intervalStartTimeRef.current += pauseDuration;
      setState(timeRemaining > 0 ? 
        (currentInterval > 0 ? WORKOUT_STATES.WORK : WORKOUT_STATES.COUNTDOWN) : 
        WORKOUT_STATES.REST
      );
    }
  }, [state, timeRemaining, currentInterval]);

  const stopWorkout = useCallback(() => {
    setState(WORKOUT_STATES.IDLE);
    setCurrentInterval(0);
    setTimeRemaining(0);
    setTotalElapsed(0);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const transitionState = useCallback(() => {
    if (!config) return;

    switch (state) {
      case WORKOUT_STATES.COUNTDOWN:
        setState(WORKOUT_STATES.WORK);
        setCurrentInterval(1);
        setTimeRemaining(config.workDuration);
        // Reset interval start time for first work interval
        intervalStartTimeRef.current = currentRowerTimeRef.current;
        break;
        
      case WORKOUT_STATES.WORK:
        if (currentInterval >= config.intervals) {
          setState(WORKOUT_STATES.COMPLETE);
        } else if (config.restDuration > 0) {
          setState(WORKOUT_STATES.REST);
          setTimeRemaining(config.restDuration);
        } else {
          setCurrentInterval(prev => prev + 1);
          setTimeRemaining(getDuration());
        }
        break;
        
      case WORKOUT_STATES.REST:
        if (currentInterval < config.intervals) {
          setState(WORKOUT_STATES.WORK);
          setCurrentInterval(prev => prev + 1);
          const nextInterval = currentInterval + 1;
          const workDuration = config.pyramid && config.pyramid[nextInterval - 1] 
            ? config.pyramid[nextInterval - 1] 
            : config.workDuration;
          setTimeRemaining(workDuration);
        } else {
          setState(WORKOUT_STATES.COMPLETE);
        }
        break;
        
      default:
        break;
    }
  }, [state, currentInterval, config, getDuration]);

  const recordIntervalData = useCallback((data) => {
    setIntervalData(prev => {
      const newData = [...prev];
      if (currentInterval > 0 && currentInterval <= newData.length) {
        newData[currentInterval - 1] = {
          ...newData[currentInterval - 1],
          ...data
        };
      } else if (currentInterval > 0) {
        newData.push({
          interval: currentInterval,
          ...data
        });
      }
      return newData;
    });
  }, [currentInterval]);

  // Update workout progress based on rower time
  useEffect(() => {
    if (state === WORKOUT_STATES.IDLE || 
        state === WORKOUT_STATES.COMPLETE || 
        state === WORKOUT_STATES.PAUSED ||
        !connected || 
        !rowData?.generalStatus?.elapsedTimeSec) {
      return;
    }

    const currentRowerTime = rowData.generalStatus.elapsedTimeSec;
    currentRowerTimeRef.current = currentRowerTime;

    if (workoutStartTimeRef.current === null) return;

    // Calculate total elapsed time since workout started
    const totalElapsedTime = currentRowerTime - workoutStartTimeRef.current;
    setTotalElapsed(Math.floor(totalElapsedTime));

    // Calculate time elapsed in current interval
    const intervalElapsedTime = currentRowerTime - intervalStartTimeRef.current;
    const intervalDuration = getDuration();

    if (intervalDuration > 0) {
      const remaining = Math.max(0, intervalDuration - Math.floor(intervalElapsedTime));
      setTimeRemaining(remaining);

      // Transition when interval time is up
      if (remaining === 0 && intervalElapsedTime >= intervalDuration) {
        transitionState();
        intervalStartTimeRef.current = currentRowerTime;
      }
    }

    lastRowerTimeRef.current = currentRowerTime;
  }, [rowData, connected, state, getDuration, transitionState]);


  return {
    state,
    currentInterval,
    timeRemaining,
    totalElapsed,
    intervalData,
    totalIntervals: config?.intervals || 0,
    startWorkout,
    pauseWorkout,
    resumeWorkout,
    stopWorkout,
    recordIntervalData,
    getCurrentTargets,
    isActive: state !== WORKOUT_STATES.IDLE && state !== WORKOUT_STATES.COMPLETE
  };
}