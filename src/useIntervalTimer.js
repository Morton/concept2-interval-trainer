import { useState, useEffect, useCallback, useRef } from 'react';

export const WORKOUT_STATES = {
  IDLE: 'idle',
  COUNTDOWN: 'countdown',
  WORK: 'work',
  REST: 'rest',
  COMPLETE: 'complete',
  PAUSED: 'paused'
};

export function useIntervalTimer(config) {
  const [state, setState] = useState(WORKOUT_STATES.IDLE);
  const [currentInterval, setCurrentInterval] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [totalElapsed, setTotalElapsed] = useState(0);
  const [intervalData, setIntervalData] = useState([]);
  
  const intervalRef = useRef(null);
  const startTimeRef = useRef(null);
  const pausedTimeRef = useRef(0);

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
    startTimeRef.current = Date.now();
    pausedTimeRef.current = 0;
  }, [config]);

  const pauseWorkout = useCallback(() => {
    if (state === WORKOUT_STATES.WORK || state === WORKOUT_STATES.REST) {
      pausedTimeRef.current = Date.now();
      setState(WORKOUT_STATES.PAUSED);
    }
  }, [state]);

  const resumeWorkout = useCallback(() => {
    if (state === WORKOUT_STATES.PAUSED) {
      const pauseDuration = Date.now() - pausedTimeRef.current;
      startTimeRef.current += pauseDuration;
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
        setTimeRemaining(getDuration());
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
          setTimeRemaining(getDuration());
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

  useEffect(() => {
    if (state === WORKOUT_STATES.IDLE || 
        state === WORKOUT_STATES.COMPLETE || 
        state === WORKOUT_STATES.PAUSED) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    intervalRef.current = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          transitionState();
          return getDuration();
        }
        return prev - 1;
      });
      
      if (startTimeRef.current) {
        setTotalElapsed(Math.floor((Date.now() - startTimeRef.current) / 1000));
      }
    }, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [state, transitionState, getDuration]);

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