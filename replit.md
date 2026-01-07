# Replit.md

## Overview

This is a React Native/Expo mobile application with a Node.js Express backend. The app is a grocery shopping list manager that allows authenticated users to create, manage, and track grocery items. The project uses a monorepo structure with shared code between client and server, featuring Supabase for authentication and data storage, with Drizzle ORM for database schema management.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React Native with Expo SDK 54, targeting iOS, Android, and web platforms
- **Navigation**: React Navigation v7 with a nested navigator pattern:
  - Root Stack Navigator (handles modals like GroceryItemModal)
  - Main Tab Navigator (bottom tabs: Home, Grocery, AI, Profile)
  - Individual Stack Navigators per tab for screen hierarchy
- **State Management**: TanStack React Query for server state, React hooks for local state
- **Styling**: StyleSheet-based with a centralized theme system (`client/constants/theme.ts`) supporting light/dark modes
- **Animations**: React Native Reanimated for smooth UI animations
- **Path Aliases**: `@/` maps to `client/`, `@shared/` maps to `shared/`

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Server Entry**: `server/index.ts` with CORS handling for Replit domains
- **API Pattern**: RESTful routes prefixed with `/api` (registered in `server/routes.ts`)
- **Storage Layer**: Abstracted storage interface (`server/storage.ts`) with in-memory implementation (can be extended to use database)
- **AI Integration**: Replit AI Integrations with OpenAI for grocery insights and chat (`/api/grocery-insights`, `/api/grocery-chat`)

### Data Storage
- **Primary Database**: PostgreSQL via Supabase
- **ORM**: Drizzle ORM with schema defined in `shared/schema.ts`
- **Authentication**: Supabase Auth with email/password, session persistence via AsyncStorage
- **Row Level Security**: Grocery items are user-specific, enforced at database level

### Key Design Patterns
- **Shared Schema**: Database types and schemas in `shared/` directory are used by both client and server
- **Custom Hooks**: Business logic encapsulated in hooks (`useAuth`, `useGroceryItems`, `useTheme`, `useNotifications`)
- **Component Architecture**: Themed components (`ThemedText`, `ThemedView`, `Card`, `Button`) for consistent styling
- **Error Handling**: ErrorBoundary component with fallback UI and dev-mode debugging

## External Dependencies

### Supabase Integration
- **Purpose**: Authentication and database storage for grocery items
- **Configuration**: Environment variables `SUPABASE_URL` and `SUPABASE_ANON_KEY` loaded via `app.config.js`
- **Client Setup**: `client/lib/supabase.ts` creates the Supabase client with AsyncStorage for session persistence
- **Tables Used**: `grocery_items` with columns for id, user_id, name, quantity, category, purchased status, store_name, latitude, longitude, timestamps

### Database
- **Type**: PostgreSQL (connection via `DATABASE_URL` environment variable)
- **Migrations**: Managed by Drizzle Kit, output to `migrations/` directory
- **Schema Location**: `shared/schema.ts`

### Required Environment Variables
- `DATABASE_URL`: PostgreSQL connection string
- `SUPABASE_URL`: Supabase project URL
- `SUPABASE_ANON_KEY`: Supabase anonymous/public key
- `REPLIT_DEV_DOMAIN`: Auto-set by Replit for development
- `EXPO_PUBLIC_DOMAIN`: Set to server domain for API calls
- `AI_INTEGRATIONS_OPENAI_API_KEY`: Auto-configured by Replit AI Integrations
- `AI_INTEGRATIONS_OPENAI_BASE_URL`: Auto-configured by Replit AI Integrations

### Development Tools
- **Build**: Expo CLI for mobile, esbuild for server bundling
- **Type Checking**: TypeScript with strict mode
- **Linting**: ESLint with Expo config and Prettier integration
- **Database Commands**: `npm run db:push` to sync schema with database

### Features

#### Push Notifications
- **Implementation**: `client/hooks/useNotifications.ts` using expo-notifications
- **Trigger**: Notifications sent when items are marked as purchased
- **Permission Handling**: Graceful permission requests with fallback to Settings
- **Daily Reminders**: Scheduled notifications at user-configurable time (stored in AsyncStorage)
  - Toggle on/off in Profile > Preferences > Daily Shopping Reminder
  - Custom time picker with hour, minute, and AM/PM selection
  - Uses `Notifications.SchedulableTriggerInputTypes.DAILY` for recurring schedule

#### Location Tracking
- **Component**: `client/components/LocationPicker.tsx` for selecting store locations
- **Map Integration**: react-native-maps (native only, shows fallback on web)
- **Location Service**: expo-location for getting current position
- **Data Storage**: store_name, latitude, longitude saved to Supabase with each grocery item

#### Photo/Receipt Attachments
- **Component**: `client/components/ImageAttachment.tsx` for image capture and selection
- **Image Picker**: expo-image-picker for camera and photo library access
- **Storage**: Supabase Storage in 'grocery-images' bucket (public)
- **Display**: Thumbnails shown on grocery list items with image badges
- **Platform**: Works on iOS/Android via Expo Go; web shows helpful fallback message
- **Upload Functions**: `uploadGroceryImage` and `deleteGroceryImage` in `client/lib/supabase.ts`

#### Database Migration Required
To enable all features, run these SQL commands in Supabase SQL Editor:
```sql
ALTER TABLE grocery_items ADD COLUMN IF NOT EXISTS store_name TEXT;
ALTER TABLE grocery_items ADD COLUMN IF NOT EXISTS latitude DOUBLE PRECISION;
ALTER TABLE grocery_items ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION;
ALTER TABLE grocery_items ADD COLUMN IF NOT EXISTS image_url TEXT;
```

#### Supabase Storage Setup
Create these storage buckets in Supabase Dashboard > Storage:
1. **profile-images** (private) - for user avatars
2. **grocery-images** (public) - for item photos/receipts