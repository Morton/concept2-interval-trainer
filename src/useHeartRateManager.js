import { useState, useEffect, useCallback } from 'react';

/**
 * Unified Heart Rate Manager
 * Handles heart rate data from multiple sources (PM5 rower, Apple Watch, etc.)
 * with intelligent source prioritization and conflict resolution
 */
export function useHeartRateManager(rowData, appleWatchHeartRate) {
  const [heartRate, setHeartRate] = useState(null);
  const [source, setSource] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [sources, setSources] = useState({
    pm5: { available: false, value: null, lastUpdated: null },
    appleWatch: { available: false, value: null, lastUpdated: null }
  });

  // Heart rate source priority (higher number = higher priority)
  const SOURCE_PRIORITY = {
    pm5: 1,      // PM5 has lower priority (often less accurate, can be from chest strap)
    appleWatch: 2 // Apple Watch has higher priority (more accurate wrist-based measurement)
  };

  // Extract PM5 heart rate data
  useEffect(() => {
    const pm5HeartRate = rowData?.additionalStatus1?.heartRateBPM;
    const isValid = pm5HeartRate !== null && pm5HeartRate !== undefined && pm5HeartRate !== 255 && pm5HeartRate > 0;
    
    setSources(prev => ({
      ...prev,
      pm5: {
        available: isValid,
        value: isValid ? pm5HeartRate : null,
        lastUpdated: isValid ? new Date() : prev.pm5.lastUpdated
      }
    }));
  }, [rowData]);

  // Extract Apple Watch heart rate data
  useEffect(() => {
    const isValid = appleWatchHeartRate?.heartRate !== null && appleWatchHeartRate?.heartRate !== undefined && appleWatchHeartRate?.heartRate > 0;
    
    setSources(prev => ({
      ...prev,
      appleWatch: {
        available: isValid,
        value: isValid ? appleWatchHeartRate.heartRate : null,
        lastUpdated: isValid ? (appleWatchHeartRate.lastUpdated || new Date()) : prev.appleWatch.lastUpdated
      }
    }));
  }, [appleWatchHeartRate]);

  // Determine the best heart rate source and value
  useEffect(() => {
    const availableSources = Object.entries(sources)
      .filter(([, data]) => data.available && data.value > 0)
      .sort(([a], [b]) => SOURCE_PRIORITY[b] - SOURCE_PRIORITY[a]); // Sort by priority (desc)

    if (availableSources.length === 0) {
      setHeartRate(null);
      setSource(null);
      setLastUpdated(null);
      return;
    }

    const [bestSource, bestData] = availableSources[0];
    
    // Additional logic: prefer more recent data if priorities are close
    if (availableSources.length > 1) {
      const [secondSource, secondData] = availableSources[1];
      const priorityDiff = SOURCE_PRIORITY[bestSource] - SOURCE_PRIORITY[secondSource];
      
      // If priority difference is small (1) and second source is more recent (within 10 seconds)
      if (priorityDiff <= 1 && secondData.lastUpdated && bestData.lastUpdated) {
        const timeDiff = Math.abs(secondData.lastUpdated.getTime() - bestData.lastUpdated.getTime());
        if (timeDiff < 10000 && secondData.lastUpdated > bestData.lastUpdated) {
          setHeartRate(secondData.value);
          setSource(secondSource);
          setLastUpdated(secondData.lastUpdated);
          return;
        }
      }
    }

    setHeartRate(bestData.value);
    setSource(bestSource);
    setLastUpdated(bestData.lastUpdated);
  }, [sources]);

  // Get heart rate zone based on common training zones
  const getHeartRateZone = useCallback((hr = heartRate) => {
    if (!hr || hr <= 0) return { zone: 0, name: 'Unknown', color: 'default' };
    
    // Basic heart rate zones (can be customized per user)
    if (hr < 100) return { zone: 1, name: 'Recovery', color: 'success' };
    if (hr < 120) return { zone: 2, name: 'Base', color: 'primary' };
    if (hr < 140) return { zone: 3, name: 'Aerobic', color: 'primary' };
    if (hr < 160) return { zone: 4, name: 'Threshold', color: 'warning' };
    if (hr < 180) return { zone: 5, name: 'VO2 Max', color: 'error' };
    return { zone: 6, name: 'Neuromuscular', color: 'error' };
  }, [heartRate]);

  // Get source display information
  const getSourceInfo = useCallback(() => {
    const sourceNames = {
      pm5: 'PM5 Rower',
      appleWatch: 'Apple Watch'
    };

    const sourceIcons = {
      pm5: '🚣‍♂️',
      appleWatch: '⌚'
    };

    return {
      name: source ? sourceNames[source] : 'None',
      icon: source ? sourceIcons[source] : '❓',
      priority: source ? SOURCE_PRIORITY[source] : 0,
      available: Object.values(sources).some(s => s.available)
    };
  }, [source, sources]);

  // Check if multiple sources are available (potential conflict)
  const hasMultipleSources = Object.values(sources).filter(s => s.available).length > 1;

  // Get all available sources for debugging/display
  const getAvailableSources = useCallback(() => {
    return Object.entries(sources)
      .filter(([, data]) => data.available)
      .map(([sourceName, data]) => ({
        name: sourceName,
        value: data.value,
        lastUpdated: data.lastUpdated,
        priority: SOURCE_PRIORITY[sourceName]
      }))
      .sort((a, b) => b.priority - a.priority);
  }, [sources]);

  return {
    // Current heart rate data
    heartRate,
    source,
    lastUpdated,
    
    // Source information
    sourceInfo: getSourceInfo(),
    hasMultipleSources,
    availableSources: getAvailableSources(),
    
    // Heart rate analysis
    zone: getHeartRateZone(),
    getHeartRateZone,
    
    // Raw source data (for debugging)
    sources
  };
}

export default useHeartRateManager;