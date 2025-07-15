import React from 'react';
import { useConcept2Bluetooth } from './useConcept2Rower';

export default function Concept2Monitor() {
  const {
    connected,
    connect,
    disconnect,
    strokeData,
    sendCsafeCommand,
  } = useConcept2Bluetooth();

  // Example usage: send a CSAFE Get Workout Type command wrapped
  /*
  useEffect(() => {
    if (connected) {
      // Example: CSAFE command wrapper 0x1A + command 0x89 = Get Workout Type
      const wrapper = 0x1A;
      const cmdGetWorkoutType = 0x89;
      // Format: [wrapper, length, cmd, data...]
      const cmdPayload = new Uint8Array([wrapper, 0x01, cmdGetWorkoutType]);
      sendCsafeCommand(cmdPayload).catch(console.error);
    }
  }, [connected, sendCsafeCommand]);
  */

  return (
    <div>
      <h1>Concept2 PM5 MonitorXX</h1>
      <p><code>{JSON.stringify(connected)}</code></p>
      {connected ? (
        <>
          <button onClick={disconnect}>Disconnect</button>
          <h2>Stroke Data:</h2>
          {strokeData ? (
            <pre>{JSON.stringify(strokeData, null, 2)}</pre>
          ) : (
            <p>Waiting for stroke data...</p>
          )}
        </>
      ) : (
        <button onClick={connect}>Connect</button>
      )}
    </div>
  );
}
