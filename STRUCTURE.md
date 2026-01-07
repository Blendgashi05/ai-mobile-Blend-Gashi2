# App Architecture & Structure

This document explains how the Grocery List App is built, from the user interface down to the database, and how all the pieces connect together.

## High-Level Architecture

```
User's Phone/Browser
        |
        v
   [Expo Go App]  <-- React Native mobile app
        |
        v
   [Replit Server]  <-- Express.js backend (port 5000)
        |
        +---> [Supabase] <-- Authentication & Database
        |
        +---> [OpenAI/Replit AI] <-- AI-powered insights
```

## How Data Flows

### 1. User Authentication
```
User enters email/password
        |
        v
Expo App sends credentials to Supabase Auth
        |
        v
Supabase verifies and returns session token
        |
        v
Token stored locally in AsyncStorage
        |
        v
User is logged in, can access their data
```

### 2. Grocery Item CRUD
```
User creates/edits item in app
        |
        v
React Query mutation sends data to Supabase
        |
        v
Supabase stores in PostgreSQL database
        |
        v
Row Level Security ensures user only sees their items
        |
        v
Data syncs back to app via React Query cache
```

### 3. AI Insights
```
User requests grocery insights
        |
        v
App sends request to Express backend (/api/grocery-insights)
        |
        v
Backend calls OpenAI via Replit AI Integrations
        |
        v
AI generates personalized tips
        |
        v
Response displayed in app
```

## Directory Structure

```
/
├── client/                    # React Native/Expo mobile app
│   ├── App.tsx               # Main app entry with providers
│   ├── index.js              # Expo entry point
│   │
│   ├── components/           # Reusable UI components
│   │   ├── Button.tsx        # Styled button component
│   │   ├── Card.tsx          # Card container with elevation
│   │   ├── ErrorBoundary.tsx # Crash recovery UI
│   │   ├── GroceryItemCard.tsx # Single grocery item display
│   │   ├── KeyboardAwareScrollView.tsx # Keyboard-safe scrolling
│   │   ├── LocationPicker.tsx # Map and location selection
│   │   ├── ThemedText.tsx    # Text with theme colors
│   │   └── ThemedView.tsx    # View with theme background
│   │
│   ├── constants/            # App-wide constants
│   │   └── theme.ts          # Colors, spacing, typography
│   │
│   ├── hooks/                # Custom React hooks
│   │   ├── useAuth.ts        # Authentication state & actions
│   │   ├── useGroceryItems.ts # Grocery CRUD operations
│   │   ├── useNotifications.ts # Push notification handling
│   │   ├── useScreenOptions.ts # Navigation header config
│   │   └── useTheme.ts       # Light/dark mode theming
│   │
│   ├── lib/                  # Utility libraries
│   │   ├── query-client.ts   # React Query configuration
│   │   └── supabase.ts       # Supabase client setup
│   │
│   ├── navigation/           # React Navigation structure
│   │   ├── RootStackNavigator.tsx # Root navigation container
│   │   ├── MainTabNavigator.tsx   # Bottom tab bar
│   │   └── [Tab]StackNavigator.tsx # Per-tab screen stacks
│   │
│   └── screens/              # App screens
│       ├── HomeScreen.tsx    # Welcome dashboard
│       ├── GroceryListScreen.tsx # Main grocery list
│       ├── GroceryItemModalScreen.tsx # Add/edit item form
│       ├── AIInsightsScreen.tsx # AI chat and tips
│       ├── ProfileScreen.tsx # User settings & preferences
│       ├── LoginScreen.tsx   # Sign in form
│       └── SignUpScreen.tsx  # Registration form
│
├── server/                   # Express.js backend
│   ├── index.ts             # Server entry point (port 5000)
│   ├── routes.ts            # API route definitions
│   ├── storage.ts           # Data storage interface
│   └── templates/
│       └── landing-page.html # Static landing page
│
├── shared/                   # Code shared between client/server
│   └── schema.ts            # Database schema (Drizzle ORM)
│
├── migrations/              # Database migration files
│
├── scripts/                 # Build and deployment scripts
│
├── app.json                 # Expo configuration
├── app.config.js            # Dynamic Expo config
├── package.json             # Dependencies and scripts
├── tsconfig.json            # TypeScript configuration
├── drizzle.config.ts        # Drizzle ORM configuration
└── replit.md                # Project documentation
```

