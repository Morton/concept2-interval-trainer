// File System Access API for persistent workout storage
// Note: Currently supported in Chrome/Edge, with fallback for other browsers

class FileStorage {
  constructor() {
    this.fileHandle = null;
    this.isSupported = 'showOpenFilePicker' in window;
  }

  // Check if File System Access API is supported
  isFileSystemAccessSupported() {
    return this.isSupported;
  }

  // Save workout history to a local file
  async saveWorkoutHistory(workoutData) {
    try {
      if (this.isSupported) {
        return await this.saveWithFileSystemAccess(workoutData);
      } else {
        return await this.saveWithDownload(workoutData);
      }
    } catch (error) {
      console.error('Failed to save workout history:', error);
      throw error;
    }
  }

  // Load workout history from a local file
  async loadWorkoutHistory() {
    try {
      if (this.isSupported) {
        return await this.loadWithFileSystemAccess();
      } else {
        return await this.loadWithFileInput();
      }
    } catch (error) {
      console.error('Failed to load workout history:', error);
      throw error;
    }
  }

  // File System Access API implementation
  async saveWithFileSystemAccess(workoutData) {
    const options = {
      types: [
        {
          description: 'Concept2 Workout Files',
          accept: {
            'application/json': ['.c2workout'],
          },
        },
      ],
      suggestedName: `concept2-workouts-${new Date().toISOString().split('T')[0]}.c2workout`,
    };

    try {
      this.fileHandle = await window.showSaveFilePicker(options);
      const writable = await this.fileHandle.createWritable();
      
      const dataToSave = {
        version: '1.0',
        exportDate: new Date().toISOString(),
        totalWorkouts: workoutData.length,
        workouts: workoutData
      };
      
      await writable.write(JSON.stringify(dataToSave, null, 2));
      await writable.close();
      
      return { success: true, fileName: this.fileHandle.name };
    } catch (error) {
      if (error.name === 'AbortError') {
        return { success: false, cancelled: true };
      }
      throw error;
    }
  }

  async loadWithFileSystemAccess() {
    const options = {
      types: [
        {
          description: 'Concept2 Workout Files',
          accept: {
            'application/json': ['.c2workout'],
          },
        },
      ],
      multiple: false,
    };

    try {
      const [fileHandle] = await window.showOpenFilePicker(options);
      const file = await fileHandle.getFile();
      const contents = await file.text();
      const data = JSON.parse(contents);
      
      // Validate file format
      if (!data.workouts || !Array.isArray(data.workouts)) {
        throw new Error('Invalid workout file format');
      }
      
      return {
        success: true,
        workouts: data.workouts,
        metadata: {
          version: data.version,
          exportDate: data.exportDate,
          totalWorkouts: data.totalWorkouts,
          fileName: file.name
        }
      };
    } catch (error) {
      if (error.name === 'AbortError') {
        return { success: false, cancelled: true };
      }
      throw error;
    }
  }

  // Fallback for browsers without File System Access API
  async saveWithDownload(workoutData) {
    const dataToSave = {
      version: '1.0',
      exportDate: new Date().toISOString(),
      totalWorkouts: workoutData.length,
      workouts: workoutData
    };
    
    const blob = new Blob([JSON.stringify(dataToSave, null, 2)], {
      type: 'application/json',
    });
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `concept2-workouts-${new Date().toISOString().split('T')[0]}.c2workout`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    return { success: true, fileName: a.download, method: 'download' };
  }

  async loadWithFileInput() {
    return new Promise((resolve, reject) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.c2workout,application/json';
      
      input.addEventListener('change', async (event) => {
        const file = event.target.files[0];
        if (!file) {
          resolve({ success: false, cancelled: true });
          return;
        }
        
        try {
          const contents = await file.text();
          const data = JSON.parse(contents);
          
          if (!data.workouts || !Array.isArray(data.workouts)) {
            throw new Error('Invalid workout file format');
          }
          
          resolve({
            success: true,
            workouts: data.workouts,
            metadata: {
              version: data.version,
              exportDate: data.exportDate,
              totalWorkouts: data.totalWorkouts,
              fileName: file.name
            }
          });
        } catch (error) {
          reject(error);
        }
      });
      
      input.click();
    });
  }

  // Auto-save functionality for periodic backups
  async enableAutoSave(workoutData, intervalMinutes = 30) {
    if (!this.fileHandle) {
      // Need to establish file handle first
      const result = await this.saveWorkoutHistory(workoutData);
      if (!result.success) return false;
    }

    const autoSave = async () => {
      try {
        if (this.fileHandle) {
          const writable = await this.fileHandle.createWritable();
          const dataToSave = {
            version: '1.0',
            exportDate: new Date().toISOString(),
            totalWorkouts: workoutData.length,
            workouts: workoutData
          };
          await writable.write(JSON.stringify(dataToSave, null, 2));
          await writable.close();
          console.log('Auto-saved workout history');
        }
      } catch (error) {
        console.error('Auto-save failed:', error);
      }
    };

    // Set up periodic auto-save
    setInterval(autoSave, intervalMinutes * 60 * 1000);
    return true;
  }
}

export const fileStorage = new FileStorage();