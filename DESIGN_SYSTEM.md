# Concept2 PM5 Interval Trainer - Design System & Style Guide

## 🎯 Design Philosophy

### Core Principles
1. **Performance-First**: Every design decision prioritizes real-time data visibility and quick interactions during intense workouts
2. **Glanceable Information**: Large, high-contrast displays readable from rowing position (3-4 feet away)
3. **Minimal Cognitive Load**: Intuitive navigation that requires no thinking during physical exertion
4. **Contextual Feedback**: Visual states that instantly communicate workout progress and system status
5. **Accessibility**: High contrast ratios, large touch targets for sweaty/tired hands

### Brand Personality
- **Professional**: Serious training tool for dedicated athletes
- **Motivating**: Energizing without being overwhelming
- **Trustworthy**: Accurate, reliable, consistent
- **Modern**: Clean, contemporary aesthetic with subtle depth

---

## 🎨 Visual Language

### Color Palette

#### Primary Colors
```css
/* Brand Primary - Electric Blue */
--primary-500: #3b82f6;  /* Main brand color */
--primary-600: #2563eb;  /* Hover states */
--primary-700: #1d4ed8;  /* Active states */
--primary-400: #60a5fa;  /* Light accents */

/* Dark Theme Base */
--dark-900: #0f172a;     /* Background primary */
--dark-800: #1e293b;     /* Background secondary */
--dark-700: #334155;     /* Surface */
--dark-600: #475569;     /* Borders */
```

#### Semantic Colors
```css
/* Workout States */
--state-work: #ef4444;      /* Red - High intensity */
--state-rest: #10b981;      /* Green - Recovery */
--state-ready: #f59e0b;     /* Amber - Preparation */
--state-complete: #8b5cf6;  /* Purple - Achievement */

/* Feedback Colors */
--success: #22c55e;         /* Positive actions */
--warning: #f59e0b;         /* Attention needed */
--error: #ef4444;           /* Errors/stops */
--info: #3b82f6;            /* Information */

/* Text Colors */
--text-primary: #f8fafc;    /* Primary text on dark */
--text-secondary: #cbd5e1;  /* Secondary text */
--text-muted: #94a3b8;      /* Disabled/muted */
--text-inverse: #1e293b;    /* Text on light surfaces */
```

#### Gradient System
```css
/* Hero Gradients */
--gradient-hero: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
--gradient-work: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
--gradient-rest: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
--gradient-complete: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
```

### Typography

#### Font Stack
```css
--font-display: 'SF Pro Display', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
--font-body: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
--font-mono: 'SF Mono', 'Roboto Mono', 'Courier New', monospace;
```

#### Type Scale (Mobile Landscape)
```css
/* Display - Large metrics during workout */
--text-display-xl: 72px;    /* Time remaining */
--text-display-lg: 48px;    /* Interval counter */
--text-display-md: 36px;    /* Secondary metrics */

/* Headings */
--text-h1: 28px;            /* Page titles */
--text-h2: 24px;            /* Section headers */
--text-h3: 20px;            /* Card titles */

/* Body */
--text-body-lg: 18px;       /* Primary content */
--text-body-md: 16px;       /* Standard text */
--text-body-sm: 14px;       /* Secondary text */

/* Utility */
--text-caption: 12px;       /* Labels, hints */
--text-overline: 11px;      /* Uppercase labels */
```

#### Font Weights
```css
--font-light: 300;
--font-regular: 400;
--font-medium: 500;
--font-semibold: 600;
--font-bold: 700;
--font-black: 900;
```

### Spacing System

Based on 8px grid for consistency:
```css
--space-0: 0px;
--space-1: 4px;
--space-2: 8px;
--space-3: 12px;
--space-4: 16px;
--space-5: 20px;
--space-6: 24px;
--space-8: 32px;
--space-10: 40px;
--space-12: 48px;
--space-16: 64px;
--space-20: 80px;
```

### Border Radius
```css
--radius-sm: 4px;      /* Small elements */
--radius-md: 8px;      /* Cards, buttons */
--radius-lg: 12px;     /* Large cards */
--radius-xl: 16px;     /* Modals */
--radius-2xl: 24px;    /* Hero sections */
--radius-full: 9999px; /* Pills, circles */
```

