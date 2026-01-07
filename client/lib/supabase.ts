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
  created_at: string;
  updated_at: string;
}

export interface CreateGroceryItem {
  name: string;
  quantity: number;
  category: GroceryCategory;
}

export interface UpdateGroceryItem {
  name?: string;
  quantity?: number;
  category?: GroceryCategory;
  purchased?: boolean;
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
