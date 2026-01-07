# Grocery Shopping List - Design Guidelines

## Architecture Decisions

### Authentication
**Auth Implemented**: Supabase authentication with existing user accounts. All grocery list data is user-specific via RLS. Include profile screen with:
- User avatar (generate 3 preset grocery-themed avatars: chef hat, basket, shopping bag)
- Display name field
- Theme toggle (Light/Dark/System)
- Notification preferences

**Account Management**:
- Log out with confirmation alert
- Delete account under Settings > Account > Delete (double confirmation)

### Navigation
**Tab Navigation**: 4 tabs total with floating action button for core "Add Item" action
- **Home** (list icon): Grocery List screen
- **Stats** (bar-chart icon): Statistics Dashboard
- **Profile** (user icon): User settings & preferences
- Floating Action Button: "+" for quick add (centered over tab bar)

**Tab Bar Specifications**:
- Background: Frosted glass effect (blur radius: 20, opacity: 0.8)
- Height: 80px (includes safe area)
- Active tab: Primary color with glow effect
- Inactive tab: Secondary text color

---

## Screen Specifications

### 1. Grocery List Screen (Home)
**Purpose**: Primary CRUD interface for grocery items with category organization

**Layout**:
- **Header**:
  - Transparent background with subtle gradient overlay
  - Title: "My Grocery List" (large title, 28px)
  - Right button: Filter icon (opens filter sheet)
  - Search bar below header with frosted glass background
- **Main Content**:
  - SectionList (scrollable) grouped by category
  - Unpurchased items first, then purchased items with visual separation
  - Each section has collapsible header
  - Empty state: Minimalist basket illustration + "Start your list" message
- **Floating Elements**:
  - Quick category filters (horizontal scroll chips below search)
  - Floating Action Button (bottom-right, 60px circle)
- **Safe Area Insets**:
  - Top: `headerHeight + Spacing.xl`
  - Bottom: `tabBarHeight + Spacing.xl`

**Components**:
- **Item Card**:
  - Frosted glass background (light blur)
  - Left: Animated checkbox (circle → check with spring animation)
  - Center: Item name (16px, medium), quantity + category pill below (14px)
  - Right: Chevron-right icon (tappable for edit)
  - Swipe actions: Left swipe = Delete (red), Right swipe = Quick edit quantity
  - Purchased state: 50% opacity, strikethrough, moves to bottom section
- **Section Header**:
  - Category name with item count badge
  - Collapse/expand chevron icon
  - Subtle gradient background matching category color

### 2. Statistics Dashboard
**Purpose**: Visual insights into shopping habits and spending patterns

**Layout**:
- **Header**:
  - Transparent background
  - Title: "Shopping Stats"
  - Time period selector (Week/Month/Year) as segmented control
- **Main Content**:
  - ScrollView with card-based layout
  - Cards have frosted glass backgrounds with subtle shadows
- **Safe Area Insets**:
  - Top: `headerHeight + Spacing.xl`
  - Bottom: `tabBarHeight + Spacing.xl`

**Stat Cards**:
1. **Summary Card**: Total items, completed trips, most frequent category (large card, top)
2. **Category Breakdown**: Horizontal bar chart showing item distribution
3. **Recent Activity**: Timeline of last 5 shopping trips
4. **Top Items**: Most frequently purchased items (list)

### 3. Add/Edit Item Modal
**Purpose**: Create or update grocery item with enhanced form

**Layout**:
- **Presentation**: Bottom sheet modal (60% screen height, frosted background)
- **Header**:
  - Drag indicator at top
  - Title: "Add Item" / "Edit Item" (20px, semibold)
  - Close button (X icon, top-right)
- **Form** (scrollable):
  - Item name (text input with floating label)
  - Quantity stepper (- / number / + buttons with haptic feedback)
  - Category picker (grid of category cards with icons)
  - Notes field (optional, multi-line)
  - Save button (full-width, bottom of form, primary color)
- **Safe Area Insets**:
  - Top: `Spacing.xl`
  - Bottom: `insets.bottom + Spacing.xl`

**Interaction**:
- Auto-focus on name field with keyboard
- Save button disabled until name filled (reduced opacity)
- Swipe down to dismiss with confirmation if edited