### Shadows & Elevation
```css
/* Elevation Levels */
--shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
--shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1);
--shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.2);
--shadow-xl: 0 20px 25px -5px rgb(0 0 0 / 0.3);
--shadow-2xl: 0 25px 50px -12px rgb(0 0 0 / 0.5);

/* Glow Effects */
--glow-primary: 0 0 20px rgba(59, 130, 246, 0.5);
--glow-work: 0 0 30px rgba(239, 68, 68, 0.6);
--glow-rest: 0 0 30px rgba(16, 185, 129, 0.6);
```

---

## 📱 Mobile/Tablet Landscape Guidelines

### Viewport Specifications
- **Target Devices**: iPad (1024x768), iPhone Pro Max (926x428), Android tablets (960x540)
- **Safe Area**: Account for notch/camera cutouts with env(safe-area-inset-*)
- **Orientation Lock**: Force landscape orientation for optimal experience

### Layout Grid
```css
/* 12-column grid with 24px margins */
.container {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: 16px;
  margin: 0 24px;
  max-width: 1024px;
}
```

### Touch Targets
- **Minimum Size**: 44x44px (iOS) / 48x48dp (Android)
- **Preferred Size**: 56x56px for primary actions
- **Spacing**: Minimum 8px between targets
- **Thumb Zones**: Place critical controls in easy reach zones (bottom corners in landscape)

### Responsive Breakpoints
```css
/* Landscape Mobile */
@media (max-width: 767px) and (orientation: landscape) {
  /* iPhone SE to iPhone 14 Pro Max landscape */
}

/* Tablet */
@media (min-width: 768px) and (max-width: 1024px) and (orientation: landscape) {
  /* iPad Mini to iPad Pro 11" landscape */
}

/* Large Tablet */
@media (min-width: 1025px) and (orientation: landscape) {
  /* iPad Pro 12.9" landscape */
}
```

---

## 🧩 Component Library

### Buttons

#### Primary Button
```css
.btn-primary {
  background: var(--primary-500);
  color: white;
  padding: 12px 24px;
  border-radius: var(--radius-md);
  font-size: var(--text-body-md);
  font-weight: var(--font-semibold);
  min-height: 48px;
  transition: all 0.2s ease;
}

.btn-primary:hover {
  background: var(--primary-600);
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
}

.btn-primary:active {
  background: var(--primary-700);
  transform: translateY(0);
}
```

#### Workout Control Buttons
```css
.btn-workout {
  min-width: 120px;
  min-height: 56px;
  font-size: var(--text-body-lg);
  border-radius: var(--radius-lg);
  font-weight: var(--font-bold);
}

.btn-start { background: var(--state-work); }
.btn-pause { background: var(--warning); }
.btn-stop { background: var(--error); }
```

### Cards

#### Metric Card
```css
.metric-card {
  background: var(--dark-800);
  border: 1px solid var(--dark-600);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
}

.metric-value {
  font-size: var(--text-display-md);
  font-weight: var(--font-bold);
  color: var(--text-primary);
}

.metric-label {
  font-size: var(--text-overline);
  text-transform: uppercase;
  color: var(--text-muted);
  letter-spacing: 1px;
}
```

### Progress Indicators

#### Interval Progress Bar
```css
.progress-bar {
  height: 8px;
  background: var(--dark-700);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--primary-400), var(--primary-600));
  border-radius: var(--radius-full);
  transition: width 0.3s ease;
}
```

### Navigation

#### Tab Navigation
```css
.tab-nav {
  display: flex;
  gap: var(--space-2);
  background: var(--dark-800);
  padding: var(--space-2);
  border-radius: var(--radius-lg);
}

.tab-item {
  flex: 1;
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  font-weight: var(--font-medium);
  transition: all 0.2s ease;
}

.tab-item.active {
  background: var(--primary-500);
  color: white;
}
```

---

## 🎭 Animation & Motion

### Timing Functions
```css
--ease-in: cubic-bezier(0.4, 0, 1, 1);
--ease-out: cubic-bezier(0, 0, 0.2, 1);
--ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
--ease-bounce: cubic-bezier(0.68, -0.55, 0.265, 1.55);
```

