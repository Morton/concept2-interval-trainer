import { useState, useCallback, useRef } from "react";

// Base Concept2 PM5 UUID base
const BASE_UUID = "-43E5-11E4-916C-0800200C9A66";

// Compose full UUID from 16-bit portion + base UUID
const c2Uuid = (shortUuidHex) => `CE06${shortUuidHex}${BASE_UUID}`.toLocaleLowerCase();

// UUIDs
const FITNESS_MACHINE_SERVICE_UUID = "00001826-0000-1000-8000-00805f9b34fb";
const PM_CONTROL_SERVICE_UUID = c2Uuid("0020");
const DEVICE_INFO_SERVICE_UUID = c2Uuid("0010");
const HEART_RATE_SERVICE_UUID = c2Uuid("0040");

const PM_CONTROL_CHAR_RX_UUID = c2Uuid("0021");
const PM_CONTROL_CHAR_TX_UUID = c2Uuid("0022");

const PM_ROWING_SERVICE_UUID = c2Uuid("0030");
const CHARACTERISTICS_TO_MONITOR = {
  generalStatus: c2Uuid("0031"),
  additionalStatus1: c2Uuid("0032"),
  additionalStatus2: c2Uuid("0033"),
  strokeData: c2Uuid("0035"), // already implemented
  additionalStrokeData: c2Uuid("0036"),
  splitIntervalData: c2Uuid("0037"),
  additionalSplitIntervalData: c2Uuid("0038"),
  endOfWorkoutSummary: c2Uuid("0039"),
};

const FRAME_START_FLAG_STANDARD = 0xf1;
const FRAME_STOP_FLAG = 0xf2;
const BYTE_STUFFING_FLAG = 0xf3;

function stuffData(data) {
  const stuffed = [];
  for (const b of data) {
    if (b === FRAME_START_FLAG_STANDARD) stuffed.push(BYTE_STUFFING_FLAG, 0x01);
    else if (b === FRAME_STOP_FLAG) stuffed.push(BYTE_STUFFING_FLAG, 0x02);
    else if (b === BYTE_STUFFING_FLAG) stuffed.push(BYTE_STUFFING_FLAG, 0x03);
    else stuffed.push(b);
  }
  return new Uint8Array(stuffed);
}

function unstuffData(data) {
  const unstuffed = [];
  for (let i = 0; i < data.length; i++) {
    if (data[i] === BYTE_STUFFING_FLAG) {
      i++;
      const val = data[i];
      if (val === 0x00) unstuffed.push(0xf0);
      else if (val === 0x01) unstuffed.push(0xf1);
      else if (val === 0x02) unstuffed.push(0xf2);
      else if (val === 0x03) unstuffed.push(0xf3);
    } else {
      unstuffed.push(data[i]);
    }
  }
  return new Uint8Array(unstuffed);
}

function computeChecksum(bytes) {
  let cs = 0;
  for (const b of bytes) cs ^= b;
  return cs;
}

function createCsafeFrame(commandBytes) {
  const frameContent = new Uint8Array(commandBytes.length + 1);
  frameContent.set(commandBytes, 0);
  frameContent[commandBytes.length] = computeChecksum(commandBytes);

  const stuffedFrameContent = stuffData(frameContent);

  const frame = new Uint8Array(stuffedFrameContent.length + 2);
  frame[0] = FRAME_START_FLAG_STANDARD;
  frame.set(stuffedFrameContent, 1);
  frame[frame.length - 1] = FRAME_STOP_FLAG;

  return frame;
}

// Parsing helpers for multi-byte numbers
const parseUInt16LE = (data, offset) => data[offset] + (data[offset + 1] << 8);
const parseUInt24LE = (data, offset) => data[offset] + (data[offset + 1] << 8) + (data[offset + 2] << 16);

function parseGeneralStatus(data) {
  // Remove strict length check - parse what we can
  // if (data.length < 19) return null;
  
  // Safely parse with bounds checking
  const result = {};
  
  if (data.length >= 3) result.elapsedTimeSec = parseUInt24LE(data, 0) / 100;
  if (data.length >= 6) result.distanceM = parseUInt24LE(data, 3) / 10;
  if (data.length >= 7) result.workoutType = data[6];
  if (data.length >= 8) result.intervalType = data[7];
  if (data.length >= 9) result.workoutState = data[8];
  if (data.length >= 10) result.rowingState = data[9];
  if (data.length >= 11) result.strokeState = data[10];
  if (data.length >= 14) result.totalWorkDistance = parseUInt24LE(data, 11) / 10;
  
  return Object.keys(result).length > 0 ? result : null;
}

