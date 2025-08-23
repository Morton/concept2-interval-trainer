# Test Suite Documentation

## 🧪 Testing Philosophy

This test suite follows a comprehensive testing strategy to ensure the Concept2 PM5 Interval Trainer app is reliable, performant, and accessible. Tests are organized by type and scope, with emphasis on critical workout functionality.

## 📁 Test Structure

```
src/__tests__/
├── components/          # Component unit tests
├── hooks/              # React hooks tests  
├── integration/        # Full workflow tests
├── utils/              # Utility function tests
├── setup/              # Test configuration
├── testUtils.js        # Testing utilities
└── README.md           # This documentation
```

## 🔧 Test Configuration

### Jest Configuration (`jest.config.js`)
- **Environment**: jsdom for DOM testing
- **Coverage**: 70%+ for most files, 80%+ for critical hooks
- **Reporters**: Console, HTML, LCOV, JUnit XML
- **Timeout**: 10 seconds for integration tests

### Global Setup
- Mock Web APIs (Bluetooth, File System Access, etc.)
- Suppress console output during tests
- Set up performance mocks

## 🏃‍♂️ Running Tests

### Basic Commands
```bash
npm test                    # Run all tests
npm run test:watch         # Watch mode for development
npm run test:coverage      # Generate coverage report
npm run test:ci           # CI/CD optimized run
```

### Specific Test Types
```bash
npm run test:unit          # Unit tests only
npm run test:integration   # Integration tests only
npm run test:hooks         # React hooks tests
npm run test:components    # Component tests
npm run test:utils         # Utility function tests
```

### Development Tools
```bash
npm run test:debug         # Debug mode with inspector
npm run test:verbose       # Detailed output
npm run test:updateSnapshots # Update component snapshots
```

## 🎯 Test Categories

### Unit Tests

#### React Hooks (`hooks/`)
- **`useIntervalTimer.test.js`**: Core workout timer logic
  - State transitions (idle → countdown → work → rest → complete)
  - Rower connection requirements
  - Pause/resume functionality
  - Interval data recording
  - Edge cases and error handling

- **`useWorkoutHistory.test.js`**: Workout persistence
  - localStorage operations
  - File system integration
  - Statistics calculations
  - Data validation and migration

#### Components (`components/`)
- **`WorkoutDisplay.test.js`**: Main workout interface
  - State-specific displays (countdown, work, rest, complete)
  - Live metrics integration
  - Progress bar calculations
  - Responsive behavior

#### Utilities (`utils/`)
- **`fileStorage.test.js`**: File System Access API
  - Save/load workout files
  - Browser compatibility fallbacks
  - Error handling and cancellation
  - Auto-save functionality

- **`exportData.test.js`**: Data export functionality
  - CSV and JSON export formats
  - Data formatting and validation
  - File download mechanisms

### Integration Tests (`integration/`)

#### Workout Flow (`WorkoutFlow.test.js`)
Complete user workflows testing:
- Configuration → Start → Workout → Completion → Save
- Pause/resume during workouts
- Early termination handling
- Connection loss scenarios
- Navigation between sections

## 🛠️ Testing Utilities

### Mock Data Generators
```javascript
import { createMockWorkoutData, createMockRowerData } from '../testUtils';

const workout = createMockWorkoutData({
  totalDistance: 5000,
  avgPower: 250
});

const rowerData = createMockRowerData({
  generalStatus: { elapsedTimeSec: 100 }
});
```

### Custom Matchers
```javascript
expect(timeValue).toBeWithinTimeRange(120, 2); // ±2 seconds
expect(state).toHaveWorkoutState(WORKOUT_STATES.WORK);
```

### Bluetooth Mocking
```javascript
import { mockBluetooth, mockDevice } from '../testUtils';

navigator.bluetooth = mockBluetooth;
mockBluetooth.requestDevice.mockResolvedValue(mockDevice);
```

## 📊 Coverage Goals

### Global Thresholds
- **Lines**: 70%
- **Functions**: 70% 
- **Branches**: 70%
- **Statements**: 70%

