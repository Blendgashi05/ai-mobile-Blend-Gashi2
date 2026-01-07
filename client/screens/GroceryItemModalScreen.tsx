import React, { useState, useEffect, useRef } from "react";
import {
  View,
  StyleSheet,
  TextInput,
  Pressable,
  Alert,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { useTheme } from "@/hooks/useTheme";
import { useGroceryItems } from "@/hooks/useGroceryItems";
import {
  GroceryItem,
  GroceryCategory,
  GROCERY_CATEGORIES,
  CATEGORY_COLORS,
} from "@/lib/supabase";
import { Spacing, BorderRadius } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type GroceryItemModalRouteProp = RouteProp<
  RootStackParamList,
  "GroceryItemModal"
>;

export default function GroceryItemModalScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<GroceryItemModalRouteProp>();

  const { createItem, updateItem } = useGroceryItems();
  const existingItem = route.params?.item;
  const isEditing = !!existingItem;

  const [name, setName] = useState(existingItem?.name || "");
  const [quantity, setQuantity] = useState(existingItem?.quantity || 1);
  const [category, setCategory] = useState<GroceryCategory>(
    existingItem?.category || "Other"
  );
  const [saving, setSaving] = useState(false);

  const nameInputRef = useRef<TextInput>(null);

  useEffect(() => {
    setTimeout(() => {
      nameInputRef.current?.focus();
    }, 100);
  }, []);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert("Error", "Please enter an item name");
      return;
    }

    setSaving(true);
    try {
      if (isEditing && existingItem) {
        await updateItem(existingItem.id, {
          name: name.trim(),
          quantity,
          category,
        });
      } else {
        await createItem({
          name: name.trim(),
          quantity,
          category,
        });
      }
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      navigation.goBack();
    } catch (err) {
      Alert.alert("Error", "Failed to save item");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    navigation.goBack();
  };

  const incrementQuantity = () => {
    setQuantity((q) => q + 1);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const decrementQuantity = () => {
    if (quantity > 1) {
      setQuantity((q) => q - 1);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  return (
    <KeyboardAwareScrollViewCompat
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: Spacing.xl,
        paddingBottom: insets.bottom + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
    >
      <View style={styles.header}>
        <Pressable onPress={handleCancel} hitSlop={8}>
          <ThemedText style={styles.cancelText}>Cancel</ThemedText>
        </Pressable>
        <ThemedText type="h4">
          {isEditing ? "Edit Item" : "Add Item"}
        </ThemedText>
        <Pressable
          onPress={handleSave}
          disabled={saving || !name.trim()}
          hitSlop={8}
        >
          <ThemedText
            style={[
              styles.saveText,
              (!name.trim() || saving) && styles.disabledText,
            ]}
          >
            {saving ? "Saving..." : "Save"}
          </ThemedText>
        </Pressable>
      </View>

      <View style={styles.form}>
        <View style={styles.field}>
          <ThemedText style={styles.label}>Item Name</ThemedText>
          <TextInput
            ref={nameInputRef}
            style={[
              styles.input,
              {
                backgroundColor: theme.backgroundDefault,
                color: theme.text,
              },
            ]}
            value={name}
            onChangeText={setName}
            placeholder="e.g., Apples"
            placeholderTextColor="#9CA3AF"
            returnKeyType="done"
          />
        </View>

        <View style={styles.field}>
          <ThemedText style={styles.label}>Quantity</ThemedText>
          <View style={styles.quantityContainer}>
            <Pressable
              onPress={decrementQuantity}
              style={[
                styles.quantityButton,
                { backgroundColor: theme.backgroundDefault },
              ]}
            >
              <Feather name="minus" size={20} color={theme.text} />
            </Pressable>
            <View
              style={[
                styles.quantityDisplay,
                { backgroundColor: theme.backgroundDefault },
              ]}
            >
              <ThemedText style={styles.quantityText}>{quantity}</ThemedText>
            </View>
            <Pressable
              onPress={incrementQuantity}
              style={[
                styles.quantityButton,
                { backgroundColor: theme.backgroundDefault },
              ]}
            >
              <Feather name="plus" size={20} color={theme.text} />
            </Pressable>
          </View>
        </View>

        <View style={styles.field}>
          <ThemedText style={styles.label}>Category</ThemedText>
          <View style={styles.categoryGrid}>
            {GROCERY_CATEGORIES.map((cat) => (
              <Pressable
                key={cat}
                onPress={() => {
                  setCategory(cat);
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }}
                style={[
                  styles.categoryOption,
                  {
                    backgroundColor: CATEGORY_COLORS[cat],
                    borderColor:
                      category === cat ? "#10B981" : "transparent",
                    borderWidth: category === cat ? 2 : 0,
                  },
                ]}
              >
                <ThemedText
                  style={[
                    styles.categoryOptionText,
                    category === cat && styles.selectedCategoryText,
                  ]}
                >
                  {cat}
                </ThemedText>
              </Pressable>
            ))}
          </View>
        </View>
      </View>

      <Button onPress={handleSave} disabled={saving || !name.trim()}>
        {isEditing ? "Update Item" : "Add Item"}
      </Button>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing["2xl"],
  },
  cancelText: {
    fontSize: 16,
    color: "#6B7280",
  },
  saveText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#10B981",
  },
  disabledText: {
    opacity: 0.5,
  },
  form: {
    gap: Spacing.xl,
    marginBottom: Spacing["2xl"],
  },
  field: {
    gap: Spacing.sm,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    opacity: 0.7,
  },
  input: {
    height: Spacing.inputHeight,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.lg,
    fontSize: 16,
  },
  quantityContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  quantityButton: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.sm,
    justifyContent: "center",
    alignItems: "center",
  },
  quantityDisplay: {
    flex: 1,
    height: 48,
    borderRadius: BorderRadius.sm,
    justifyContent: "center",
    alignItems: "center",
  },
  quantityText: {
    fontSize: 20,
    fontWeight: "600",
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  categoryOption: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
  },
  categoryOptionText: {
    fontSize: 14,
    color: "#1F2937",
    fontWeight: "500",
  },
  selectedCategoryText: {
    fontWeight: "700",
  },
});
