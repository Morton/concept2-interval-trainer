const noble = require('@abandonware/noble');

const BASE_UUID = '43e511e4916c0800200c9a66';
const c2Uuid = (shortUuid) => `ce06${shortUuid.toLowerCase()}${BASE_UUID}`;

// Known Concept2 UUIDs
const FITNESS_MACHINE_SERVICE_UUID = '1826';
const PM_CONTROL_SERVICE_UUID = c2Uuid('0020');
const PM_CONTROL_CHAR_RX_UUID = c2Uuid('0021');
const PM_CONTROL_CHAR_TX_UUID = c2Uuid('0022');
const PM_ROWING_SERVICE_UUID = c2Uuid('0030');
const PM_ROWING_STROKE_DATA_UUID = c2Uuid('0035');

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
  return Buffer.from(stuffed);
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
      else console.warn('Unknown stuffing byte:', val);
    } else {
      unstuffed.push(data[i]);
    }
  }
  return Buffer.from(unstuffed);
}

function computeChecksum(buf) {
  let cs = 0;
  for (const b of buf) cs ^= b;
  return cs;
}

function createCsafeFrame(commandBytes) {
  const checksum = computeChecksum(commandBytes);
  const frameContent = Buffer.concat([commandBytes, Buffer.from([checksum])]);

  const stuffed = stuffData(frameContent);
  return Buffer.concat([
    Buffer.from([FRAME_START_FLAG_STANDARD]),
    stuffed,
    Buffer.from([FRAME_STOP_FLAG]),
  ]);
}

function parseStrokeData(data) {
  if (data.length < 18) return null;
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

(async () => {
  noble.on('stateChange', async (state) => {
    if (state === 'poweredOn') {
      console.log('Starting scan...');
      await noble.startScanningAsync([FITNESS_MACHINE_SERVICE_UUID], false);
    } else {
      console.log('Bluetooth adapter state:', state);
      noble.stopScanning();
    }
  });

  noble.on('discover', async (peripheral) => {
    const localName = peripheral.advertisement.localName || '';
    console.log(`Discovered: ${localName} [${peripheral.id}]`);

    if (!localName.startsWith('PM5')) {
      console.log('Skipping device (not PM5)');
      return;
    }

    console.log('Stopping scan');
    noble.stopScanning();

    try {
      console.log('Connecting to device...');
      await peripheral.connectAsync();

      console.log('Connected, waiting 1 second for services...');
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Discover services
      console.log('Discovering services...');
      const services = await peripheral.discoverServicesAsync(
      //   [
      //   PM_CONTROL_SERVICE_UUID,
      //   PM_ROWING_SERVICE_UUID,
      // ]
      );
      console.log('Discovered services: ', services.map(s => s.uuid));

      const controlService = services.find(s => s.uuid === PM_CONTROL_SERVICE_UUID);
      const rowingService = services.find(s => s.uuid === PM_ROWING_SERVICE_UUID);

      if (!controlService || !rowingService) {
        throw new Error('Required services not found!');
      }

      // Discover characteristics for control service
      const controlChars = await controlService.discoverCharacteristicsAsync([
        PM_CONTROL_CHAR_RX_UUID,
        PM_CONTROL_CHAR_TX_UUID,
      ]);
      const charRx = controlChars.find(c => c.uuid === PM_CONTROL_CHAR_RX_UUID);
      const charTx = controlChars.find(c => c.uuid === PM_CONTROL_CHAR_TX_UUID);

      if (!charRx || !charTx) throw new Error('Control characteristics missing');

      await charTx.subscribeAsync();
      charTx.on('data', (data) => {
        if (data[0] !== FRAME_START_FLAG_STANDARD || data[data.length - 1] !== FRAME_STOP_FLAG) {
          console.warn('Invalid start/stop in response');
          return;
        }
        const stuffed = data.slice(1, data.length - 1);
        const frameContent = unstuffData(stuffed);
        if (frameContent.length < 2) {
          console.warn('Response frame too short');
          return;
        }
        const cs = frameContent[frameContent.length -1];
        const payload = frameContent.slice(0, frameContent.length -1);
        if (computeChecksum(payload) !== cs) {
          console.warn('Bad checksum');
          return;
        }
        console.log('CSAFE response:', payload);
      });

      // Discover stroke data characteristic on rowing service
      const rowingChars = await rowingService.discoverCharacteristicsAsync([PM_ROWING_STROKE_DATA_UUID]);
      const strokeChar = rowingChars.find(c => c.uuid === PM_ROWING_STROKE_DATA_UUID);
      if (!strokeChar) throw new Error('Stroke data characteristic missing');

      await strokeChar.subscribeAsync();
      strokeChar.on('data', (data) => {
        const parsed = parseStrokeData(data);
        if (parsed) {
          console.log('Stroke Data:', parsed);
        }
      });

      // Example: Send Get Firmware Version command wrapped in wrapper 0x1a.
      const cmdWrapper = 0x1a;
      const cmdGetFwVersion = 0x80;
      const commandPayload = Buffer.from([cmdWrapper, 0x01, cmdGetFwVersion]);
      const frame = createCsafeFrame(commandPayload);

      await charRx.writeAsync(frame);

      console.log('Sent Get Firmware Version command');

      peripheral.on('disconnect', () => {
        console.log('Device disconnected');
        process.exit(0);
      });

    } catch (err) {
      console.error('Error:', err);
      process.exit(1);
    }
  });
})();