function parseAdditionalStatus1(data) {
  // Remove strict length check - parse what we can
  console.log("Parsing additional status 1 data, length:", data.length);
  
  const result = {};
  
  if (data.length >= 3) result.elapsedTimeSec = parseUInt24LE(data, 0) / 100;
  if (data.length >= 5) result.speedMS = parseUInt16LE(data, 3) / 1000;
  if (data.length >= 6) result.strokeRateSPM = data[5];
  if (data.length >= 7) result.heartRateBPM = data[6] === 255 ? null : data[6];
  if (data.length >= 9) result.currentPaceSecPer500m = parseUInt16LE(data, 7) / 100;
  if (data.length >= 11) result.averagePaceSecPer500m = parseUInt16LE(data, 9) / 100;
  if (data.length >= 13) result.restDistanceM = parseUInt16LE(data, 11) / 10;
  if (data.length >= 16) result.restTimeSec = parseUInt24LE(data, 13) / 100;
  if (data.length >= 18) result.averagePowerWatt = parseUInt16LE(data, 16);
  if (data.length >= 19) result.ergMachineType = data[18];
  
  return Object.keys(result).length > 0 ? result : null;
}

function parseAdditionalStatus2(data) {
  // Remove strict length check - parse what we can
  // if (data.length < 18) return null;
  
  const result = {};
  
  if (data.length >= 3) result.elapsedTimeSec = parseUInt24LE(data, 0) / 100;
  if (data.length >= 4) result.intervalCount = data[3];
  if (data.length >= 6) result.totalCalories = parseUInt16LE(data, 4);
  if (data.length >= 8) result.splitAvgPaceSecPer500m = parseUInt16LE(data, 6) / 100;
  if (data.length >= 10) result.splitAvgPowerWatt = parseUInt16LE(data, 8);
  if (data.length >= 12) result.splitAvgCaloriesPerHr = parseUInt16LE(data, 10);
  if (data.length >= 15) result.lastSplitTimeSec = parseUInt24LE(data, 12) / 10;
  if (data.length >= 18) result.lastSplitDistanceM = parseUInt24LE(data, 15);
  
  return Object.keys(result).length > 0 ? result : null;
}

function parseStrokeData(data) {
  // Remove strict length check - parse what we can
  // if (data.length < 18) return null;

  const result = {};
  
  if (data.length >= 3) result.elapsedTimeSec = parseUInt24LE(data, 0) / 100;
  if (data.length >= 6) result.distanceM = parseUInt24LE(data, 3) / 10;
  if (data.length >= 7) result.driveLengthM = data[6] / 100;
  if (data.length >= 8) result.driveTimeSec = data[7] / 100;
  if (data.length >= 10) result.strokeRecoveryTimeSec = parseUInt16LE(data, 8) / 100;
  if (data.length >= 12) result.strokeDistanceM = parseUInt16LE(data, 10) / 100;
  if (data.length >= 14) result.peakDriveForceLbs = parseUInt16LE(data, 12) / 10;
  if (data.length >= 16) result.avgDriveForceLbs = parseUInt16LE(data, 14) / 10;
  if (data.length >= 18) result.strokeCount = parseUInt16LE(data, 16);
  
  return Object.keys(result).length > 0 ? result : null;
}

function parseAdditionalStrokeData(data) {
  // if (data.length < 17) return null;

  return {
    elapsedTimeSec: parseUInt24LE(data, 0) / 100,
    strokePowerWatt: parseUInt16LE(data, 3),
    strokeCaloriesPerHr: parseUInt16LE(data, 5),
    strokeCount: parseUInt16LE(data, 7),
    projectedWorkTimeSec: parseUInt24LE(data, 9),
    projectedWorkDistanceM: parseUInt24LE(data, 12),
    workPerStrokeJoules: parseUInt16LE(data, 15) / 10,
  };
}

function parseSplitIntervalData(data) {
  // Remove strict length check - parse what we can
  // if (data.length < 18) return null;

  const result = {};
  
  if (data.length >= 3) result.elapsedTimeSec = parseUInt24LE(data, 0) / 100;
  if (data.length >= 6) result.distanceM = parseUInt24LE(data, 3) / 10;
  if (data.length >= 9) result.splitIntervalTimeSec = parseUInt24LE(data, 6) / 10;
  if (data.length >= 12) result.splitIntervalDistanceM = parseUInt24LE(data, 9);
  if (data.length >= 14) result.intervalRestTimeSec = parseUInt16LE(data, 12);
  if (data.length >= 16) result.intervalRestDistanceM = parseUInt16LE(data, 14);
  if (data.length >= 17) result.splitIntervalType = data[16];
  if (data.length >= 18) result.splitIntervalNumber = data[17];
  
  return Object.keys(result).length > 0 ? result : null;
}