## Key Technologies

### Frontend (client/)

| Technology | Purpose |
|------------|---------|
| React Native | Cross-platform mobile framework |
| Expo SDK 54 | Development tools and native APIs |
| React Navigation 7 | Screen navigation and routing |
| TanStack React Query | Server state management and caching |
| React Native Reanimated | Smooth animations |
| expo-notifications | Push notifications |
| expo-location | GPS and location services |
| react-native-maps | Map display (native only) |

### Backend (server/)

| Technology | Purpose |
|------------|---------|
| Express.js | HTTP server framework |
| TypeScript | Type-safe JavaScript |
| OpenAI (via Replit) | AI-powered features |

### Database & Auth

| Technology | Purpose |
|------------|---------|
| Supabase | Authentication and PostgreSQL hosting |
| Drizzle ORM | Type-safe database queries |
| AsyncStorage | Local data persistence |

## Database Schema

### grocery_items Table

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Unique identifier (primary key) |
| user_id | UUID | Owner's user ID (foreign key) |
| name | TEXT | Item name (required) |
| quantity | TEXT | Amount needed (optional) |
| category | TEXT | Item category (optional) |
| purchased | BOOLEAN | Whether item is bought |
| store_name | TEXT | Store name (optional) |
| latitude | DOUBLE | Store location lat (optional) |
| longitude | DOUBLE | Store location lng (optional) |
| created_at | TIMESTAMP | When item was created |
| updated_at | TIMESTAMP | Last modification time |

### Row Level Security

Supabase enforces that users can only access their own items:
- SELECT: `auth.uid() = user_id`
- INSERT: `auth.uid() = user_id`
- UPDATE: `auth.uid() = user_id`
- DELETE: `auth.uid() = user_id`

## Environment Configuration

### Replit Environment Variables

| Variable | Source | Purpose |
|----------|--------|---------|
| DATABASE_URL | Replit DB | PostgreSQL connection |
| SUPABASE_URL | Supabase | API endpoint |
| SUPABASE_ANON_KEY | Supabase | Public API key |
| REPLIT_DEV_DOMAIN | Replit | Development domain |
| EXPO_PUBLIC_DOMAIN | Replit | Frontend API URL |
| AI_INTEGRATIONS_OPENAI_API_KEY | Replit | AI access (auto-configured) |
| AI_INTEGRATIONS_OPENAI_BASE_URL | Replit | AI endpoint (auto-configured) |

## How Services Connect

### Supabase Integration

1. **Setup**: Client configured in `client/lib/supabase.ts`
2. **Auth**: Uses `@supabase/supabase-js` for email/password auth
3. **Sessions**: Persisted in AsyncStorage for auto-login
4. **Queries**: Direct database access with Row Level Security

### Replit AI Integration

1. **Setup**: Auto-configured via Replit AI Integrations
2. **Backend Routes**: `/api/grocery-insights` and `/api/grocery-chat`
3. **Model**: Uses `gpt-4.1-mini` for cost-effective AI
4. **No Key Management**: Replit handles API keys automatically

### Expo Go Connection

1. **Development**: Metro bundler runs on port 8081
2. **QR Code**: Expo generates QR linking to dev server
3. **Hot Reload**: Code changes appear instantly
4. **Native APIs**: Location, notifications, haptics work via Expo Go

## Build & Deployment

### Development
```bash
npm run dev          # Start both server and Expo
npm run server:dev   # Start Express server only
npm run expo:dev     # Start Expo dev server only
```

### Database
```bash
npm run db:push      # Sync schema to database
npm run db:studio    # Open Drizzle Studio
```

### Production
- Server runs on port 5000 (Express)
- Expo bundles static JS for mobile deployment
- Uses Replit's static deployment for web version
