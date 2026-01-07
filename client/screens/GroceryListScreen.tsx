import React, { useCallback, useState } from "react";
import {
  View,
  FlatList,
  StyleSheet,
  RefreshControl,
  Pressable,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  runOnJS,
} from "react-native-reanimated";
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { useGroceryItems } from "@/hooks/useGroceryItems";
import { GroceryItem, CATEGORY_COLORS, GroceryCategory } from "@/lib/supabase";
import { Spacing, BorderRadius } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface GroceryItemCardProps {
  item: GroceryItem;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

function GroceryItemCard({
  item,
  onToggle,
  onEdit,
  onDelete,
}: GroceryItemCardProps) {
  const { theme } = useTheme();
  const translateX = useSharedValue(0);
  const scale = useSharedValue(1);

  const handleDelete = useCallback(() => {
    Alert.alert("Delete Item", `Delete "${item.name}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: onDelete,
      },
    ]);
  }, [item.name, onDelete]);

  const panGesture = Gesture.Pan()
    .activeOffsetX([-10, 10])
    .onUpdate((e) => {
      if (e.translationX < 0) {
        translateX.value = Math.max(e.translationX, -100);
      }
    })
    .onEnd((e) => {
      if (e.translationX < -50) {
        translateX.value = withSpring(-80, { damping: 20, stiffness: 200 });
      } else {
        translateX.value = withSpring(0, { damping: 20, stiffness: 200 });
      }
    });

  const tapGesture = Gesture.Tap().onEnd(() => {
    if (translateX.value < -40) {
      runOnJS(handleDelete)();
    }
  });

  const animatedCardStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }, { scale: scale.value }],
  }));

  const animatedDeleteStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, Math.abs(translateX.value) / 80),
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.98, { damping: 15, stiffness: 150 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 150 });
  };

  const handleToggle = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onToggle();
  };

  const categoryColor = CATEGORY_COLORS[item.category as GroceryCategory];

  return (
    <View style={styles.cardContainer}>
      <Animated.View style={[styles.deleteBackground, animatedDeleteStyle]}>
        <Feather name="trash-2" size={24} color="#FFFFFF" />
      </Animated.View>
      <GestureDetector gesture={Gesture.Race(panGesture, tapGesture)}>
        <AnimatedPressable
          onPress={onEdit}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          style={[
            styles.card,
            { backgroundColor: theme.backgroundDefault },
            animatedCardStyle,
          ]}
        >
          <Pressable
            onPress={handleToggle}
            hitSlop={8}
            style={styles.checkboxContainer}
          >
            <View
              style={[
                styles.checkbox,
                {
                  borderColor: item.purchased ? "#10B981" : "#9CA3AF",
                  backgroundColor: item.purchased ? "#10B981" : "transparent",
                },
              ]}
            >
              {item.purchased ? (
                <Feather name="check" size={14} color="#FFFFFF" />
              ) : null}
            </View>
          </Pressable>

          <View style={styles.cardContent}>
            <ThemedText
              style={[
                styles.itemName,
                item.purchased && styles.purchasedText,
              ]}
            >
              {item.name}
            </ThemedText>
            <View style={styles.itemDetails}>
              <ThemedText style={styles.quantity}>Qty: {item.quantity}</ThemedText>
              <View style={[styles.categoryTag, { backgroundColor: categoryColor }]}>
                <ThemedText style={styles.categoryText}>{item.category}</ThemedText>
              </View>
            </View>
          </View>

          <Feather name="chevron-right" size={20} color="#9CA3AF" />
        </AnimatedPressable>
      </GestureDetector>
    </View>
  );
}

function EmptyState() {
  const { theme } = useTheme();

  return (
    <View style={styles.emptyState}>
      <View style={[styles.emptyIcon, { backgroundColor: theme.backgroundSecondary }]}>
        <Feather name="shopping-cart" size={48} color="#10B981" />
      </View>
      <ThemedText type="h4" style={styles.emptyTitle}>
        No grocery items yet
      </ThemedText>
      <ThemedText style={styles.emptySubtitle}>
        Tap the + button to add your first item
      </ThemedText>
    </View>
  );
}

export default function GroceryListScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const {
    items,
    loading,
    error,
    refreshing,
    refresh,
    togglePurchased,
    deleteItem,
  } = useGroceryItems();

  const handleEdit = useCallback(
    (item: GroceryItem) => {
      navigation.navigate("GroceryItemModal", { item });
    },
    [navigation]
  );

  const handleDelete = useCallback(
    async (id: string) => {
      try {
        await deleteItem(id);
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch (err) {
        Alert.alert("Error", "Failed to delete item");
      }
    },
    [deleteItem]
  );

  const handleToggle = useCallback(
    async (id: string) => {
      try {
        await togglePurchased(id);
      } catch (err) {
        Alert.alert("Error", "Failed to update item");
      }
    },
    [togglePurchased]
  );

  const renderItem = useCallback(
    ({ item }: { item: GroceryItem }) => (
      <GroceryItemCard
        item={item}
        onToggle={() => handleToggle(item.id)}
        onEdit={() => handleEdit(item)}
        onDelete={() => handleDelete(item.id)}
      />
    ),
    [handleToggle, handleEdit, handleDelete]
  );

  if (loading) {
    return (
      <View
        style={[
          styles.centered,
          {
            backgroundColor: theme.backgroundRoot,
            paddingTop: headerHeight,
          },
        ]}
      >
        <ActivityIndicator size="large" color="#10B981" />
      </View>
    );
  }

  if (error) {
    return (
      <View
        style={[
          styles.centered,
          {
            backgroundColor: theme.backgroundRoot,
            paddingTop: headerHeight,
          },
        ]}
      >
        <ThemedText style={styles.errorText}>{error}</ThemedText>
        <Pressable onPress={refresh} style={styles.retryButton}>
          <ThemedText style={styles.retryText}>Retry</ThemedText>
        </Pressable>
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <FlatList
        style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
        contentContainerStyle={{
          paddingTop: headerHeight + Spacing.xl,
          paddingBottom: tabBarHeight + Spacing.xl,
          paddingHorizontal: Spacing.lg,
          flexGrow: 1,
        }}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        data={items}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor="#10B981"
          />
        }
        ListEmptyComponent={EmptyState}
        ItemSeparatorComponent={() => <View style={{ height: Spacing.sm }} />}
      />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    color: "#EF4444",
    marginBottom: Spacing.lg,
  },
  retryButton: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    backgroundColor: "#10B981",
    borderRadius: BorderRadius.sm,
  },
  retryText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  cardContainer: {
    position: "relative",
  },
  deleteBackground: {
    position: "absolute",
    right: 0,
    top: 0,
    bottom: 0,
    width: 80,
    backgroundColor: "#EF4444",
    borderRadius: BorderRadius.sm,
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
  },
  checkboxContainer: {
    marginRight: Spacing.md,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
  },
  cardContent: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 4,
  },
  purchasedText: {
    textDecorationLine: "line-through",
    opacity: 0.5,
  },
  itemDetails: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  quantity: {
    fontSize: 14,
    opacity: 0.7,
  },
  categoryTag: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  categoryText: {
    fontSize: 12,
    color: "#1F2937",
    fontWeight: "500",
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
  },
  emptyIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  emptyTitle: {
    textAlign: "center",
    marginBottom: Spacing.sm,
  },
  emptySubtitle: {
    textAlign: "center",
    opacity: 0.7,
  },
});