function parseAdditionalSplitIntervalData(data) {
  // Remove strict length check - parse what we can
  // if (data.length < 18) return null;

  const result = {};
  
  if (data.length >= 3) result.elapsedTimeSec = parseUInt24LE(data, 0) / 100;
  if (data.length >= 4) result.splitAvgStrokeRateSPM = data[3];
  if (data.length >= 5) result.splitIntervalWorkHeartRate = data[4];
  if (data.length >= 6) result.splitIntervalRestHeartRate = data[5];
  if (data.length >= 8) result.splitAvgPaceSecPer500m = parseUInt16LE(data, 6) / 10;
  if (data.length >= 10) result.splitTotalCalories = parseUInt16LE(data, 8);
  if (data.length >= 12) result.splitAvgCaloriesPerHr = parseUInt16LE(data, 10);
  if (data.length >= 14) result.splitIntervalSpeedMS = parseUInt16LE(data, 12) / 1000;
  if (data.length >= 16) result.splitIntervalPowerWatt = parseUInt16LE(data, 14);
  if (data.length >= 17) result.splitAvgDragFactor = data[16];
  if (data.length >= 18) result.splitIntervalNumber = data[17];
  
  return Object.keys(result).length > 0 ? result : null;
}

function parseEndOfWorkoutSummary(data) {
  // Remove strict length check - parse what we can
  // if (data.length < 18) return null;

  const result = {};

  if (data.length >= 1) result.logEntryDateLo = data[0];
  if (data.length >= 2) result.logEntryDateHi = data[1];
  if (data.length >= 3) result.logEntryTimeLo = data[2];
  if (data.length >= 4) result.logEntryTimeHi = data[3];
  if (data.length >= 7) result.elapsedTimeSec = parseUInt24LE(data, 4) / 100;
  if (data.length >= 10) result.distanceM = parseUInt24LE(data, 7) / 10;
  if (data.length >= 11) result.averageStrokeRateSPM = data[10];
  if (data.length >= 12) result.endingHeartRateBPM = data[11];
  if (data.length >= 13) result.averageHeartRateBPM = data[12];
  if (data.length >= 14) result.minHeartRateBPM = data[13];
  if (data.length >= 15) result.maxHeartRateBPM = data[14];
  if (data.length >= 16) result.averageDragFactor = data[15];
  if (data.length >= 17) result.workoutType = data[16];
  if (data.length >= 18) result.recoveryHeartRateBPM = data[17]; // note: see spec about zero meaning invalid
  
  return Object.keys(result).length > 0 ? result : null;
}

