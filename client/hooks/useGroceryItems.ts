import React, {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useState,
  ReactNode,
} from "react";
import {
  supabase,
  isSupabaseConfigured,
  GroceryItem,
  CreateGroceryItem,
  UpdateGroceryItem,
} from "@/lib/supabase";
import { useAuth } from "@/hooks/useAuth";

interface GroceryItemsContextType {
  items: GroceryItem[];
  loading: boolean;
  error: string | null;
  refreshing: boolean;
  refresh: () => Promise<void>;
  createItem: (item: CreateGroceryItem) => Promise<GroceryItem>;
  updateItem: (id: string, updates: UpdateGroceryItem) => Promise<GroceryItem>;
  togglePurchased: (id: string) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
}

const GroceryItemsContext = createContext<GroceryItemsContextType | null>(null);

export function GroceryItemsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<GroceryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchItems = useCallback(async () => {
    if (!user || !isSupabaseConfigured || !supabase) {
      setItems([]);
      setLoading(false);
      return;
    }

    try {
      setError(null);
      const { data, error: fetchError } = await supabase
        .from("grocery_items")
        .select("*")
        .eq("user_id", user.id)
        .order("purchased", { ascending: true })
        .order("created_at", { ascending: false });

      if (fetchError) throw fetchError;
      setItems(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch items");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await fetchItems();
  }, [fetchItems]);

  const createItem = useCallback(
    async (item: CreateGroceryItem) => {
      if (!user) throw new Error("Not authenticated");
      if (!supabase) throw new Error("Supabase not configured");

      const newItem: Partial<GroceryItem> = {
        ...item,
        user_id: user.id,
        purchased: false,
      };

      const optimisticItem: GroceryItem = {
        id: `temp-${Date.now()}`,
        user_id: user.id,
        name: item.name,
        quantity: item.quantity,
        category: item.category,
        purchased: false,
        store_name: item.store_name ?? null,
        latitude: item.latitude ?? null,
        longitude: item.longitude ?? null,
        image_url: item.image_url ?? null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      setItems((prev) => [optimisticItem, ...prev]);

      try {
        const { data, error } = await supabase
          .from("grocery_items")
          .insert(newItem)
          .select()
          .single();

        if (error) throw error;

        setItems((prev) =>
          prev.map((i) => (i.id === optimisticItem.id ? data : i))
        );
        return data;
      } catch (err) {
        setItems((prev) => prev.filter((i) => i.id !== optimisticItem.id));
        throw err;
      }
    },
    [user]
  );

  const updateItem = useCallback(
    async (id: string, updates: UpdateGroceryItem) => {
      if (!supabase) throw new Error("Supabase not configured");
      const originalItems = [...items];

      setItems((prev) =>
        prev.map((item) =>
          item.id === id
            ? { ...item, ...updates, updated_at: new Date().toISOString() }
            : item
        )
      );

      try {
        const { data, error } = await supabase
          .from("grocery_items")
          .update({ ...updates, updated_at: new Date().toISOString() })
          .eq("id", id)
          .select()
          .single();

        if (error) throw error;

        setItems((prev) => prev.map((item) => (item.id === id ? data : item)));
        return data;
      } catch (err) {
        setItems(originalItems);
        throw err;
      }
    },
    [items]
  );

  const togglePurchased = useCallback(
    async (id: string) => {
      const item = items.find((i) => i.id === id);
      if (!item) return;

      await updateItem(id, { purchased: !item.purchased });
    },
    [items, updateItem]
  );

  const deleteItem = useCallback(
    async (id: string) => {
      if (!supabase) throw new Error("Supabase not configured");
      const originalItems = [...items];

      setItems((prev) => prev.filter((item) => item.id !== id));

      try {
        const { error } = await supabase
          .from("grocery_items")
          .delete()
          .eq("id", id);

        if (error) throw error;
      } catch (err) {
        setItems(originalItems);
        throw err;
      }
    },
    [items]
  );

  return React.createElement(
    GroceryItemsContext.Provider,
    {
      value: {
        items,
        loading,
        error,
        refreshing,
        refresh,
        createItem,
        updateItem,
        togglePurchased,
        deleteItem,
      },
    },
    children
  );
}

export function useGroceryItems() {
  const context = useContext(GroceryItemsContext);
  if (!context) {
    throw new Error(
      "useGroceryItems must be used within a GroceryItemsProvider"
    );
  }
  return context;
}
