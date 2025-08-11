import React, { createContext, useContext } from 'react';
import { useConcept2Bluetooth } from './useConcept2Rower';

const BluetoothContext = createContext(null);

export function BluetoothProvider({ children }) {
  const bluetooth = useConcept2Bluetooth();

  return (
    <BluetoothContext.Provider value={bluetooth}>
      {children}
    </BluetoothContext.Provider>
  );
}

export function useBluetooth() {
  const context = useContext(BluetoothContext);
  if (!context) {
    throw new Error('useBluetooth must be used within a BluetoothProvider');
  }
  return context;
}