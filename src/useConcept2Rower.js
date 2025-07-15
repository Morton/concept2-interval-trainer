import { useState, useEffect, useCallback, useRef } from "react";

// UUIDs for Concept2 BLE Service and Characteristics
const ROWING_SERVICE_UUID = "00001820-0000-1000-8000-00805f9b34fb";
const CONTROL_CHARACTERISTIC_UUID = "00002a80-0000-1000-8000-00805f9b34fb";
const STROKE_DATA_CHARACTERISTIC_UUID = "00002a81-0000-1000-8000-00805f9b34fb";

function parseStrokeData(dataView) {
  // Example parsing based on Concept2 Bluetooth API
  // See https://developer.concept2.com/bluetooth-smart-api for actual data structure
  // This is an example and may need adaptation based on the official document

  // According to the Concept2 docs, stroke data notification is a 14-byte packet:
  // Byte offsets:
  // 0-1: Stroke rate (uint16, e.g. strokes per minute * 10)
  // 2-3: Pace (uint16, e.g. 1/100 s per meter)
  // 4-5: Power (uint16, watts)
  // 6-7: Distance (uint16, total meters)
  // 8-9: Time (uint16, total seconds)
  // 10-11: Stroke time (uint16, ms)
  // 12-13: Heart rate (uint16, bpm)
  // Note: exact layout should be verified from Concept2 docs.

  if (dataView.byteLength < 14) {
    return null;
  }

  const strokeRate = dataView.getUint16(0, true) / 10; // strokes/min
  const paceCentiSecondsPerMeter = dataView.getUint16(2, true); // 1/100 s per meter
  // Convert to time per 500m as mm:ss
  const paceSecondsPerMeter = paceCentiSecondsPerMeter / 100;
  const paceSecondsPer500m = paceSecondsPerMeter * 500;

  const power = dataView.getUint16(4, true);
  const distance = dataView.getUint16(6, true);
  const timeSeconds = dataView.getUint16(8, true);
  const strokeTimeMs = dataView.getUint16(10, true);
  const heartRate = dataView.getUint16(12, true);

  // Format pace as mm:ss
  const minutes = Math.floor(paceSecondsPer500m / 60);
  const seconds = Math.floor(paceSecondsPer500m % 60);

  return {
    strokeRate,
    pace: `${minutes}:${seconds.toString().padStart(2, "0")}`,
    power,
    distance,
    timeSeconds,
    strokeTimeMs,
    heartRate,
  };
}

export function useConcept2Rower() {
  const [device, setDevice] = useState(null);
  const [connected, setConnected] = useState(false);
  const [rowData, setRowData] = useState(null);
  const strokeCharacteristicRef = useRef(null);
  const abortControllerRef = useRef(null);

  const connect = useCallback(async () => {
    if (!navigator.bluetooth) {
      alert("Web Bluetooth API is not available in this browser.");
      return;
    }

    try {
      abortControllerRef.current = new AbortController();

      const device = await navigator.bluetooth.requestDevice({
        filters: [{ services: [ROWING_SERVICE_UUID] }],
        optionalServices: [ROWING_SERVICE_UUID],
        signal: abortControllerRef.current.signal,
      });

      setDevice(device);

      device.addEventListener("gattserverdisconnected", () => {
        setConnected(false);
        setRowData(null);
        strokeCharacteristicRef.current = null;
      });

      const server = await device.gatt.connect();

      const rowingService = await server.getPrimaryService(ROWING_SERVICE_UUID);

      // Get stroke data characteristic
      const strokeCharacteristic = await rowingService.getCharacteristic(STROKE_DATA_CHARACTERISTIC_UUID);

      strokeCharacteristicRef.current = strokeCharacteristic;

      // Subscribe to notifications
      await strokeCharacteristic.startNotifications();

      strokeCharacteristic.addEventListener("characteristicvaluechanged", (event) => {
        const dataView = event.target.value;
        const parsedData = parseStrokeData(dataView);
        if (parsedData) {
          setRowData(parsedData);
        }
      });

      setConnected(true);
    } catch (error) {
      console.error("Error connecting to Concept2 rower:", error);
      setConnected(false);
      setRowData(null);
      strokeCharacteristicRef.current = null;
    }
  }, []);

  const disconnect = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }

    if (strokeCharacteristicRef.current) {
      strokeCharacteristicRef.current.stopNotifications().catch(() => {});
      strokeCharacteristicRef.current = null;
    }

    if (device && device.gatt.connected) {
      device.gatt.disconnect();
    }

    setConnected(false);
    setRowData(null);
    setDevice(null);
  }, [device]);

  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  return { connect, disconnect, connected, rowData };
}