### 4. Filter Sheet
**Purpose**: Quick filtering and sorting options

**Layout**:
- Bottom sheet (40% height)
- Checkboxes for category filters
- Sort options: Alphabetical, Category, Date Added
- Clear filters button
- Apply button (primary color)

---

## Design System

### Color Palette
**Light Mode**:
- Primary: Fresh green (#10B981) with subtle glow
- Secondary: Sage (#8B9A8B)
- Background: Soft cream (#F8F7F4)
- Surface: White with 60% opacity (glass effect)
- Text Primary: Deep charcoal (#1F2937)
- Text Secondary: Medium gray (#6B7280)
- Accent Earth Tones: Terracotta (#D4A574), Clay (#C9ADA7), Moss (#7D8F69)

**Dark Mode**:
- Primary: Bright green (#34D399)
- Secondary: Muted sage (#A5B4A5)
- Background: Deep navy (#0F172A)
- Surface: Dark glass (#1E293B with 40% opacity)
- Text Primary: Off-white (#F1F5F9)
- Text Secondary: Light gray (#94A3B8)
- Accent Earth Tones: Warm terracotta (#E8B88B), Light clay (#D9C5C0), Soft moss (#9FB88F)

### Typography
- **Titles**: SF Pro Display, 28px, bold
- **Headings**: SF Pro Text, 20px, semibold
- **Body**: SF Pro Text, 16px, medium
- **Caption**: SF Pro Text, 14px, regular
- **Labels**: SF Pro Text, 12px, uppercase, letter-spacing +0.5px

### Visual Design - Liquid Glass Aesthetic
**Glass Morphism**:
- Cards: Background blur (20px), border 1px white/10% opacity, subtle inner glow
- Tab bar: Blur (30px), 80% opacity
- Modals: Blur (25px), gradient overlay

**Depth & Shadows**:
- Elevated cards: `shadowOffset: {width: 0, height: 4}, shadowOpacity: 0.08, shadowRadius: 8`
- Floating Action Button: `shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.10, shadowRadius: 2`
- No shadows on glass surfaces (use borders instead)

**Icons**: Feather icons (check-circle, plus, trash-2, edit-2, filter, bar-chart-2, user, shopping-bag)

**Category Icons & Colors**:
- Produce: leaf icon, light green (#D1FAE5 / dark: #065F46)
- Dairy: droplet icon, light blue (#DBEAFE / dark: #1E3A8A)
- Meat: package icon, light red (#FEE2E2 / dark: #7F1D1D)
- Bakery: coffee icon, light orange (#FED7AA / dark: #7C2D12)
- Pantry: archive icon, light yellow (#FEF3C7 / dark: #713F12)
- Frozen: thermometer icon, light cyan (#CFFAFE / dark: #164E63)
- Beverages: cup icon, light purple (#E9D5FF / dark: #581C87)
- Other: grid icon, light gray (#F3F4F6 / dark: #374151)

### Interaction Design
**Animations**:
- Checkbox toggle: Spring animation (duration: 300ms, damping: 0.7) + haptic medium impact
- Card press: Scale to 0.97, duration 150ms
- List item add: Slide in from top with fade (duration: 400ms)
- Delete: Swipe with rubber band, then fade out (duration: 300ms)
- Category collapse: Smooth height transition (duration: 250ms)

**Touch Feedback**:
- All touchables: 44x44pt minimum
- Cards: Opacity 0.9 when pressed
- Buttons: Subtle scale (0.95) + opacity (0.8)
- FAB: Scale pulse on press (1.0 → 0.92 → 1.0)

**Micro-interactions**:
- Pull-to-refresh: Custom spinner with shopping bag icon rotation
- Loading states: Skeleton screens with shimmer gradient
- Success feedback: Checkmark animation + haptic notification success
- Error states: Shake animation + haptic notification error

### Accessibility
- VoiceOver labels: "Mark [item] as purchased", "Edit [item]", "Delete [item]"
- Color contrast: WCAG AAA compliant (7:1 for text)
- Dynamic type support: Scale fonts with system settings
- Reduce motion: Disable spring animations, use fade/opacity only
- Dark mode: Automatic based on system with manual override