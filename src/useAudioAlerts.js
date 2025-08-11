import { useEffect, useRef, useCallback } from 'react';
import { WORKOUT_STATES } from './useIntervalTimer';

export function useAudioAlerts(state, timeRemaining) {
  const audioContextRef = useRef(null);
  const previousStateRef = useRef(null);

  useEffect(() => {
    if (!audioContextRef.current && typeof window !== 'undefined' && window.AudioContext) {
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
  }, []);

  const playBeep = useCallback((frequency = 800, duration = 200, volume = 0.3) => {
    if (!audioContextRef.current) return;
    
    const oscillator = audioContextRef.current.createOscillator();
    const gainNode = audioContextRef.current.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContextRef.current.destination);
    
    oscillator.frequency.value = frequency;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(volume, audioContextRef.current.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContextRef.current.currentTime + duration / 1000);
    
    oscillator.start(audioContextRef.current.currentTime);
    oscillator.stop(audioContextRef.current.currentTime + duration / 1000);
  }, []);

  const playTransitionSound = useCallback((newState) => {
    switch (newState) {
      case WORKOUT_STATES.WORK:
        playBeep(1000, 300, 0.4);
        setTimeout(() => playBeep(1200, 300, 0.4), 150);
        break;
      case WORKOUT_STATES.REST:
        playBeep(600, 300, 0.3);
        setTimeout(() => playBeep(500, 300, 0.3), 150);
        break;
      case WORKOUT_STATES.COMPLETE:
        playBeep(800, 200, 0.3);
        setTimeout(() => playBeep(1000, 200, 0.3), 100);
        setTimeout(() => playBeep(1200, 400, 0.4), 200);
        break;
      case WORKOUT_STATES.COUNTDOWN:
        playBeep(700, 150, 0.2);
        break;
      default:
        break;
    }
  }, [playBeep]);

  const playCountdownBeep = useCallback(() => {
    playBeep(900, 100, 0.2);
  }, [playBeep]);

  useEffect(() => {
    if (state !== previousStateRef.current && state !== WORKOUT_STATES.IDLE) {
      playTransitionSound(state);
    }
    previousStateRef.current = state;
  }, [state, playTransitionSound]);

  useEffect(() => {
    if (state === WORKOUT_STATES.COUNTDOWN && timeRemaining <= 3 && timeRemaining > 0) {
      playCountdownBeep();
    }
    
    if ((state === WORKOUT_STATES.WORK || state === WORKOUT_STATES.REST) && 
        timeRemaining <= 3 && timeRemaining > 0) {
      playCountdownBeep();
    }
  }, [state, timeRemaining, playCountdownBeep]);

  return { playBeep };
}