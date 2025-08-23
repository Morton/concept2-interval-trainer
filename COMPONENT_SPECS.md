# Component Specifications for Designers

## 🎯 Component Architecture

### Atomic Design Hierarchy

```
Atoms → Molecules → Organisms → Templates → Pages
```

---

## ⚛️ Atoms (Base Elements)

### Icon Library
**Size variants**: 16px, 20px, 24px, 32px, 48px
**Stroke width**: 2px (consistent across sizes)
**Style**: Outlined, rounded caps and joins

```
Essential Icons:
- Play/Pause/Stop (workout controls)
- Timer/Clock (time tracking)
- Heart (heart rate)
- Lightning (power/watts)
- Waves (stroke rate)
- Distance (ruler/flag)
- Trophy (achievements)
- Settings (gear)
- Bluetooth (connection)
- Warning (alerts)
```

### Typography Components

#### Display Numbers (Workout Metrics)
```
Component: MetricDisplay
Variants:
- Primary (72px) - Main countdown timer
- Secondary (48px) - Interval counter
- Tertiary (36px) - Supporting metrics

Properties:
- Value: String/Number
- Unit: String (optional)
- State: default | warning | success | error
- Animated: Boolean
```

#### Labels
```
Component: Label
Variants:
- Overline (11px, uppercase, letter-spacing: 1.5px)
- Caption (12px, regular)
- Body (14-18px)

Properties:
- Text: String
- Color: primary | secondary | muted
- Weight: regular | medium | bold
```

### Buttons

#### Primary Action Button
```
Component: PrimaryButton
Sizes: Small (40px) | Medium (48px) | Large (56px)
States: Default | Hover | Active | Disabled | Loading

Anatomy:
┌─────────────────────────┐
│  [Icon]  Label          │  <- 16px icon, 16px text
└─────────────────────────┘
   └─ 24px padding ─┘

Properties:
- Label: String
- Icon: IconName (optional)
- IconPosition: left | right
- FullWidth: Boolean
- Loading: Boolean
```

#### Workout Control Button
```
Component: WorkoutButton
Fixed size: 120x56px (landscape optimized)

Variants:
- Start (green gradient)
- Pause (amber)
- Stop (red)
- Resume (blue)

Special states:
- Pulsing animation when active
- Haptic feedback on press
```

---

## 🧬 Molecules (Composite Components)

### Metric Card
```
Component: MetricCard
Size: Flexible grid unit

Structure:
┌──────────────────┐
│      123         │ <- MetricDisplay
│    ────────      │ <- Divider (optional)
│   POWER (W)      │ <- Label (overline)
└──────────────────┘

Properties:
- Value: Number
- Label: String
- Unit: String
- Icon: IconName (optional)
- Trend: up | down | neutral (optional)
- Sparkline: Array<Number> (optional)
```

### Progress Bar
```
Component: ProgressBar
Height: 8px (minimum), 12px (standard), 16px (large)

Structure:
[████████░░░░░░░] 52%

Variants:
- Linear (straight)
- Circular (ring)
- Segmented (intervals)

Properties:
- Value: 0-100
- ShowLabel: Boolean
- Color: primary | success | warning | error
- Animated: Boolean
- Segments: Number (for interval display)
```

### Connection Status
```
Component: ConnectionStatus

States:
- Disconnected (gray dot + "Not Connected")
- Connecting (pulsing amber dot + "Connecting...")
- Connected (green dot + "PM5 Connected")
- Error (red dot + error message)

Structure:
[•] PM5 Connected
    └─ With device name when connected
```

### Timer Display
```
Component: TimerDisplay

Format Options:
- MM:SS (standard)
- HH:MM:SS (long workouts)
- MM:SS.ms (precision timing)

Structure:
┌─────────────────────┐
│      2:45           │ <- Large display
│   REMAINING         │ <- Context label
└─────────────────────┘

Special Features:
- Red flash at 0:10 and under
- Smooth count animation
- Optional progress ring
```

---

## 🏗️ Organisms (Complex Components)

### Workout Display Panel
```
Component: WorkoutDisplay
Layout: Full width, optimized for landscape

Structure:
┌─────────────────────────────────────────┐
│  State Badge    Timer      Interval     │
│  [WORK]        1:45         3/8         │
│                                         │
│  ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐      │
│  │ 152 │ │  22 │ │ 285 │ │2:05 │      │
│  │Power│ │ SPM │ │Dist │ │Pace │      │
│  └─────┘ └─────┘ └─────┘ └─────┘      │
│                                         │
│  [Progress Bar ████████░░░░░░░]        │
│                                         │
│  [Pause]           [End Early]         │
└─────────────────────────────────────────┘

Responsive Behavior:
- Metrics auto-hide based on screen width
- Timer always visible
- Controls always accessible
```

### Interval Configuration Form
```
Component: IntervalConfig
Layout: Card-based, scrollable

Structure:
┌─────────────────────────────────────────┐
│  Quick Presets                          │
│  [8x500m] [5x1000m] [Custom]           │
│                                         │
│  ┌─ Intervals ──────────────┐          │
│  │ Number: [  8  ] ▲▼       │          │
│  │ Work:   [ 2:00 ]         │          │
│  │ Rest:   [ 1:00 ]         │          │
│  └──────────────────────────┘          │
│                                         │
│  ┌─ Target Metrics ─────────┐          │
│  │ Power: [ 250 ] W         │          │
│  │ Rate:  [  28 ] SPM       │          │
│  └──────────────────────────┘          │
│                                         │
│      [Start Workout →]                  │
└─────────────────────────────────────────┘

Validation:
- Real-time input validation
- Smart defaults based on fitness level
- Visual preview of workout structure
```

