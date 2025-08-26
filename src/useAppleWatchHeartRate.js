import { useState, useCallback, useRef, useEffect } from 'react';

// Standard Bluetooth Heart Rate Service UUIDs
const HEART_RATE_SERVICE_UUID = '0000180d-0000-1000-8000-00805f9b34fb';
const HEART_RATE_MEASUREMENT_CHAR_UUID = '00002a37-0000-1000-8000-00805f9b34fb';
const BODY_SENSOR_LOCATION_CHAR_UUID = '00002a38-0000-1000-8000-00805f9b34fb';

/**
 * Custom hook for connecting to Apple Watch (or any Bluetooth LE Heart Rate device)
 * and getting live heart rate data
 */
export function useAppleWatchHeartRate() {
  const [device, setDevice] = useState(null);
  const [connected, setConnected] = useState(false);
  const [heartRate, setHeartRate] = useState(null);
  const [batteryLevel, setBatteryLevel] = useState(null);
  const [sensorLocation, setSensorLocation] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectionError, setConnectionError] = useState(null);

  const characteristicRef = useRef(null);

  // Parse heart rate measurement data
  const parseHeartRateData = useCallback((dataView) => {
    const flags = dataView.getUint8(0);
    const is16Bit = flags & 0x01;
    
    let heartRateValue;
    let energyExpended = null;
    let rrIntervals = [];
    
    if (is16Bit) {
      heartRateValue = dataView.getUint16(1, true); // little endian
    } else {
      heartRateValue = dataView.getUint8(1);
    }
    
    // Check if energy expended is present
    let offset = is16Bit ? 3 : 2;
    if (flags & 0x08) {
      energyExpended = dataView.getUint16(offset, true);
      offset += 2;
    }
    
    // Check if RR intervals are present
    if (flags & 0x10) {
      const remainingBytes = dataView.byteLength - offset;
      const numIntervals = remainingBytes / 2;
      
      for (let i = 0; i < numIntervals; i++) {
        const rrInterval = dataView.getUint16(offset + (i * 2), true);
        rrIntervals.push(rrInterval * (1.0 / 1024.0) * 1000); // Convert to milliseconds
      }
    }
    
    return {
      heartRate: heartRateValue,
      energyExpended,
      rrIntervals,
      timestamp: new Date()
    };
  }, []);

  // Parse body sensor location
  const parseSensorLocation = useCallback((dataView) => {
    const locationCode = dataView.getUint8(0);
    const locations = {
      0: 'Other',
      1: 'Chest',
      2: 'Wrist',
      3: 'Finger',
      4: 'Hand',
      5: 'Ear Lobe',
      6: 'Foot'
    };
    return locations[locationCode] || 'Unknown';
  }, []);

  const onDisconnected = useCallback(() => {
    console.log('Apple Watch heart rate monitor disconnected');
    setConnected(false);
    setDevice(null);
    setHeartRate(null);
    setBatteryLevel(null);
    setSensorLocation(null);
    setLastUpdated(null);
    setConnectionError(null);
    
    if (characteristicRef.current) {
      try {
        characteristicRef.current.stopNotifications?.();
      } catch (error) {
        console.warn('Error stopping heart rate notifications:', error);
      }
      characteristicRef.current = null;
    }
  }, []);

  const connect = useCallback(async () => {
    if (!navigator.bluetooth) {
      const error = 'Web Bluetooth API not available in this browser';
      setConnectionError(error);
      throw new Error(error);
    }

    setIsConnecting(true);
    setConnectionError(null);

    try {
      console.log('Requesting Apple Watch / Heart Rate device...');
      
      const device = await navigator.bluetooth.requestDevice({
        filters: [
          { services: [HEART_RATE_SERVICE_UUID] }
        ],
        optionalServices: []
      });

      console.log('Heart rate device selected:', device.name);
      setDevice(device);

      device.addEventListener('gattserverdisconnected', onDisconnected);

      const server = await device.gatt.connect();
      console.log('Connected to GATT server');

      const heartRateService = await server.getPrimaryService(HEART_RATE_SERVICE_UUID);
      console.log('Got heart rate service');

      // Get heart rate measurement characteristic
      const heartRateChar = await heartRateService.getCharacteristic(HEART_RATE_MEASUREMENT_CHAR_UUID);
      characteristicRef.current = heartRateChar;

      // Set up heart rate notifications
      heartRateChar.addEventListener('characteristicvaluechanged', (event) => {
        const dataView = event.target.value;
        const heartRateData = parseHeartRateData(dataView);
        
        console.log('Heart rate data received:', heartRateData);
        setHeartRate(heartRateData.heartRate);
        setLastUpdated(heartRateData.timestamp);
      });

      await heartRateChar.startNotifications();
      console.log('Heart rate notifications started');

      // Try to get sensor location (optional)
      try {
        const sensorLocationChar = await heartRateService.getCharacteristic(BODY_SENSOR_LOCATION_CHAR_UUID);
        const locationData = await sensorLocationChar.readValue();
        const location = parseSensorLocation(locationData);
        setSensorLocation(location);
        console.log('Sensor location:', location);
      } catch (error) {
        console.log('Sensor location characteristic not available');
      }

      setConnected(true);
      console.log('Apple Watch heart rate monitor connected successfully');

    } catch (error) {
      console.error('Heart rate connection error:', error);
      setConnectionError(error.message);
      onDisconnected();
      throw error;
    } finally {
      setIsConnecting(false);
    }
  }, [onDisconnected, parseHeartRateData, parseSensorLocation]);

  const disconnect = useCallback(() => {
    if (device?.gatt?.connected) {
      device.gatt.disconnect();
    }
    onDisconnected();
  }, [device, onDisconnected]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  return {
    // Connection state
    connected,
    isConnecting,
    device,
    connectionError,
    
    // Heart rate data
    heartRate,
    sensorLocation,
    batteryLevel,
    lastUpdated,
    
    // Actions
    connect,
    disconnect
  };
}

export default useAppleWatchHeartRate;