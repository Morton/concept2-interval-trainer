import { useState, useEffect, useCallback, useRef } from 'react';

// Base Concept2 PM5 UUID base
const BASE_UUID = '-43E5-11E4-916C-0800200C9A66';

// Compose full UUID from 16-bit portion + base UUID
const c2Uuid = (shortUuidHex) => `CE06${shortUuidHex}${BASE_UUID}`.toLocaleLowerCase();

const FITNESS_MACHINE_SERVICE_UUID = '00001826-0000-1000-8000-00805f9b34fb'; // Standard Fitness Machine
const PM_CONTROL_SERVICE_UUID = c2Uuid('0020'); // PM Control Service
const DEVICE_INFO_SERVICE_UUID = c2Uuid('0010'); // Device Info Service
const HEART_RATE_SERVICE_UUID = c2Uuid('0040'); // Heart Rate Service

// Characteristics within PM Control Service (from Concept2 spec)
const PM_CONTROL_CHAR_RX_UUID = c2Uuid('0021'); // Write commands (CSAFE)
const PM_CONTROL_CHAR_TX_UUID = c2Uuid('0022'); // Notify responses (CSAFE)

// Characteristic for rowing stroke data, under Rowing service if known
const PM_ROWING_SERVICE_UUID = c2Uuid('0030'); // Rowing Service (from original spec)
const PM_ROWING_STROKE_DATA_UUID = c2Uuid('0035'); // Stroke Data Notification

// Frame control codes constants from spec
const FRAME_START_FLAG_STANDARD = 0xF1;
const FRAME_STOP_FLAG = 0xF2;
const BYTE_STUFFING_FLAG = 0xF3;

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
      if (val === 0x00) unstuffed.push(0xF0);
      else if (val === 0x01) unstuffed.push(0xF1);
      else if (val === 0x02) unstuffed.push(0xF2);
      else if (val === 0x03) unstuffed.push(0xF3);
      else {
        // Invalid stuffing value - ignore or handle error
      }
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

function parseStrokeData(data) {
  if (data.byteLength < 18) return null;

  const elapsedTime = data[0] + (data[1] << 8) + (data[2] << 16);
  const elapsedTimeSec = elapsedTime / 100;
  const distanceRaw = data[3] + (data[4] << 8) + (data[5] << 16);
  const distanceM = distanceRaw / 10;

  return {
    elapsedTimeSec,
    distanceM,
    driveLengthM: data[6] / 100,
    driveTime: data[7] / 100,
    strokeRecoveryTime: (data[8] + (data[9] << 8)) / 100,
    strokeDistance: (data[10] + (data[11] << 8)) / 100,
    peakDriveForce: (data[12] + (data[13] << 8)) / 10,
    avgDriveForce: (data[14] + (data[15] << 8)) / 10,
    strokeCount: data[16] + (data[17] << 8),
  };
}

export function useConcept2Bluetooth() {
  const [device, setDevice] = useState(null);
  const [server, setServer] = useState(null);
  const [connected, setConnected] = useState(false);
  const [strokeData, setStrokeData] = useState(null);
  const controlCharRxRef = useRef(null);
  const controlCharTxRef = useRef(null);
  const strokeCharRef = useRef(null);

  const onDisconnected = useCallback(() => {
    console.log('Disconnected from Concept2 PM5');
    setConnected(false);
    setDevice(null);
    setServer(null);
    setStrokeData(null);
    controlCharRxRef.current = null;
    controlCharTxRef.current = null;
    strokeCharRef.current = null;
  }, []);

  const connect = useCallback(async () => {
    if (!navigator.bluetooth) {
      alert('Web Bluetooth API is not available in this browser.');
      return;
    }
    try {
      const device = await navigator.bluetooth.requestDevice({
        filters: [{
          services: [
            // PM_CONTROL_SERVICE_UUID, PM_ROWING_SERVICE_UUID,
            FITNESS_MACHINE_SERVICE_UUID]
        }],
        optionalServices: [
          PM_CONTROL_SERVICE_UUID,
          PM_ROWING_SERVICE_UUID,
          FITNESS_MACHINE_SERVICE_UUID,
          DEVICE_INFO_SERVICE_UUID,
          HEART_RATE_SERVICE_UUID,
        ],
      });

      device.addEventListener('gattserverdisconnected', onDisconnected);

      const server = await device.gatt.connect();

      // sleep for 1 second to allow services to stabilize
      console.log('Connected, waiting 1 second for services...');
      await new Promise(resolve => setTimeout(resolve, 1000));
      console.log('Discovering services...');

      // Control service and characteristics
      const controlService = await server.getPrimaryService(PM_CONTROL_SERVICE_UUID);
      const controlCharRx = await controlService.getCharacteristic(PM_CONTROL_CHAR_RX_UUID);
      const controlCharTx = await controlService.getCharacteristic(PM_CONTROL_CHAR_TX_UUID);
      await controlCharTx.startNotifications();
      controlCharTx.addEventListener('characteristicvaluechanged', (event) => {
        const rawBytes = new Uint8Array(event.target.value.buffer);
        if (rawBytes[0] !== FRAME_START_FLAG_STANDARD || rawBytes[rawBytes.length - 1] !== FRAME_STOP_FLAG) {
          console.warn('Invalid frame (missing start/stop)');
          return;
        }
        const stuffedContent = rawBytes.slice(1, rawBytes.length - 1);
        const frameContent = unstuffData(stuffedContent);
        if (frameContent.length < 2) {
          console.warn('Frame too short');
          return;
        }
        const checksum = frameContent[frameContent.length - 1];
        const payload = frameContent.slice(0, frameContent.length - 1);
        if (computeChecksum(payload) !== checksum) {
          console.warn('Checksum mismatch');
          return;
        }
        // CSAFE response available in payload
        // TODO: Add parsing as needed!
        console.log('CSAFE Response:', payload);
      });

      // Rowing service and stroke data characteristic
      const rowingService = await server.getPrimaryService(PM_ROWING_SERVICE_UUID);
      const strokeChar = await rowingService.getCharacteristic(PM_ROWING_STROKE_DATA_UUID);
      await strokeChar.startNotifications();
      strokeChar.addEventListener('characteristicvaluechanged', (event) => {
        const u8 = new Uint8Array(event.target.value.buffer);
        const parsed = parseStrokeData(u8);
        if (parsed) setStrokeData(parsed);
      });

      setDevice(device);
      setServer(server);
      setConnected(true);
      console.log('Connected to Concept2 PM5:', device.name);
      controlCharRxRef.current = controlCharRx;
      controlCharTxRef.current = controlCharTx;
      strokeCharRef.current = strokeChar;
    } catch (error) {
      console.error('Connect error:', error);
      onDisconnected();
    }
  }, [onDisconnected]);

  const sendCsafeCommand = useCallback(async (commandBytes) => {
    if (!controlCharRxRef.current) throw new Error('Not connected to control Rx characteristic');
    const frame = createCsafeFrame(commandBytes);
    await controlCharRxRef.current.writeValue(frame);
  }, []);

  const disconnect = useCallback(() => {
    if (device?.gatt.connected) device.gatt.disconnect();
    onDisconnected();
  }, [device, onDisconnected]);

  return {
    connected,
    connect,
    disconnect,
    strokeData,
    sendCsafeCommand,
  };
}
