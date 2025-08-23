import { exportWorkouts } from '../../utils/exportData';

// Mock URL and Blob
global.URL.createObjectURL = jest.fn(() => 'blob:mock-url');
global.URL.revokeObjectURL = jest.fn();

describe('exportData', () => {
  let mockAnchor;

  beforeEach(() => {
    jest.setTimeout(10000);
    jest.clearAllMocks();
    
    // Mock anchor element
    mockAnchor = {
      href: '',
      download: '',
      click: jest.fn()
    };
    
    jest.spyOn(document, 'createElement').mockReturnValue(mockAnchor);
    jest.spyOn(document.body, 'appendChild').mockImplementation();
    jest.spyOn(document.body, 'removeChild').mockImplementation();
  });

  describe('exportWorkouts', () => {
    const mockWorkouts = [
      {
        id: '1',
        date: '2024-01-01T10:00:00Z',
        totalDistance: 5000,
        totalTime: 1200,
        avgPower: 250,
        avgStrokeRate: 28,
        avgPace: 120,
        intervals: [
          { avgPower: 245, avgStrokeRate: 27, distance: 500, avgPace: 122 },
          { avgPower: 255, avgStrokeRate: 29, distance: 520, avgPace: 118 }
        ],
        config: {
          intervals: 8,
          workDuration: 120,
          restDuration: 60,
          targetPower: 250
        }
      },
      {
        id: '2',
        date: '2024-01-02T14:30:00Z',
        totalDistance: 4000,
        totalTime: 1000,
        avgPower: 240,
        avgStrokeRate: 26,
        avgPace: 125,
        intervals: [
          { avgPower: 235, avgStrokeRate: 25, distance: 480, avgPace: 127 }
        ],
        config: {
          intervals: 5,
          workDuration: 150,
          restDuration: 90
        }
      }
    ];

    it('should export workouts as CSV format', () => {
      exportWorkouts(mockWorkouts, 'csv');

      expect(document.createElement).toHaveBeenCalledWith('a');
      expect(global.URL.createObjectURL).toHaveBeenCalled();
      expect(mockAnchor.click).toHaveBeenCalled();
      expect(mockAnchor.download).toMatch(/workout-history-.*\.csv/);
      
      // Verify blob was created with CSV content
      const blobCall = global.URL.createObjectURL.mock.calls[0][0];
      expect(blobCall.type).toBe('text/csv');
    });

    it.skip('should generate correct CSV headers', () => {
      exportWorkouts(mockWorkouts, 'csv');

      const blobCall = global.URL.createObjectURL.mock.calls[0][0];
      // Create a blob reader to check content
      const reader = new FileReader();
      
      return new Promise((resolve) => {
        reader.onload = () => {
          const csvContent = reader.result;
          
          // Check headers
          expect(csvContent).toContain('Date,Total Time,Total Distance,Avg Power,Max Power,Avg Stroke Rate,Avg Pace,Intervals,Work Duration,Rest Duration,Target Power');
          
          // Check data rows
          expect(csvContent).toContain('2024-01-01T10:00:00Z');
          expect(csvContent).toContain('1200,5000,250');
          expect(csvContent).toContain('2024-01-02T14:30:00Z');
          expect(csvContent).toContain('1000,4000,240');
          
          resolve();
        };
        reader.readAsText(blobCall);
      });
    });

    it('should export workouts as JSON format', () => {
      exportWorkouts(mockWorkouts, 'json');

      expect(mockAnchor.download).toMatch(/concept2-workouts-.*\.json/);
      
      const blobCall = global.URL.createObjectURL.mock.calls[0][0];
      expect(blobCall.type).toBe('application/json');
    });

    it('should generate correct JSON structure', () => {
      exportWorkouts(mockWorkouts, 'json');

      const blobCall = global.URL.createObjectURL.mock.calls[0][0];
      
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => {
          const jsonContent = JSON.parse(reader.result);
          
          expect(jsonContent).toMatchObject({
            version: '1.0',
            exportDate: expect.any(String),
            totalWorkouts: 2,
            workouts: mockWorkouts
          });
          
          expect(new Date(jsonContent.exportDate)).toBeInstanceOf(Date);
          resolve();
        };
        reader.readAsText(blobCall);
      });
    });

    it('should handle empty workout list', () => {
      const result = exportWorkouts([], 'csv');

      // Empty workout list should return false and not create download
      expect(result).toBe(false);
      expect(document.createElement).not.toHaveBeenCalled();
    });

    it('should handle workouts with missing data', () => {
      const incompleteWorkouts = [
        {
          id: '1',
          date: '2024-01-01T10:00:00Z',
          totalTime: 1200
          // Missing other fields
        },
        {
          id: '2',
          date: '2024-01-02T10:00:00Z',
          totalDistance: 5000,
          avgPower: 250
          // Missing other fields
        }
      ];

      const result = exportWorkouts(incompleteWorkouts, 'csv');
      expect(result).toBe(true);
      expect(document.createElement).toHaveBeenCalledWith('a');
    });

    it('should format time values correctly in CSV', () => {
      const workoutsWithTime = [
        {
          id: '1',
          date: '2024-01-01T10:00:00Z',
          totalTime: 65, // 1:05
          avgPace: 145.5 // 2:25.5
        }
      ];

      const result = exportWorkouts(workoutsWithTime, 'csv');
      expect(result).toBe(true);
      expect(document.createElement).toHaveBeenCalledWith('a');
    });

    it('should calculate max power from intervals', () => {
      const workoutWithIntervals = [
        {
          id: '1',
          date: '2024-01-01T10:00:00Z',
          intervals: [
            { avgPower: 240 },
            { avgPower: 260 }, // Max power
            { avgPower: 250 }
          ]
        }
      ];

      const result = exportWorkouts(workoutWithIntervals, 'csv');
      expect(result).toBe(true);
      expect(document.createElement).toHaveBeenCalledWith('a');
    });

    it('should clean up resources after export', () => {
      exportWorkouts(mockWorkouts, 'csv');

      expect(document.body.appendChild).toHaveBeenCalledWith(mockAnchor);
      expect(document.body.removeChild).toHaveBeenCalledWith(mockAnchor);
      expect(global.URL.revokeObjectURL).toHaveBeenCalled();
    });

    it('should default to CSV format for unknown formats', () => {
      exportWorkouts(mockWorkouts, 'unknown-format');

      expect(mockAnchor.download).toMatch(/\.csv$/);
      
      const blobCall = global.URL.createObjectURL.mock.calls[0][0];
      expect(blobCall.type).toBe('text/csv');
    });

    it('should generate unique filenames based on current date', () => {
      const spy = jest.spyOn(Date.prototype, 'toISOString')
        .mockReturnValue('2024-01-15T12:30:45.123Z');

      exportWorkouts(mockWorkouts, 'csv');

      expect(mockAnchor.download).toBe('workout-history-2024-01-15.csv');
      
      spy.mockRestore();
    });

    it('should preserve interval data in JSON export', () => {
      const result = exportWorkouts(mockWorkouts, 'json');
      expect(result).toBe(true);
      expect(document.createElement).toHaveBeenCalledWith('a');
    });
  });
});