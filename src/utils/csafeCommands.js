// CSAFE Command definitions for PM5 control
export const CSAFE_COMMANDS = {
  // Standard CSAFE commands
  GET_STATUS: 0x80,
  GET_VERSION: 0x91,
  GET_IDDATETIME: 0x92,
  GET_ERRORCODE: 0xC9,
  GET_WORKTIME: 0xA0,
  GET_WORKDISTANCE: 0xA3,
  GET_WORKOUT_TYPE: 0x89,
  GET_DRAG_FACTOR: 0xC1,
  
  // PM5 specific commands
  SET_PROGRAM: 0x24,
  SET_TIME: 0x11,
  SET_DISTANCE: 0x13,
  SET_SPLIT: 0x14,
  SET_WORKOUT: 0x21,
  SET_HORIZONTAL: 0x15,
  SET_VERTICAL: 0x16,
  SET_CALORIE: 0x1E,
  SET_POWER: 0x34,
  
  // Control commands
  GO_INUSE: 0x85,
  GO_IDLE: 0x82,
  GO_HAVEID: 0x83,
  GO_FINISHED: 0x86,
  GO_READY: 0x84,
  RESET: 0x81,
  
  // Wrapper
  PM5_WRAPPER: 0x1A,
  PM5_LONG_WRAPPER: 0x1D
};

export class CSAFECommandBuilder {
  constructor() {
    this.commands = [];
  }

  addCommand(command, data = []) {
    this.commands.push({ command, data });
    return this;
  }

  // Workout setup commands
  setWorkoutTime(seconds) {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return this.addCommand(CSAFE_COMMANDS.SET_TIME, [hours, mins, secs]);
  }

  setWorkoutDistance(meters) {
    const km = Math.floor(meters / 1000);
    const m = meters % 1000;
    const highByte = Math.floor(m / 256);
    const lowByte = m % 256;
    return this.addCommand(CSAFE_COMMANDS.SET_DISTANCE, [km, highByte, lowByte]);
  }

  setSplitDistance(meters) {
    const km = Math.floor(meters / 1000);
    const m = meters % 1000;
    const highByte = Math.floor(m / 256);
    const lowByte = m % 256;
    return this.addCommand(CSAFE_COMMANDS.SET_SPLIT, [km, highByte, lowByte]);
  }

  setTargetPower(watts) {
    const highByte = Math.floor(watts / 256);
    const lowByte = watts % 256;
    return this.addCommand(CSAFE_COMMANDS.SET_POWER, [highByte, lowByte, 0x58]);
  }

  // Interval workout setup
  setIntervalWorkout(workTime, restTime, intervals) {
    const payload = [];
    
    // Set workout type to interval
    payload.push(0x00); // Interval workout type
    payload.push(intervals); // Number of intervals
    
    // Work time
    const workHours = Math.floor(workTime / 3600);
    const workMins = Math.floor((workTime % 3600) / 60);
    const workSecs = workTime % 60;
    payload.push(workHours, workMins, workSecs);
    
    // Rest time
    const restHours = Math.floor(restTime / 3600);
    const restMins = Math.floor((restTime % 3600) / 60);
    const restSecs = restTime % 60;
    payload.push(restHours, restMins, restSecs);
    
    return this.addCommand(CSAFE_COMMANDS.SET_WORKOUT, payload);
  }

  // Control commands
  startWorkout() {
    return this.addCommand(CSAFE_COMMANDS.GO_INUSE);
  }

  stopWorkout() {
    return this.addCommand(CSAFE_COMMANDS.GO_IDLE);
  }

  resetPM5() {
    return this.addCommand(CSAFE_COMMANDS.RESET);
  }

  // Status queries
  getStatus() {
    return this.addCommand(CSAFE_COMMANDS.GET_STATUS);
  }

  getWorkTime() {
    return this.addCommand(CSAFE_COMMANDS.GET_WORKTIME);
  }

  getWorkDistance() {
    return this.addCommand(CSAFE_COMMANDS.GET_WORKDISTANCE);
  }

  getDragFactor() {
    return this.addCommand(CSAFE_COMMANDS.GET_DRAG_FACTOR);
  }

  // Build the final command payload
  build() {
    const payload = [];
    
    // Add wrapper
    payload.push(CSAFE_COMMANDS.PM5_WRAPPER);
    
    // Calculate total length
    let totalLength = 0;
    for (const cmd of this.commands) {
      totalLength += 1 + cmd.data.length;
      if (cmd.data.length > 0) {
        totalLength += 1; // Length byte
      }
    }
    
    payload.push(totalLength);
    
    // Add commands
    for (const cmd of this.commands) {
      payload.push(cmd.command);
      if (cmd.data.length > 0) {
        payload.push(cmd.data.length);
        payload.push(...cmd.data);
      }
    }
    
    return new Uint8Array(payload);
  }
}

// Parse CSAFE response
export function parseCSAFEResponse(data) {
  const response = {};
  let i = 0;
  
  while (i < data.length) {
    const command = data[i];
    i++;
    
    if (i >= data.length) break;
    
    const length = data[i];
    i++;
    
    if (i + length > data.length) break;
    
    const value = data.slice(i, i + length);
    i += length;
    
    switch (command) {
      case CSAFE_COMMANDS.GET_STATUS:
        response.status = value[0];
        break;
        
      case CSAFE_COMMANDS.GET_WORKTIME:
        response.workTime = (value[0] * 3600) + (value[1] * 60) + value[2] + (value[3] / 100);
        break;
        
      case CSAFE_COMMANDS.GET_WORKDISTANCE:
        response.workDistance = (value[0] * 1000) + (value[1] * 256) + value[2] + (value[3] / 100);
        break;
        
      case CSAFE_COMMANDS.GET_DRAG_FACTOR:
        response.dragFactor = value[0];
        break;
        
      case CSAFE_COMMANDS.GET_WORKOUT_TYPE:
        response.workoutType = value[0];
        break;
        
      default:
        response[`unknown_${command.toString(16)}`] = value;
    }
  }
  
  return response;
}

// Helper to create interval workout on PM5
export function createIntervalWorkoutCommand(config) {
  const builder = new CSAFECommandBuilder();
  
  if (config.intervals && config.workDuration) {
    builder.setIntervalWorkout(
      config.workDuration,
      config.restDuration || 0,
      config.intervals
    );
    
    if (config.targetPower) {
      builder.setTargetPower(config.targetPower);
    }
  }
  
  return builder.startWorkout().build();
}