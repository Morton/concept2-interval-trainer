import React from "react";
import { useConcept2Bluetooth } from "./useConcept2Rower";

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

  const data = {
    generalStatus: {
      elapsedTimeSec: 133.51,
      distanceM: 282.9,
      workoutType: 1,
      intervalType: 1,
      workoutState: 1,
      rowingState: 0,
      strokeState: 0,
      totalWorkDistance: 0,
    },
    additionalStatus2: {
      elapsedTimeSec: 133.51,
      intervalCount: 0,
      totalCalories: 27,
      splitAvgPaceSecPer500m: 0.14,
      splitAvgPowerWatt: 23597,
      splitAvgCaloriesPerHr: 27,
      lastSplitTimeSec: 1.4,
      lastSplitDistanceM: 1769472,
    },
    strokeData: {
      elapsedTimeSec: 127.64,
      distanceM: 269.3,
      driveLengthM: 0.88,
      driveTimeSec: 0.73,
      strokeRecoveryTimeSec: 0.95,
      strokeDistanceM: 5.35,
      peakDriveForceLbs: 43.9,
      avgDriveForceLbs: 26.9,
      strokeCount: 1317,
    },
  };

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
          {rowData ? <pre>{JSON.stringify(rowData, null, 2)}</pre> : <p>Waiting for stroke data...</p>}
        </>
      ) : (
        <button onClick={connect}>Connect</button>
      )}
    </div>
  );
}