### Critical File Thresholds
- **`useIntervalTimer.js`**: 80% (core workout logic)
- **`useWorkoutHistory.js`**: 75% (data persistence)

### Coverage Reports
- **HTML**: `coverage/lcov-report/index.html`
- **LCOV**: `coverage/lcov.info` (for CI/CD)
- **JUnit**: `coverage/junit.xml` (for CI/CD)

## 🔍 Testing Best Practices

### Component Testing
1. **Test behavior, not implementation**
2. **Use realistic user interactions**
3. **Test accessibility requirements**
4. **Mock external dependencies**
5. **Test error boundaries**

### Hook Testing
1. **Test state transitions**
2. **Verify side effects**
3. **Test cleanup functions**
4. **Mock dependencies appropriately**
5. **Test edge cases and errors**

### Integration Testing  
1. **Test complete user workflows**
2. **Verify data flow between components**
3. **Test error recovery**
4. **Validate performance requirements**
5. **Test cross-browser compatibility**

## 🚨 Critical Test Scenarios

### Workout Functionality
- [ ] Timer accuracy with rower synchronization
- [ ] State transitions during workout
- [ ] Connection loss handling
- [ ] Data persistence across sessions
- [ ] Performance under load

### User Interface
- [ ] Responsive design across screen sizes
- [ ] Touch target accessibility
- [ ] High contrast mode support
- [ ] Keyboard navigation
- [ ] Screen reader compatibility

### Data Integrity
- [ ] Workout data validation
- [ ] File import/export accuracy
- [ ] localStorage corruption handling
- [ ] Concurrent user scenarios

## 🐛 Debugging Tests

### Common Issues
1. **Async timing**: Use `waitFor`, `act`, proper mocks
2. **Timer tests**: Use `jest.useFakeTimers()`
3. **DOM cleanup**: Ensure proper unmounting
4. **Mock persistence**: Clear mocks between tests
5. **Network calls**: Mock all external requests

### Debug Tools
```bash
# Run specific test with debugger
npm run test:debug -- --testNamePattern="workout flow"

# Run tests with verbose output
npm run test:verbose -- useIntervalTimer

# Update snapshots after UI changes
npm run test:updateSnapshots
```

## 🔄 CI/CD Integration

### GitHub Actions
```yaml
- name: Run Tests
  run: npm run test:ci
  
- name: Upload Coverage
  uses: codecov/codecov-action@v3
  with:
    files: ./coverage/lcov.info
```

### Pre-commit Hooks
```json
{
  "husky": {
    "hooks": {
      "pre-commit": "npm run test:ci"
    }
  }
}
```

## 📈 Performance Testing

### Render Performance
```javascript
import { measureRenderTime } from '../testUtils';

const { result, renderTime } = measureRenderTime(() =>
  render(<WorkoutDisplay {...props} />)
);

expect(renderTime).toBeLessThan(16); // 60fps budget
```

### Memory Leaks
- Test component unmounting
- Verify timer cleanup
- Check event listener removal
- Monitor memory usage in long tests

## ♿ Accessibility Testing

### Automated Checks
```javascript
import { checkAccessibility } from '../testUtils';

const { container } = render(<Component />);
const a11yIssues = checkAccessibility(container);

expect(a11yIssues.missingAltText).toBe(0);
expect(a11yIssues.missingLabels).toBe(0);
```

### Manual Testing Checklist
- [ ] Screen reader navigation
- [ ] Keyboard-only operation
- [ ] High contrast mode
- [ ] Voice control compatibility
- [ ] Focus management

## 📝 Test Maintenance

### Regular Tasks
1. **Update snapshots** after UI changes
2. **Review coverage reports** monthly
3. **Update mocks** when APIs change
4. **Refactor brittle tests** as needed
5. **Add regression tests** for bugs

### Code Review Checklist
- [ ] New features have corresponding tests
- [ ] Tests cover edge cases and errors
- [ ] Mocks are realistic and maintainable
- [ ] Test descriptions are clear
- [ ] Performance impact is considered

---

*For questions about testing strategy or specific test failures, consult this documentation or reach out to the development team.*