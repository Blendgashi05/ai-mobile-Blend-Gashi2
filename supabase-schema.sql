-- Supabase SQL Schema for Grocery Shopping List
-- Run this in your Supabase SQL Editor

-- ============================================
-- PART 1: GROCERY ITEMS TABLE
-- ============================================

-- Create the grocery_items table
CREATE TABLE IF NOT EXISTS grocery_items (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
    category TEXT NOT NULL DEFAULT 'Other' CHECK (category IN ('Produce', 'Dairy', 'Meat', 'Bakery', 'Pantry', 'Frozen', 'Beverages', 'Other')),
    purchased BOOLEAN NOT NULL DEFAULT FALSE,
    store_name TEXT,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    image_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Migration: Add location and image columns if they don't exist (run separately if table already exists)
-- ALTER TABLE grocery_items ADD COLUMN IF NOT EXISTS store_name TEXT;
-- ALTER TABLE grocery_items ADD COLUMN IF NOT EXISTS latitude DOUBLE PRECISION;
-- ALTER TABLE grocery_items ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION;
-- ALTER TABLE grocery_items ADD COLUMN IF NOT EXISTS image_url TEXT;

-- Create index for faster queries by user
CREATE INDEX IF NOT EXISTS idx_grocery_items_user_id ON grocery_items(user_id);

-- Create index for sorting by purchased status and creation date
CREATE INDEX IF NOT EXISTS idx_grocery_items_sort ON grocery_items(user_id, purchased, created_at DESC);

-- Create index for category filtering
CREATE INDEX IF NOT EXISTS idx_grocery_items_category ON grocery_items(user_id, category);

-- Enable Row Level Security
ALTER TABLE grocery_items ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only see their own items
DROP POLICY IF EXISTS "Users can view own grocery items" ON grocery_items;
CREATE POLICY "Users can view own grocery items"
    ON grocery_items
    FOR SELECT
    USING (auth.uid() = user_id);

-- Policy: Users can insert their own items
DROP POLICY IF EXISTS "Users can insert own grocery items" ON grocery_items;
CREATE POLICY "Users can insert own grocery items"
    ON grocery_items
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own items
DROP POLICY IF EXISTS "Users can update own grocery items" ON grocery_items;
CREATE POLICY "Users can update own grocery items"
    ON grocery_items
    FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Policy: Users can delete their own items
DROP POLICY IF EXISTS "Users can delete own grocery items" ON grocery_items;
CREATE POLICY "Users can delete own grocery items"
    ON grocery_items
    FOR DELETE
    USING (auth.uid() = user_id);

-- ============================================
-- PART 2: PROFILES TABLE (for user data and avatar)
-- ============================================

-- Create the profiles table
CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    display_name TEXT,
    avatar_path TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security on profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own profile
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
CREATE POLICY "Users can view own profile"
    ON profiles
    FOR SELECT
    USING (auth.uid() = id);

-- Policy: Users can insert their own profile
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
CREATE POLICY "Users can insert own profile"
    ON profiles
    FOR INSERT
    WITH CHECK (auth.uid() = id);

-- Policy: Users can update their own profile
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile"
    ON profiles
    FOR UPDATE
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- ============================================
-- PART 3: TRIGGERS FOR UPDATED_AT
-- ============================================

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for grocery_items
DROP TRIGGER IF EXISTS update_grocery_items_updated_at ON grocery_items;
CREATE TRIGGER update_grocery_items_updated_at
    BEFORE UPDATE ON grocery_items
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Trigger for profiles
DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;
CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- PART 4: STORAGE BUCKETS FOR IMAGES
-- Run these statements one at a time if you get errors
-- ============================================

-- Create storage bucket for profile images (run in Supabase Dashboard > Storage if this fails)
-- INSERT INTO storage.buckets (id, name, public) VALUES ('profile-images', 'profile-images', false);

-- Create storage bucket for grocery item images (PUBLIC bucket for easy access)
-- INSERT INTO storage.buckets (id, name, public) VALUES ('grocery-images', 'grocery-images', true);

-- Or use the Supabase Dashboard to create these buckets:
-- 
-- BUCKET 1: profile-images
-- - Public bucket: OFF (private)
-- - File size limit: 5MB
-- - Allowed MIME types: image/jpeg, image/png, image/webp, image/gif
--
-- BUCKET 2: grocery-images
-- - Public bucket: ON (public) - so images can be displayed without auth
-- - File size limit: 10MB
-- - Allowed MIME types: image/jpeg, image/png, image/webp, image/gif

-- ============================================
-- PART 5: STORAGE POLICIES (Run after creating the bucket)
-- ============================================

-- Policy: Users can upload their own profile images
-- Path format: userId/filename.ext
DROP POLICY IF EXISTS "Users can upload own profile images" ON storage.objects;
CREATE POLICY "Users can upload own profile images"
    ON storage.objects
    FOR INSERT
    WITH CHECK (
        bucket_id = 'profile-images' 
        AND auth.uid()::text = (storage.foldername(name))[1]
    );

-- Policy: Users can update/replace their own profile images
DROP POLICY IF EXISTS "Users can update own profile images" ON storage.objects;
CREATE POLICY "Users can update own profile images"
    ON storage.objects
    FOR UPDATE
    USING (
        bucket_id = 'profile-images' 
        AND auth.uid()::text = (storage.foldername(name))[1]
    );

-- Policy: Users can delete their own profile images
DROP POLICY IF EXISTS "Users can delete own profile images" ON storage.objects;
CREATE POLICY "Users can delete own profile images"
    ON storage.objects
    FOR DELETE
    USING (
        bucket_id = 'profile-images' 
        AND auth.uid()::text = (storage.foldername(name))[1]
    );

-- Policy: Users can view their own profile images
DROP POLICY IF EXISTS "Users can view own profile images" ON storage.objects;
CREATE POLICY "Users can view own profile images"
    ON storage.objects
    FOR SELECT
    USING (
        bucket_id = 'profile-images' 
        AND auth.uid()::text = (storage.foldername(name))[1]
    );

-- ============================================
-- PART 6: STORAGE POLICIES FOR GROCERY IMAGES
-- ============================================

-- Policy: Users can upload their own grocery images
DROP POLICY IF EXISTS "Users can upload own grocery images" ON storage.objects;
CREATE POLICY "Users can upload own grocery images"
    ON storage.objects
    FOR INSERT
    WITH CHECK (
        bucket_id = 'grocery-images' 
        AND auth.uid()::text = (storage.foldername(name))[1]
    );

-- Policy: Users can delete their own grocery images
DROP POLICY IF EXISTS "Users can delete own grocery images" ON storage.objects;
CREATE POLICY "Users can delete own grocery images"
    ON storage.objects
    FOR DELETE
    USING (
        bucket_id = 'grocery-images' 
        AND auth.uid()::text = (storage.foldername(name))[1]
    );

-- Policy: Anyone can view grocery images (public bucket)
DROP POLICY IF EXISTS "Anyone can view grocery images" ON storage.objects;
CREATE POLICY "Anyone can view grocery images"
    ON storage.objects
    FOR SELECT
    USING (bucket_id = 'grocery-images');

-- ============================================
-- SETUP INSTRUCTIONS:
-- ============================================
-- 1. Go to your Supabase Dashboard
-- 2. Navigate to SQL Editor
-- 3. Create a new query and paste this entire file
-- 4. Run the query (it will skip existing tables/policies)
-- 5. Go to Storage and create these buckets:
--    
--    BUCKET 1: profile-images (for user avatars)
--    - Click "New bucket"
--    - Name: profile-images
--    - Public bucket: OFF (private)
--    - Click "Create bucket"
--    
--    BUCKET 2: grocery-images (for item photos/receipts)
--    - Click "New bucket"
--    - Name: grocery-images
--    - Public bucket: ON (public)
--    - Click "Create bucket"
--    
-- 6. The storage policies above will apply automatically
-- ============================================