export function useConcept2Bluetooth() {
  const [device, setDevice] = useState(null);
  const [connected, setConnected] = useState(false);
  // Store parsed data in a single state object for convenience
  const [rowData, setRowData] = useState({});

  const controlCharRxRef = useRef(null);
  const controlCharTxRef = useRef(null);
  const characteristicRefs = useRef({}); // hold all subscribed characteristics to allow cleanup

  const onDisconnected = useCallback(() => {
    console.log("Disconnected from Concept2 PM5", new Error().stack);
    setConnected(false);
    setDevice(null);
    setRowData({});
    controlCharRxRef.current = null;
    controlCharTxRef.current = null;

    for (const subChar of Object.values(characteristicRefs.current)) {
      try {
        subChar.removeEventListener("characteristicvaluechanged", subChar._listener);
        subChar.stopNotifications?.();
      } catch {}
    }
    characteristicRefs.current = {};
  }, []);

  const attachNotificationHandler = (characteristic, parser, key) => {
    const listener = (event) => {
      const u8 = new Uint8Array(event.target.value.buffer);
      const parsed = parser(u8);
      if (parsed) {
        if (parsed) {
          setRowData((old) => ({ ...old, [key]: parsed }));
        } else {
          console.warn(`Parser returned null for ${key}`, u8);
        }
      }
    };
    characteristicRefs.current[key] = characteristic;
    characteristic._listener = listener;
    characteristic.addEventListener("characteristicvaluechanged", listener);
    characteristic.startNotifications();
  };

  const connect = useCallback(async () => {
    if (!navigator.bluetooth) {
      alert("Web Bluetooth API not available");
      return;
    }
    try {
      const device = await navigator.bluetooth.requestDevice({
        filters: [{ services: [FITNESS_MACHINE_SERVICE_UUID] }],
        optionalServices: [
          PM_CONTROL_SERVICE_UUID,
          PM_ROWING_SERVICE_UUID,
          DEVICE_INFO_SERVICE_UUID,
          HEART_RATE_SERVICE_UUID,
          ...Object.values(CHARACTERISTICS_TO_MONITOR),
        ],
      });

      device.addEventListener("gattserverdisconnected", onDisconnected);

      const server = await device.gatt.connect();
      
      if (!server) {
        throw new Error("Failed to connect to GATT server");
      }

      console.log("Waiting for services to stabilize...");
      await new Promise((res) => setTimeout(res, 1000));

      // Control service and characteristics
      const controlService = await server.getPrimaryService(PM_CONTROL_SERVICE_UUID);
      const controlCharRx = await controlService.getCharacteristic(PM_CONTROL_CHAR_RX_UUID);
      const controlCharTx = await controlService.getCharacteristic(PM_CONTROL_CHAR_TX_UUID);
      await controlCharTx.startNotifications();
      controlCharTx.addEventListener("characteristicvaluechanged", (event) => {
        const rawBytes = new Uint8Array(event.target.value.buffer);
        if (rawBytes[0] !== FRAME_START_FLAG_STANDARD || rawBytes[rawBytes.length - 1] !== FRAME_STOP_FLAG) {
          console.warn("Invalid frame (missing start/stop)");
          return;
        }

        const stuffedContent = rawBytes.slice(1, rawBytes.length - 1);
        const frameContent = unstuffData(stuffedContent);
        if (frameContent.length < 2) {
          console.warn("Frame too short");
          return;
        }
        const checksum = frameContent[frameContent.length - 1];
        const payload = frameContent.slice(0, frameContent.length - 1);
        if (computeChecksum(payload) !== checksum) {
          console.warn("Checksum mismatch");
          return;
        }
        console.log("CSAFE Response:", payload); // TODO: parse if needed
      });

      controlCharRxRef.current = controlCharRx;
      controlCharTxRef.current = controlCharTx;

      // Rowing service and data characteristics
      const rowingService = await server.getPrimaryService(PM_ROWING_SERVICE_UUID);

      // Subscribe to notifications for each characteristic and parse + store
      for (const [key, uuid] of Object.entries(CHARACTERISTICS_TO_MONITOR)) {
        try {
          const char = await rowingService.getCharacteristic(uuid);
          attachNotificationHandler(char, getParserForKey(key), key);
        } catch (e) {
          // Some characteristics may not be available, that's okay
          console.warn(`Characteristic ${key} not available:`, e.message);
        }
      }

      setDevice(device);
      setConnected(true);
      console.log("Connected to Concept2 PM5:", device.name);
    } catch (error) {
      console.error("Connect error:", error);
      onDisconnected();
    }
  }, [onDisconnected]);

  const getParserForKey = (key) => {
    console.log("Getting parser for key:", key);
    switch (key) {
      case "generalStatus":
        return parseGeneralStatus;
      case "additionalStatus1":
        return parseAdditionalStatus1;
      case "additionalStatus2":
        return parseAdditionalStatus2;
      case "strokeData":
        return parseStrokeData;
      case "additionalStrokeData":
        return parseAdditionalStrokeData;
      case "splitIntervalData":
        return parseSplitIntervalData;
      case "additionalSplitIntervalData":
        return parseAdditionalSplitIntervalData;
      case "endOfWorkoutSummary":
        return parseEndOfWorkoutSummary;
      default:
        return () => null;
    }
  };

  const sendCsafeCommand = useCallback(async (commandBytes) => {
    if (!controlCharRxRef.current) throw new Error("Not connected to control Rx characteristic");
    const frame = createCsafeFrame(commandBytes);
    await controlCharRxRef.current.writeValue(frame);
  }, []);

  const disconnect = useCallback(() => {
    if (device?.gatt.connected) device.gatt.disconnect();
    onDisconnected();
  }, [device, onDisconnected]);

  // useEffect(() => {
  //   return () => {
  //     if (device?.gatt.connected) device.gatt.disconnect();
  //     onDisconnected();
  //   };
  // }, [device, onDisconnected]);

  return {
    connected,
    connect,
    disconnect,
    rowData,
    sendCsafeCommand,
  };
}
