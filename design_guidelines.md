# Design Guidelines: Home Lab Network Monitoring Application

## Design Approach: Material Design System

**Rationale**: Material Design provides excellent patterns for data-dense monitoring applications with strong visual feedback for status changes, comprehensive component library for dashboards, and mobile-first responsive principles essential for family device deployment.

---

## Core Design Elements

### A. Color Palette

**Dark Mode Primary** (Default):
- Background: 220 15% 8% (Deep slate)
- Surface: 220 15% 12% (Elevated slate)
- Surface Variant: 220 15% 16% (Card backgrounds)
- Primary: 210 100% 55% (Vibrant blue for active states)
- Success: 142 76% 45% (Green for UP status)
- Error: 0 84% 60% (Red for DOWN status)
- Warning: 38 92% 50% (Amber for degraded states)
- Text Primary: 0 0% 95%
- Text Secondary: 0 0% 70%

**Light Mode** (Optional toggle):
- Background: 0 0% 98%
- Surface: 0 0% 100%
- Primary: 210 100% 45%
- Text: 220 15% 15%

### B. Typography

**Font Stack**: 
- Primary: 'Inter' (Google Fonts) - Clean, readable for data
- Monospace: 'JetBrains Mono' - For IP addresses, timestamps, codes

**Scale**:
- Hero/Dashboard Title: text-3xl font-bold (30px)
- Section Headers: text-xl font-semibold (20px)
- Card Titles: text-base font-medium (16px)
- Body/Data: text-sm (14px)
- Labels/Meta: text-xs (12px)
- 2FA Codes: text-2xl font-mono tracking-wider

### C. Layout System

**Spacing Primitives**: Use Tailwind units of **2, 4, 6, 8, 12, 16** consistently
- Component padding: p-4 or p-6
- Section spacing: gap-6 or gap-8
- Page margins: px-4 md:px-8
- Card spacing: space-y-4

**Grid System**:
- Dashboard: 12-column grid (grid-cols-12)
- Mobile: Single column stack
- Tablet: 2-column for status cards (md:grid-cols-2)
- Desktop: 3-4 column for monitoring widgets (lg:grid-cols-3 xl:grid-cols-4)

### D. Component Library

**Authentication Components**:
- Google SSO Button: Prominent white button with Google logo, text-base font-medium, px-6 py-3
- 2FA Input: 6-digit code input with large monospace font, individual boxes with subtle borders
- Security Badge: Small lock icon with "2FA Enabled" text in muted color

**Dashboard Components**:
- Status Cards: Rounded corners (rounded-lg), subtle shadow, color-coded left border (4px) indicating status
- Live Indicator: Pulsing dot animation (animate-pulse) for real-time monitoring
- Metric Cards: Large number display with label below, trend arrow indicators
- Service List: Compact rows with service name, status badge, last check timestamp
- Network Map: Visual representation of devices with connection lines (SVG-based)

**Navigation**:
- Top Nav Bar: Fixed sticky header with app logo, user avatar, notification bell
- Sidebar: Collapsible navigation (hidden on mobile, slide-out drawer)
- Bottom Tab Bar (Mobile): 4-5 icons for Dashboard, Services, Alerts, Settings
- Breadcrumbs: For nested service views

**Data Displays**:
- Uptime Charts: Line graphs with gradient fills (use Chart.js or Recharts)
- Status Badges: Rounded-full pills with dot indicator and text (UP/DOWN/CHECKING)
- Response Time: Bar charts showing latency over time
- Alert Feed: Timeline-style list with timestamps and severity icons

**Forms & Inputs**:
- Add Service Form: Clean input fields with floating labels, validation states
- Dark mode inputs: bg-slate-800 with focus:ring-2 focus:ring-blue-500
- Toggle Switches: For enable/disable monitoring
- Interval Selector: Dropdown or slider for check frequency

**Overlays**:
- Alert Modal: Centered modal for critical failures with clear CTA
- Service Details Sheet: Slide-up panel (mobile) or side panel (desktop) with full metrics
- Confirm Dialogs: Destructive actions use red accent with clear confirmation

### E. Interaction Patterns

**Real-time Updates**:
- WebSocket connection indicator in header
- Smooth transitions for status changes (transition-all duration-300)
- Toast notifications for new alerts (top-right corner, auto-dismiss)

**Mobile Gestures**:
- Pull-to-refresh on dashboard
- Swipe to delete/disable services
- Long-press for quick actions menu

**Loading States**:
- Skeleton screens for initial load
- Shimmer effect on data cards while fetching
- Inline spinners for individual service checks

---

## Page-Specific Layouts

**Login/Auth Pages**:
- Centered card design (max-w-md mx-auto)
- App logo and tagline at top
- Google SSO button prominent
- 2FA verification: 6-box PIN input, resend code option

**Dashboard (Main)**:
- Header: Network status overview (UP/PARTIAL/DOWN) with device count
- Grid of status cards: Each service/device as individual card with icon, name, status, response time
- Quick stats row: Total uptime %, Average response time, Active alerts
- Recent alerts feed in sidebar

**Service Management**:
- List/Grid toggle view
- Add service FAB (floating action button) in bottom-right
- Each service card shows: Type icon, name, URL/IP, status, uptime %, edit/delete actions
- Filtering by status/type

**Alerts Page**:
- Timeline view of all notifications
- Severity filtering (Critical/Warning/Info)
- Mark as read/acknowledged actions
- Configurable notification settings

**Settings**:
- User profile with 2FA management
- Notification preferences (email, push, frequency)
- Family member invitations
- Monitoring intervals configuration
- Dark/Light mode toggle

---

## Mobile Optimization

- Touch targets minimum 44x44px
- Bottom navigation for thumb-friendly access
- Swipe gestures for common actions
- Responsive typography scaling
- Optimized charts for small screens (simplified views)

---

## Accessibility & Polish

- WCAG AA contrast ratios maintained
- Focus indicators on all interactive elements (ring-2 ring-offset-2)
- Screen reader labels for status indicators
- Keyboard navigation support
- Reduced motion support (prefers-reduced-motion)

---

## Visual Enhancements

- Subtle gradient overlays on hero/header sections (from transparent to bg-color)
- Micro-interactions: Button press states, card hover lift (hover:scale-102)
- Status color coding consistent throughout
- Icon library: Heroicons for UI, device-specific icons for services
- Empty states: Friendly illustrations with "Add your first service" messaging