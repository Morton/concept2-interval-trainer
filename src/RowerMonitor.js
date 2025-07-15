import React from 'react';
import { useConcept2Rower } from './useConcept2Rower';

export default function RowerMonitor() {
  const { connect, disconnect, connected, rowData } = useConcept2Rower();

  return (
    <div>
      {connected ? (
        <button onClick={() => disconnect()}>Disconnect</button>
      ) : (
        <button onClick={() => connect()}>Connect to Concept2 Rower</button>
      )}

      {connected && rowData && (
        <div>
          <p>Stroke Rate: {rowData.strokeRate} spm</p>
          <p>Pace: {rowData.pace} per 500m</p>
          <p>Power: {rowData.power} W</p>
          <p>Distance: {rowData.distance} meters</p>
          <p>Time: {rowData.timeSeconds} seconds</p>
          <p>Stroke Time: {rowData.strokeTimeMs} ms</p>
          <p>Heart Rate: {rowData.heartRate} bpm</p>
        </div>
      )}
    </div>
  );
}