### Durations
```css
--duration-instant: 100ms;
--duration-fast: 200ms;
--duration-normal: 300ms;
--duration-slow: 500ms;
--duration-slower: 1000ms;
```

### Micro-interactions
- **Button Press**: Scale 0.98, duration 100ms
- **Card Hover**: Elevate with shadow, translateY(-4px)
- **Value Changes**: Fade transition, 200ms
- **State Changes**: Color fade, 300ms
- **Page Transitions**: Slide, 300ms ease-in-out

---

## 📊 Data Visualization

### Workout Metrics Display
```css
.metric-display {
  /* Use tabular-nums for consistent number widths */
  font-variant-numeric: tabular-nums;
  
  /* Large, bold for easy reading */
  font-size: var(--text-display-lg);
  font-weight: var(--font-black);
  
  /* High contrast */
  color: var(--text-primary);
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}
```

### Real-time Updates
- **Smooth Transitions**: Animate number changes
- **Color Coding**: Red for high intensity, green for recovery
- **Pulsing Effects**: Subtle pulse on critical alerts
- **Progress Rings**: Circular progress for time/distance

---

## 🔊 Sound Design Guidelines

### Audio Feedback
- **Countdown Beeps**: 3-2-1 before work periods
- **Interval Transitions**: Distinct sounds for work/rest
- **Achievement Sounds**: Positive reinforcement on completion
- **Warning Alerts**: For connection issues or limits

### Volume Levels
- **Default**: 70% system volume
- **Countdown**: 100% for final 3 seconds
- **Background**: 50% for ambient feedback

---

## ♿ Accessibility

### WCAG 2.1 AA Compliance
- **Color Contrast**: Minimum 4.5:1 for normal text, 3:1 for large text
- **Touch Targets**: Minimum 44x44px
- **Focus Indicators**: Visible keyboard navigation
- **Screen Reader**: Semantic HTML, ARIA labels
- **Motion**: Respect prefers-reduced-motion

### High Contrast Mode
```css
@media (prefers-contrast: high) {
  --text-primary: #ffffff;
  --text-secondary: #e0e0e0;
  --dark-900: #000000;
  --dark-800: #1a1a1a;
}
```

---

## 🏗️ Implementation Notes

### Performance Optimizations
1. **CSS Variables**: Use custom properties for theming
2. **GPU Acceleration**: Transform and opacity for animations
3. **Font Loading**: Preload critical fonts
4. **Image Optimization**: WebP with fallbacks
5. **Code Splitting**: Lazy load non-critical components

### Browser Support
- **Minimum iOS**: 14+
- **Minimum Android**: Chrome 90+
- **Progressive Enhancement**: Core functionality works everywhere

### Testing Checklist
- [ ] Test on actual rowing machine at 3-4 feet distance
- [ ] Verify touch targets with gloves/sweaty hands
- [ ] Check visibility in bright gym lighting
- [ ] Validate with screen readers
- [ ] Test with one-handed operation
- [ ] Verify landscape orientation lock

---

## 📝 Design Tokens Export

```json
{
  "color": {
    "primary": {
      "500": "#3b82f6",
      "600": "#2563eb",
      "700": "#1d4ed8"
    },
    "dark": {
      "900": "#0f172a",
      "800": "#1e293b",
      "700": "#334155"
    },
    "state": {
      "work": "#ef4444",
      "rest": "#10b981",
      "ready": "#f59e0b",
      "complete": "#8b5cf6"
    }
  },
  "typography": {
    "display": {
      "xl": "72px",
      "lg": "48px",
      "md": "36px"
    }
  },
  "spacing": {
    "base": "8px",
    "scale": [0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80]
  }
}
```

---

## 🚀 Future Considerations

### Planned Enhancements
1. **Dark/Light Mode Toggle**: User preference persistence
2. **Custom Themes**: Team/personal color schemes
3. **Haptic Feedback**: Vibration patterns for intervals
4. **Watch OS Companion**: Apple Watch heart rate integration
5. **TV Mode**: Large display optimization for gym screens

### Design System Evolution
- Version control for design tokens
- Figma component library sync
- Storybook documentation
- Automated visual regression testing

---

*Last Updated: 2024*
*Version: 1.0.0*