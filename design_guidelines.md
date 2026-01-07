# Grocery Shopping List - Design Guidelines

## Architecture Decisions

### Authentication
**Auth Already Implemented**: The app uses Supabase authentication with existing user accounts. No additional auth screens needed for this feature. All grocery list data is user-specific via Row Level Security (RLS).

### Navigation
**Tab Navigation (Recommended)**:
- Add "Grocery" tab to existing bottom tab bar
- Position: Between existing tabs (likely 3rd or 4th position)
- Tab icon: Shopping basket/cart icon from Feather icons
- Tab label: "Grocery"

**Alternative (If Dashboard Exists)**:
- Add card/button on dashboard screen linking to Grocery List
- Use stack navigation to push grocery list screen

---

## Screen Specifications

### 1. Grocery List Screen (Main)
**Purpose**: Display all grocery items; primary CRUD interface

**Layout**:
- **Header**: 
  - Transparent background
  - Title: "Grocery List"
  - Right button: "+" icon (Add Item)
  - Optional search bar below title for filtering items
- **Main Content**:
  - FlatList (scrollable)
  - Group items by category with section headers
  - Show unpurchased items first, purchased items below with visual distinction
  - Empty state: Friendly illustration + "Add your first grocery item" message
- **Safe Area Insets**: 
  - Top: `headerHeight + Spacing.xl`
  - Bottom: `tabBarHeight + Spacing.xl`

**Components**:
- **Grocery Item Card**:
  - Left: Checkbox (unchecked = hollow circle, checked = filled with checkmark)
  - Center: Item name (bold), quantity + category (secondary text below)
  - Right: Chevron icon indicating tappable
  - Swipe-to-delete: Red background with trash icon revealed on left swipe
  - Purchased state: Strikethrough text, reduced opacity (0.5), checkbox filled
- **Section Headers**: Category labels (Produce, Dairy, Meat, etc.) with subtle divider
- **Floating Action Button** (if no header "+" button): Bottom-right corner with shadow

### 2. Add/Edit Item Modal
**Purpose**: Create or update grocery item details

**Layout**:
- **Modal Presentation**: Sheet modal (slides up from bottom, half-screen height)
- **Header**:
  - Title: "Add Item" or "Edit Item"
  - Left: "Cancel" text button
  - Right: "Save" text button (primary color, bold)
- **Form Fields** (scrollable):
  1. Item Name (text input, placeholder: "e.g., Apples")
  2. Quantity (number input, stepper buttons +/-, default: 1)
  3. Category (picker/dropdown: Produce, Dairy, Meat, Bakery, Pantry, Frozen, Beverages, Other)
- **Safe Area Insets**:
  - Top: `Spacing.xl`
  - Bottom: `insets.bottom + Spacing.xl`

**Interaction**:
- Auto-focus on Item Name field when modal opens
- "Save" button disabled until name is filled
- Tapping outside modal dismisses (with unsaved changes alert if edited)

### 3. Loading & Error States
- **Loading**: Skeleton loaders for list items (3-4 placeholder cards with shimmer effect)
- **Error**: Alert banner at top of screen with retry button
- **Optimistic Updates**: Immediately update UI when marking purchased/unpurchased, show subtle spinner if sync pending

---

## Design System

### Color Palette
- **Primary**: Fresh green (#10B981) - for checkboxes, CTAs, category tags
- **Background**: Light neutral (#F9FAFB) for screen, white (#FFFFFF) for cards
- **Text**: 
  - Primary: #1F2937
  - Secondary: #6B7280 (quantity, category)
  - Strikethrough (purchased): #9CA3AF
- **Accents**:
  - Delete Red: #EF4444
  - Category Tag: Soft pastels per category (e.g., Produce = light green, Dairy = light blue)
- **Borders**: #E5E7EB (subtle card separation)

### Typography
- **Item Name**: 16px, medium weight
- **Quantity/Category**: 14px, regular weight
- **Section Headers**: 12px, uppercase, bold, letter-spacing +0.5px
- **Modal Title**: 18px, semibold

### Visual Design
- **Icons**: Feather icons from @expo/vector-icons
  - Checkbox: circle → check-circle
  - Add: plus
  - Delete: trash-2
  - Edit: edit-2
- **Cards**:
  - Background: White
  - Border radius: 12px
  - Border: 1px solid #E5E7EB
  - Padding: 16px
  - Margin between cards: 8px
- **Floating Action Button** (if used):
  - Size: 56px circle
  - Background: Primary color
  - Icon: plus (white)
  - Shadow: `shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.10, shadowRadius: 2`

### Interaction Design
- **Checkbox Toggle**: Haptic feedback on toggle, smooth scale animation (0.9 → 1.0)
- **Swipe-to-Delete**: 
  - Swipe threshold: 25% of card width
  - Red background appears progressively
  - Confirmation alert before actual deletion: "Delete [item name]?"
- **Purchased State Transition**: Smooth opacity fade (1.0 → 0.5), strikethrough animation
- **Pull-to-Refresh**: Standard iOS/Android refresh control
- **Press States**: 
  - Cards: Slight scale down (0.98) + opacity (0.8) when pressed
  - Buttons: Opacity 0.7 when pressed

### Category Visual Tags
Each category gets a small colored pill next to quantity:
- **Produce**: Light green (#D1FAE5)
- **Dairy**: Light blue (#DBEAFE)
- **Meat**: Light red (#FEE2E2)
- **Bakery**: Light orange (#FED7AA)
- **Pantry**: Light yellow (#FEF3C7)
- **Frozen**: Light cyan (#CFFAFE)
- **Beverages**: Light purple (#E9D5FF)
- **Other**: Light gray (#F3F4F6)

---

## Accessibility
- **VoiceOver/TalkBack**: Label checkboxes as "Mark [item] as purchased" / "Unmark [item]"
- **Touch Targets**: Minimum 44x44pt for checkboxes and swipe area
- **Color Contrast**: Text passes WCAG AA (4.5:1 minimum)
- **Keyboard Navigation** (if applicable): Tab through form fields in modal