### Workout History List
```
Component: WorkoutHistoryList
Layout: Scrollable list with expandable items

Item Structure:
┌─────────────────────────────────────────┐
│ Dec 24, 2024 • 2:45 PM          [>]    │
│ 8 intervals • 24:35 • 285W avg         │
└─────────────────────────────────────────┘
  ↓ Expanded
┌─────────────────────────────────────────┐
│ Dec 24, 2024 • 2:45 PM          [v]    │
│ 8 intervals • 24:35 • 285W avg         │
│ ─────────────────────────────────────── │
│ Distance: 4,250m                        │
│ Avg Pace: 2:02/500m                    │
│ Avg SPM: 28                             │
│                                         │
│ Intervals:                              │
│ 1. 290W | 28spm | 2:01                 │
│ 2. 285W | 27spm | 2:02                 │
│ ...                                     │
│                                         │
│ [Export] [Share] [Delete]               │
└─────────────────────────────────────────┘

Features:
- Swipe to delete (mobile)
- Batch selection mode
- Sort/filter options
```

---

## 📱 Templates (Screen Layouts)

### Main Workout Screen (Landscape)
```
┌──────────────────────────────────────────────────┐
│  Header (Connection Status)          [Settings] │
├──────────────────────────────────────────────────┤
│                                                  │
│            Main Workout Display                  │
│              (60% viewport)                      │
│                                                  │
├──────────────────────────────────────────────────┤
│     [Workout]     [History]     [Analysis]      │
└──────────────────────────────────────────────────┘

Grid: 12 columns, 24px margins
Safe area: Account for notch/camera
```

### Configuration Screen
```
┌──────────────────────────────────────────────────┐
│  ← Back             Workout Setup               │
├──────────────────────────────────────────────────┤
│                                                  │
│  [Basic] [Advanced] [Smart]  <- Tab Navigation  │
│                                                  │
│  ┌──────────────────────────────────────┐      │
│  │                                        │      │
│  │     Configuration Form                 │      │
│  │     (Scrollable)                       │      │
│  │                                        │      │
│  └──────────────────────────────────────┘      │
│                                                  │
│           [Start Workout →]                      │
└──────────────────────────────────────────────────┘
```

---

## 🎨 Design Token Mapping

### Figma Styles → Code Variables

#### Colors
```
Figma Style Name → CSS Variable
Primary/500 → --primary-500
Dark/Background → --dark-900
State/Work → --state-work
Text/Primary → --text-primary
```

#### Typography
```
Figma Text Style → CSS Class
Display/XL → .text-display-xl
Body/Medium → .text-body-md
Label/Overline → .text-overline
```

#### Effects
```
Figma Effect → CSS Property
Elevation/Medium → box-shadow: var(--shadow-md)
Glow/Primary → box-shadow: var(--glow-primary)
```

---

## 📐 Spacing & Layout Rules

### Touch Target Zones (Landscape)
```
┌─────────────────────────────────────┐
│                                     │
│         Content Area                │
│                                     │
├─────────────┬───────────┬──────────┤
│  Primary    │  Status   │ Secondary│
│  Actions    │  Info     │ Actions  │
│  (Left)     │ (Center)  │ (Right)  │
└─────────────┴───────────┴──────────┘
   ↑                           ↑
   Easy thumb reach zones
```

### Grid Behavior
- **Mobile Landscape**: 8 columns, 16px gutter
- **Tablet Landscape**: 12 columns, 24px gutter
- **Margins**: 24px (safe area aware)
- **Max width**: 1024px centered

### Component Spacing
- **Between buttons**: 12px minimum
- **Card padding**: 16px (mobile), 20px (tablet)
- **Section spacing**: 32px
- **Inline elements**: 8px

---

## 🔄 State Management

### Component States
Every interactive component must handle:
1. **Default** - Resting state
2. **Hover** - Desktop/trackpad only
3. **Active** - Touch/click down
4. **Focus** - Keyboard navigation
5. **Disabled** - Non-interactive
6. **Loading** - Async operations
7. **Error** - Invalid state
8. **Success** - Completed action

### Animation States
```javascript
// Transition timings
const transitions = {
  instant: '100ms',
  fast: '200ms',
  normal: '300ms',
  slow: '500ms'
}

// Easing functions
const easing = {
  ease: 'cubic-bezier(0.4, 0, 0.2, 1)',
  bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)'
}
```

---

## 🧪 Component Testing Checklist

### Visual Testing
- [ ] All states documented
- [ ] High contrast mode
- [ ] Dark/light theme
- [ ] Various viewport sizes
- [ ] Touch target sizes

### Interaction Testing
- [ ] Keyboard navigation
- [ ] Screen reader compatibility
- [ ] Touch gestures
- [ ] Loading states
- [ ] Error handling

### Performance Testing
- [ ] Animation frame rate (60fps)
- [ ] Touch response (<100ms)
- [ ] Memory usage
- [ ] Battery impact

---

## 📦 Handoff Specifications

### For Developers
- Component props/API
- State management logic
- Event handlers
- Accessibility requirements
- Performance budgets

### For QA
- Acceptance criteria
- Edge cases
- Device matrix
- Performance benchmarks
- Accessibility standards

### Asset Export
- **Icons**: SVG, optimized
- **Images**: WebP + fallback
- **Fonts**: WOFF2, subset
- **Colors**: CSS variables
- **Spacing**: Token system

---

*Component Library Version: 1.0.0*
*Last Updated: 2024*
*Platform: React Native Web*