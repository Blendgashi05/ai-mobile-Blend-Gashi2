import React, { useState, useEffect, useRef } from "react";
import {
  View,
  StyleSheet,
  TextInput,
  Pressable,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  FadeIn,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { LocationPicker } from "@/components/LocationPicker";
import { ImageAttachment } from "@/components/ImageAttachment";
import { useTheme } from "@/hooks/useTheme";
import { useGroceryItems } from "@/hooks/useGroceryItems";
import {
  GroceryCategory,
  GROCERY_CATEGORIES,
} from "@/lib/supabase";
import { Spacing, BorderRadius, CategoryColors, CategoryIcons } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type GroceryItemModalRouteProp = RouteProp<RootStackParamList, "GroceryItemModal">;

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function QuantityStepper({
  value,
  onChange,
  theme,
}: {
  value: number;
  onChange: (v: number) => void;
  theme: any;
}) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = (delta: number) => {
    const newValue = Math.max(1, value + delta);
    if (newValue !== value) {
      onChange(newValue);
      scale.value = withSpring(1.1, { damping: 8 });
      setTimeout(() => {
        scale.value = withSpring(1, { damping: 8 });
      }, 100);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  return (
    <View style={styles.quantityContainer}>
      <Pressable
        onPress={() => handlePress(-1)}
        style={[styles.quantityButton, { backgroundColor: theme.backgroundSecondary }]}
      >
        <Feather name="minus" size={22} color={value <= 1 ? theme.textSecondary : theme.text} />
      </Pressable>

      <Animated.View
        style={[
          styles.quantityDisplay,
          { backgroundColor: theme.backgroundDefault },
          animatedStyle,
        ]}
      >
        <ThemedText style={styles.quantityText}>{value}</ThemedText>
      </Animated.View>

      <Pressable
        onPress={() => handlePress(1)}
        style={[styles.quantityButton, { backgroundColor: theme.backgroundSecondary }]}
      >
        <Feather name="plus" size={22} color={theme.text} />
      </Pressable>
    </View>
  );
}

function CategoryPicker({
  value,
  onChange,
  theme,
  isDark,
}: {
  value: GroceryCategory;
  onChange: (cat: GroceryCategory) => void;
  theme: any;
  isDark: boolean;
}) {
  return (
    <View style={styles.categoryGrid}>
      {GROCERY_CATEGORIES.map((cat, index) => {
        const isSelected = value === cat;
        const catColor = CategoryColors[cat];
        const bgColor = isDark ? catColor.dark : catColor.light;
        const iconName = CategoryIcons[cat] || "grid";

        return (
          <AnimatedPressable
            key={cat}
            entering={FadeIn.duration(200).delay(index * 30)}
            onPress={() => {
              onChange(cat);
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            }}
            style={[
              styles.categoryOption,
              {
                backgroundColor: bgColor,
                borderColor: isSelected ? theme.primary : "transparent",
                borderWidth: isSelected ? 2.5 : 0,
              },
            ]}
          >
            <Feather
              name={iconName as keyof typeof Feather.glyphMap}
              size={18}
              color={isDark ? "#FFFFFF" : "#374151"}
              style={styles.categoryIcon}
            />
            <ThemedText
              style={[
                styles.categoryOptionText,
                { color: isDark ? "#FFFFFF" : "#374151" },
                isSelected && styles.selectedCategoryText,
              ]}
            >
              {cat}
            </ThemedText>
            {isSelected ? (
              <View style={[styles.checkBadge, { backgroundColor: theme.primary }]}>
                <Feather name="check" size={10} color="#FFFFFF" />
              </View>
            ) : null}
          </AnimatedPressable>
        );
      })}
    </View>
  );
}

export default function GroceryItemModalScreen() {
  const insets = useSafeAreaInsets();
  const { theme, isDark } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<GroceryItemModalRouteProp>();

  const { createItem, updateItem } = useGroceryItems();
  const existingItem = route.params?.item;
  const isEditing = !!existingItem;

  const [name, setName] = useState(existingItem?.name || "");
  const [quantity, setQuantity] = useState(existingItem?.quantity || 1);
  const [category, setCategory] = useState<GroceryCategory>(
    existingItem?.category || "Other"
  );
  const [location, setLocation] = useState({
    store_name: existingItem?.store_name ?? null,
    latitude: existingItem?.latitude ?? null,
    longitude: existingItem?.longitude ?? null,
  });
  const [imageUrl, setImageUrl] = useState<string | null>(existingItem?.image_url ?? null);
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  const nameInputRef = useRef<TextInput>(null);

  useEffect(() => {
    setTimeout(() => {
      nameInputRef.current?.focus();
    }, 100);
  }, []);

  useEffect(() => {
    if (isEditing && existingItem) {
      const changed =
        name !== existingItem.name ||
        quantity !== existingItem.quantity ||
        category !== existingItem.category ||
        location.store_name !== existingItem.store_name ||
        location.latitude !== existingItem.latitude ||
        location.longitude !== existingItem.longitude ||
        imageUrl !== existingItem.image_url;
      setHasChanges(changed);
    } else {
      setHasChanges(name.trim().length > 0);
    }
  }, [name, quantity, category, location, imageUrl, existingItem, isEditing]);

  const handleSave = async () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      Alert.alert("Missing Name", "Please enter a name for this item");
      nameInputRef.current?.focus();
      return;
    }

    if (trimmedName.length > 100) {
      Alert.alert("Name Too Long", "Item name must be less than 100 characters");
      return;
    }

    setSaving(true);
    try {
      if (isEditing && existingItem) {
        await updateItem(existingItem.id, {
          name: trimmedName,
          quantity,
          category,
          store_name: location.store_name,
          latitude: location.latitude,
          longitude: location.longitude,
          image_url: imageUrl,
        });
      } else {
        await createItem({
          name: trimmedName,
          quantity,
          category,
          store_name: location.store_name,
          latitude: location.latitude,
          longitude: location.longitude,
          image_url: imageUrl,
        });
      }
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      navigation.goBack();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to save item";
      Alert.alert("Error", message);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (hasChanges && !isEditing) {
      Alert.alert(
        "Discard Changes?",
        "You have unsaved changes. Are you sure you want to discard them?",
        [
          { text: "Keep Editing", style: "cancel" },
          { text: "Discard", style: "destructive", onPress: () => navigation.goBack() },
        ]
      );
    } else {
      navigation.goBack();
    }
  };

  const canSave = name.trim().length > 0 && !saving;

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <View style={[styles.dragIndicator, { backgroundColor: theme.textSecondary }]} />

      <View style={styles.header}>
        <Pressable onPress={handleCancel} hitSlop={12} style={styles.headerButton}>
          <Feather name="x" size={22} color={theme.textSecondary} />
        </Pressable>
        <ThemedText type="h4">
          {isEditing ? "Edit Item" : "New Item"}
        </ThemedText>
        <Pressable
          onPress={handleSave}
          disabled={!canSave}
          hitSlop={12}
          style={styles.headerButton}
        >
          <ThemedText
            style={[
              styles.saveText,
              { color: theme.primary },
              !canSave && styles.disabledText,
            ]}
          >
            {saving ? "Saving..." : "Save"}
          </ThemedText>
        </Pressable>
      </View>

      <KeyboardAwareScrollViewCompat
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: Spacing.lg,
          paddingBottom: insets.bottom + Spacing.xl,
        }}
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View entering={FadeIn.duration(300).delay(100)} style={styles.form}>
          <View style={styles.field}>
            <ThemedText style={[styles.label, { color: theme.textSecondary }]}>
              Item Name
            </ThemedText>
            <TextInput
              ref={nameInputRef}
              style={[
                styles.input,
                {
                  backgroundColor: theme.backgroundDefault,
                  color: theme.text,
                  borderColor: theme.border,
                },
              ]}
              value={name}
              onChangeText={setName}
              placeholder="e.g., Organic Apples"
              placeholderTextColor={theme.textSecondary}
              returnKeyType="done"
              maxLength={100}
              autoCapitalize="words"
            />
            <ThemedText style={[styles.charCount, { color: theme.textSecondary }]}>
              {name.length}/100
            </ThemedText>
          </View>

          <View style={styles.field}>
            <ThemedText style={[styles.label, { color: theme.textSecondary }]}>
              Quantity
            </ThemedText>
            <QuantityStepper value={quantity} onChange={setQuantity} theme={theme} />
          </View>

          <View style={styles.field}>
            <ThemedText style={[styles.label, { color: theme.textSecondary }]}>
              Category
            </ThemedText>
            <CategoryPicker
              value={category}
              onChange={setCategory}
              theme={theme}
              isDark={isDark}
            />
          </View>

          <View style={styles.field}>
            <ThemedText style={[styles.label, { color: theme.textSecondary }]}>
              Store Location
            </ThemedText>
            <LocationPicker
              value={location}
              onChange={setLocation}
            />
          </View>

          <View style={styles.field}>
            <ThemedText style={[styles.label, { color: theme.textSecondary }]}>
              Photo / Receipt
            </ThemedText>
            <ImageAttachment
              value={imageUrl}
              onChange={setImageUrl}
            />
          </View>
        </Animated.View>

        <Button onPress={handleSave} disabled={!canSave} style={styles.saveButton}>
          {isEditing ? "Update Item" : "Add to List"}
        </Button>
      </KeyboardAwareScrollViewCompat>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  dragIndicator: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginTop: Spacing.sm,
    opacity: 0.4,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
  },
  headerButton: {
    minWidth: 60,
  },
  saveText: {
    fontSize: 16,
    fontWeight: "600",
    textAlign: "right",
  },
  disabledText: {
    opacity: 0.4,
  },
  form: {
    gap: Spacing["2xl"],
    marginTop: Spacing.md,
  },
  field: {
    gap: Spacing.sm,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  input: {
    height: Spacing.inputHeight,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.lg,
    fontSize: 17,
    borderWidth: 1,
  },
  charCount: {
    fontSize: 12,
    textAlign: "right",
  },
  quantityContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  quantityButton: {
    width: 52,
    height: 52,
    borderRadius: BorderRadius.md,
    justifyContent: "center",
    alignItems: "center",
  },
  quantityDisplay: {
    flex: 1,
    height: 52,
    borderRadius: BorderRadius.md,
    justifyContent: "center",
    alignItems: "center",
  },
  quantityText: {
    fontSize: 24,
    fontWeight: "700",
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  categoryOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    minWidth: "30%",
  },
  categoryIcon: {
    marginRight: Spacing.xs,
  },
  categoryOptionText: {
    fontSize: 14,
    fontWeight: "500",
  },
  selectedCategoryText: {
    fontWeight: "700",
  },
  checkBadge: {
    width: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: "auto",
  },
  saveButton: {
    marginTop: Spacing["2xl"],
  },
});
