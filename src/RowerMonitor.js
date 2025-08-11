import React from "react";
import { useConcept2Bluetooth } from "./useConcept2Rower";

function DisplayWattageAndStrokeRate({ rowData }) {
  if (!rowData || !rowData.additionalStatus1 || !rowData.additionalStrokeData) {
    return <p>Waiting for data...</p>;
  }

  const watts = rowData.additionalStrokeData.strokePowerWatt || 0;
  const strokesPerMinute = rowData.additionalStatus1.strokeRateSPM || 0;
  const strokesPerSecond = (strokesPerMinute / 60).toFixed(2);

  return (
    <div>
      <p>Wattage: {watts} W</p>
      <p>Stroke Rate: {strokesPerSecond} strokes/s ({strokesPerMinute} strokes/min)</p>
    </div>
  );
}

export default function Concept2Monitor() {
  const { connected, connect, disconnect, rowData, sendCsafeCommand } = useConcept2Bluetooth();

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
      <p>
        <code>{JSON.stringify(connected)}</code>
      </p>
      {connected ? (
        <>
          <button onClick={disconnect}>Disconnect</button>
          <h2>Row Data:</h2>
          <DisplayWattageAndStrokeRate rowData={rowData} />
          {rowData ? <pre>{JSON.stringify(rowData, null, 2)}</pre> : <p>Waiting for stroke data...</p>}
        </>
      ) : (
        <button onClick={connect}>Connect</button>
      )}
    </div>
  );
}
