import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import Constants from "expo-constants";

function getSupabaseConfig() {
  const extra = Constants.expoConfig?.extra || {};
  
  const url = extra.supabaseUrl || 
    (typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_SUPABASE_URL) || 
    "";
  const key = extra.supabaseAnonKey || 
    (typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_SUPABASE_ANON_KEY) || 
    "";
  
  return { url, key };
}

const { url: supabaseUrl, key: supabaseAnonKey } = getSupabaseConfig();

export const isSupabaseConfigured = !!(supabaseUrl && supabaseAnonKey);

let supabaseClient: SupabaseClient | null = null;

if (isSupabaseConfigured) {
  supabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  });
}

export const supabase = supabaseClient as SupabaseClient;

export type GroceryCategory =
  | "Produce"
  | "Dairy"
  | "Meat"
  | "Bakery"
  | "Pantry"
  | "Frozen"
  | "Beverages"
  | "Other";

export interface GroceryItem {
  id: string;
  user_id: string;
  name: string;
  quantity: number;
  category: GroceryCategory;
  purchased: boolean;
  store_name: string | null;
  latitude: number | null;
  longitude: number | null;
  image_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateGroceryItem {
  name: string;
  quantity: number;
  category: GroceryCategory;
  store_name?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  image_url?: string | null;
}

export interface UpdateGroceryItem {
  name?: string;
  quantity?: number;
  category?: GroceryCategory;
  purchased?: boolean;
  store_name?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  image_url?: string | null;
}

export const GROCERY_CATEGORIES: GroceryCategory[] = [
  "Produce",
  "Dairy",
  "Meat",
  "Bakery",
  "Pantry",
  "Frozen",
  "Beverages",
  "Other",
];

export const CATEGORY_COLORS: Record<GroceryCategory, string> = {
  Produce: "#D1FAE5",
  Dairy: "#DBEAFE",
  Meat: "#FEE2E2",
  Bakery: "#FED7AA",
  Pantry: "#FEF3C7",
  Frozen: "#CFFAFE",
  Beverages: "#E9D5FF",
  Other: "#F3F4F6",
};

export interface Profile {
  id: string;
  display_name: string | null;
  avatar_path: string | null;
  created_at: string;
  updated_at: string;
}

export interface UpdateProfile {
  display_name?: string | null;
  avatar_path?: string | null;
}

export async function uploadProfileImage(
  userId: string,
  uri: string
): Promise<{ path: string; error: Error | null }> {
  if (!supabase) {
    return { path: "", error: new Error("Supabase not configured") };
  }

  try {
    const fileExt = uri.split(".").pop()?.toLowerCase()?.split("?")[0] || "jpg";
    const fileName = `${Date.now()}.${fileExt}`;
    const filePath = `${userId}/${fileName}`;
    const contentType = `image/${fileExt === "jpg" ? "jpeg" : fileExt}`;

    const response = await fetch(uri);
    const arrayBuffer = await response.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);

    const { error } = await supabase.storage
      .from("profile-images")
      .upload(filePath, uint8Array, {
        contentType,
        upsert: true,
      });

    if (error) {
      console.error("Supabase storage error:", error);
      throw error;
    }

    return { path: filePath, error: null };
  } catch (err) {
    console.error("Upload profile image error:", err);
    return {
      path: "",
      error: err instanceof Error ? err : new Error("Upload failed"),
    };
  }
}

export async function getProfileImageUrl(
  avatarPath: string
): Promise<string | null> {
  if (!supabase || !avatarPath) return null;

  try {
    const { data, error } = await supabase.storage
      .from("profile-images")
      .createSignedUrl(avatarPath, 3600);

    if (error) throw error;
    return data?.signedUrl || null;
  } catch {
    return null;
  }
}

export async function deleteProfileImage(
  avatarPath: string
): Promise<{ error: Error | null }> {
  if (!supabase || !avatarPath) {
    return { error: new Error("Invalid path or Supabase not configured") };
  }

  try {
    const { error } = await supabase.storage
      .from("profile-images")
      .remove([avatarPath]);

    if (error) throw error;
    return { error: null };
  } catch (err) {
    return { error: err instanceof Error ? err : new Error("Delete failed") };
  }
}

export async function uploadGroceryImage(
  userId: string,
  uri: string,
  existingUrl?: string | null
): Promise<{ url: string; error: Error | null }> {
  if (!supabase) {
    return { url: "", error: new Error("Supabase not configured") };
  }

  try {
    if (existingUrl) {
      await deleteGroceryImage(existingUrl);
    }

    const fileExt = uri.split(".").pop()?.toLowerCase()?.split("?")[0] || "jpg";
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
    const filePath = `${userId}/${fileName}`;
    const contentType = `image/${fileExt === "jpg" ? "jpeg" : fileExt}`;

    const response = await fetch(uri);
    const arrayBuffer = await response.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);

    const { error } = await supabase.storage
      .from("grocery-images")
      .upload(filePath, uint8Array, {
        contentType,
        upsert: false,
      });

    if (error) {
      console.error("Supabase storage error:", error);
      throw error;
    }

    const { data: urlData } = supabase.storage
      .from("grocery-images")
      .getPublicUrl(filePath);

    return { url: urlData.publicUrl, error: null };
  } catch (err) {
    console.error("Upload grocery image error:", err);
    return {
      url: "",
      error: err instanceof Error ? err : new Error("Upload failed"),
    };
  }
}

export async function deleteGroceryImage(
  imageUrl: string
): Promise<{ error: Error | null }> {
  if (!supabase || !imageUrl) {
    return { error: null };
  }

  try {
    const urlParts = imageUrl.split("/grocery-images/");
    if (urlParts.length < 2) {
      return { error: null };
    }
    const rawPath = urlParts[1];
    const filePath = decodeURIComponent(rawPath.split("?")[0]);

    if (!filePath || !filePath.includes("/")) {
      return { error: null };
    }

    const { error } = await supabase.storage
      .from("grocery-images")
      .remove([filePath]);

    if (error) {
      console.error("Delete grocery image error:", error);
    }
    return { error: null };
  } catch (err) {
    console.error("Delete grocery image error:", err);
    return { error: null };
  }
}
