import React, { useCallback, useState, useMemo } from "react";
import {
  View,
  SectionList,
  StyleSheet,
  RefreshControl,
  Pressable,
  Alert,
  ActivityIndicator,
  TextInput,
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
  withTiming,
  runOnJS,
  FadeIn,
  FadeOut,
  Layout,
} from "react-native-reanimated";
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import * as Haptics from "expo-haptics";

import { Image } from "expo-image";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { useGroceryItems } from "@/hooks/useGroceryItems";
import { useNotifications } from "@/hooks/useNotifications";
import { GroceryItem, GroceryCategory, GROCERY_CATEGORIES } from "@/lib/supabase";
import { Spacing, BorderRadius, CategoryColors, CategoryIcons } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type SortOption = "name" | "category" | "date";

interface GroceryItemCardProps {
  item: GroceryItem;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  isDark: boolean;
}

function GroceryItemCard({
  item,
  onToggle,
  onEdit,
  onDelete,
  isDark,
}: GroceryItemCardProps) {
  const { theme } = useTheme();
  const translateX = useSharedValue(0);
  const scale = useSharedValue(1);
  const checkScale = useSharedValue(item.purchased ? 1 : 0);

  const handleDelete = useCallback(() => {
    Alert.alert("Delete Item", `Remove "${item.name}" from your list?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: onDelete,
      },
    ]);
  }, [item.name, onDelete]);

  const panGesture = Gesture.Pan()
    .activeOffsetX([-15, 15])
    .onUpdate((e) => {
      if (e.translationX < 0) {
        translateX.value = Math.max(e.translationX, -100);
      }
    })
    .onEnd((e) => {
      if (e.translationX < -60) {
        translateX.value = withSpring(-85, { damping: 18, stiffness: 180 });
      } else {
        translateX.value = withSpring(0, { damping: 18, stiffness: 180 });
      }
    });

  const tapGesture = Gesture.Tap().onEnd(() => {
    if (translateX.value < -50) {
      runOnJS(handleDelete)();
    }
  });

  const animatedCardStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }, { scale: scale.value }],
  }));

  const animatedDeleteStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, Math.abs(translateX.value) / 85),
    transform: [{ scale: 0.9 + (Math.abs(translateX.value) / 850) }],
  }));

  const animatedCheckStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
    opacity: checkScale.value,
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.97, { damping: 15, stiffness: 200 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 200 });
  };

  const handleToggle = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    checkScale.value = withSpring(item.purchased ? 0 : 1, { damping: 12 });
    onToggle();
  };

  const catColor = CategoryColors[item.category as GroceryCategory];
  const categoryBg = isDark ? catColor?.dark : catColor?.light;

  return (
    <Animated.View
      style={styles.cardContainer}
      entering={FadeIn.duration(300)}
      exiting={FadeOut.duration(200)}
      layout={Layout.springify()}
    >
      <Animated.View style={[styles.deleteBackground, animatedDeleteStyle]}>
        <Feather name="trash-2" size={22} color="#FFFFFF" />
        <ThemedText style={styles.deleteText}>Delete</ThemedText>
      </Animated.View>
      <GestureDetector gesture={Gesture.Race(panGesture, tapGesture)}>
        <AnimatedPressable
          onPress={onEdit}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          style={[
            styles.card,
            { backgroundColor: theme.backgroundDefault },
            item.purchased && styles.purchasedCard,
            animatedCardStyle,
          ]}
        >
          <Pressable
            onPress={handleToggle}
            hitSlop={12}
            style={styles.checkboxContainer}
          >
            <View
              style={[
                styles.checkbox,
                {
                  borderColor: item.purchased ? theme.primary : theme.textSecondary,
                  backgroundColor: item.purchased ? theme.primary : "transparent",
                },
              ]}
            >
              <Animated.View style={animatedCheckStyle}>
                <Feather name="check" size={14} color="#FFFFFF" />
              </Animated.View>
            </View>
          </Pressable>

          <View style={styles.cardContent}>
            <ThemedText
              style={[
                styles.itemName,
                item.purchased && styles.purchasedText,
              ]}
              numberOfLines={1}
            >
              {item.name}
            </ThemedText>
            <View style={styles.itemDetails}>
              <View style={styles.quantityBadge}>
                <ThemedText style={[styles.quantityText, { color: theme.textSecondary }]}>
                  x{item.quantity}
                </ThemedText>
              </View>
              <View style={[styles.categoryTag, { backgroundColor: categoryBg || theme.backgroundSecondary }]}>
                <Feather
                  name={(CategoryIcons[item.category] || "grid") as keyof typeof Feather.glyphMap}
                  size={12}
                  color={isDark ? "#FFFFFF" : "#374151"}
                />
                <ThemedText style={[styles.categoryText, { color: isDark ? "#FFFFFF" : "#374151" }]}>
                  {item.category}
                </ThemedText>
              </View>
              {item.image_url ? (
                <View style={styles.imageBadge}>
                  <Feather name="image" size={12} color={theme.primary} />
                </View>
              ) : null}
            </View>
          </View>

          {item.image_url ? (
            <Image
              source={{ uri: item.image_url }}
              style={styles.thumbnail}
              contentFit="cover"
              transition={150}
            />
          ) : null}

          <Feather name="chevron-right" size={18} color={theme.textSecondary} />
        </AnimatedPressable>
      </GestureDetector>
    </Animated.View>
  );
}

function EmptyState({ hasFilter }: { hasFilter: boolean }) {
  const { theme } = useTheme();

  return (
    <View style={styles.emptyState}>
      <View style={[styles.emptyIcon, { backgroundColor: theme.primaryLight }]}>
        <Feather name={hasFilter ? "search" : "shopping-bag"} size={48} color={theme.primary} />
      </View>
      <ThemedText type="h4" style={styles.emptyTitle}>
        {hasFilter ? "No matching items" : "Your list is empty"}
      </ThemedText>
      <ThemedText style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
        {hasFilter
          ? "Try adjusting your search or filters"
          : "Tap the + button below to add your first item"}
      </ThemedText>
    </View>
  );
}

interface SectionHeaderProps {
  title: string;
  count: number;
  isDark: boolean;
  isCollapsed: boolean;
  onToggle: () => void;
}

function SectionHeader({ title, count, isDark, isCollapsed, onToggle }: SectionHeaderProps) {
  const { theme } = useTheme();
  const catColor = CategoryColors[title as GroceryCategory];
  const bgColor = isDark ? catColor?.dark : catColor?.light;
  const rotation = useSharedValue(isCollapsed ? -90 : 0);

  React.useEffect(() => {
    rotation.value = withSpring(isCollapsed ? -90 : 0, { damping: 15, stiffness: 200 });
  }, [isCollapsed]);

  const animatedChevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  const handlePress = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onToggle();
  };

  return (
    <Pressable
      onPress={handlePress}
      style={[styles.sectionHeader, { backgroundColor: theme.backgroundRoot }]}
    >
      <View style={[styles.sectionDot, { backgroundColor: bgColor || theme.primary }]} />
      <ThemedText style={styles.sectionTitle}>{title}</ThemedText>
      <View style={[styles.sectionBadge, { backgroundColor: theme.backgroundSecondary }]}>
        <ThemedText style={[styles.sectionBadgeText, { color: theme.textSecondary }]}>
          {count}
        </ThemedText>
      </View>
      <Animated.View style={animatedChevronStyle}>
        <Feather name="chevron-down" size={16} color={theme.textSecondary} />
      </Animated.View>
    </Pressable>
  );
}

export default function GroceryListScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme, isDark } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<GroceryCategory | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>("category");
  const [showFilters, setShowFilters] = useState(false);
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});

  const {
    items,
    loading,
    error,
    refreshing,
    refresh,
    togglePurchased,
    deleteItem,
  } = useGroceryItems();

  const { sendPurchaseNotification } = useNotifications();

  const filteredAndSortedItems = useMemo(() => {
    let result = [...items];

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter((item) =>
        item.name.toLowerCase().includes(query)
      );
    }

    if (selectedCategory) {
      result = result.filter((item) => item.category === selectedCategory);
    }

    result.sort((a, b) => {
      if (a.purchased !== b.purchased) {
        return a.purchased ? 1 : -1;
      }

      switch (sortBy) {
        case "name":
          return a.name.localeCompare(b.name);
        case "date":
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case "category":
        default:
          return a.category.localeCompare(b.category);
      }
    });

    return result;
  }, [items, searchQuery, selectedCategory, sortBy]);

  const sections = useMemo(() => {
    if (sortBy !== "category") {
      const unpurchased = filteredAndSortedItems.filter((i) => !i.purchased);
      const purchased = filteredAndSortedItems.filter((i) => i.purchased);
      const result = [];
      if (unpurchased.length > 0) {
        result.push({
          title: "To Buy",
          data: collapsedSections["To Buy"] ? [] : unpurchased,
          fullCount: unpurchased.length,
        });
      }
      if (purchased.length > 0) {
        result.push({
          title: "Purchased",
          data: collapsedSections["Purchased"] ? [] : purchased,
          fullCount: purchased.length,
        });
      }
      return result;
    }

    const grouped: Record<string, GroceryItem[]> = {};
    filteredAndSortedItems.forEach((item) => {
      const key = item.purchased ? `${item.category} (Done)` : item.category;
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(item);
    });

    return Object.entries(grouped).map(([title, data]) => {
      const displayTitle = title.replace(" (Done)", "");
      return {
        title: displayTitle,
        data: collapsedSections[displayTitle] ? [] : data,
        fullCount: data.length,
        isPurchased: title.includes("(Done)"),
      };
    });
  }, [filteredAndSortedItems, sortBy, collapsedSections]);

  const toggleSection = useCallback((title: string) => {
    setCollapsedSections((prev) => ({
      ...prev,
      [title]: !prev[title],
    }));
  }, []);

  const hasActiveFilters = searchQuery.trim() || selectedCategory;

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
        Alert.alert("Error", "Failed to delete item. Please try again.");
      }
    },
    [deleteItem]
  );

  const handleToggle = useCallback(
    async (item: GroceryItem) => {
      try {
        await togglePurchased(item.id);
        if (!item.purchased) {
          await sendPurchaseNotification(item.name, item.store_name);
        }
      } catch (err) {
        Alert.alert("Error", "Failed to update item. Please try again.");
      }
    },
    [togglePurchased, sendPurchaseNotification]
  );

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory(null);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const renderItem = useCallback(
    ({ item }: { item: GroceryItem }) => (
      <GroceryItemCard
        item={item}
        onToggle={() => handleToggle(item)}
        onEdit={() => handleEdit(item)}
        onDelete={() => handleDelete(item.id)}
        isDark={isDark}
      />
    ),
    [handleToggle, handleEdit, handleDelete, isDark]
  );

  const renderSectionHeader = useCallback(
    ({ section }: { section: { title: string; data: GroceryItem[]; fullCount: number } }) => (
      <SectionHeader
        title={section.title}
        count={section.fullCount}
        isDark={isDark}
        isCollapsed={!!collapsedSections[section.title]}
        onToggle={() => toggleSection(section.title)}
      />
    ),
    [isDark, collapsedSections, toggleSection]
  );

  if (loading) {
    return (
      <View
        style={[
          styles.centered,
          { backgroundColor: theme.backgroundRoot, paddingTop: headerHeight },
        ]}
      >
        <ActivityIndicator size="large" color={theme.primary} />
        <ThemedText style={[styles.loadingText, { color: theme.textSecondary }]}>
          Loading your list...
        </ThemedText>
      </View>
    );
  }

  if (error) {
    return (
      <View
        style={[
          styles.centered,
          { backgroundColor: theme.backgroundRoot, paddingTop: headerHeight },
        ]}
      >
        <View style={[styles.errorIcon, { backgroundColor: theme.errorLight }]}>
          <Feather name="alert-circle" size={32} color={theme.error} />
        </View>
        <ThemedText type="h4" style={styles.errorTitle}>
          Something went wrong
        </ThemedText>
        <ThemedText style={[styles.errorText, { color: theme.textSecondary }]}>
          {error}
        </ThemedText>
        <Pressable
          onPress={refresh}
          style={[styles.retryButton, { backgroundColor: theme.primary }]}
        >
          <Feather name="refresh-cw" size={18} color="#FFFFFF" />
          <ThemedText style={styles.retryText}>Try Again</ThemedText>
        </Pressable>
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View style={{ flex: 1, backgroundColor: theme.backgroundRoot }}>
        <View style={[styles.searchContainer, { paddingTop: headerHeight + Spacing.md }]}>
          <View style={[styles.searchBar, { backgroundColor: theme.backgroundDefault }]}>
            <Feather name="search" size={18} color={theme.textSecondary} />
            <TextInput
              style={[styles.searchInput, { color: theme.text }]}
              placeholder="Search items..."
              placeholderTextColor={theme.textSecondary}
              value={searchQuery}
              onChangeText={setSearchQuery}
              returnKeyType="search"
            />
            {searchQuery ? (
              <Pressable onPress={() => setSearchQuery("")} hitSlop={8}>
                <Feather name="x" size={18} color={theme.textSecondary} />
              </Pressable>
            ) : null}
          </View>
          <Pressable
            style={[
              styles.filterButton,
              { backgroundColor: showFilters ? theme.primary : theme.backgroundDefault },
            ]}
            onPress={() => {
              setShowFilters(!showFilters);
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
          >
            <Feather
              name="sliders"
              size={18}
              color={showFilters ? "#FFFFFF" : theme.textSecondary}
            />
          </Pressable>
        </View>

        {showFilters ? (
          <Animated.View
            entering={FadeIn.duration(200)}
            exiting={FadeOut.duration(150)}
            style={[styles.filtersContainer, { borderBottomColor: theme.border }]}
          >
            <ThemedText style={[styles.filterLabel, { color: theme.textSecondary }]}>
              Category
            </ThemedText>
            <View style={styles.categoryFilters}>
              {GROCERY_CATEGORIES.map((cat) => {
                const isSelected = selectedCategory === cat;
                const catColor = CategoryColors[cat];
                const bgColor = isSelected
                  ? (isDark ? catColor.dark : catColor.light)
                  : theme.backgroundSecondary;

                return (
                  <Pressable
                    key={cat}
                    style={[styles.categoryFilterChip, { backgroundColor: bgColor }]}
                    onPress={() => {
                      setSelectedCategory(isSelected ? null : cat);
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }}
                  >
                    <ThemedText style={[styles.categoryFilterText, isSelected && { fontWeight: "600" }]}>
                      {cat}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>

            <ThemedText style={[styles.filterLabel, { color: theme.textSecondary, marginTop: Spacing.md }]}>
              Sort by
            </ThemedText>
            <View style={styles.sortOptions}>
              {[
                { key: "category", label: "Category" },
                { key: "name", label: "Name" },
                { key: "date", label: "Recent" },
              ].map((option) => (
                <Pressable
                  key={option.key}
                  style={[
                    styles.sortOption,
                    {
                      backgroundColor: sortBy === option.key ? theme.primary : theme.backgroundSecondary,
                    },
                  ]}
                  onPress={() => {
                    setSortBy(option.key as SortOption);
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                >
                  <ThemedText
                    style={[
                      styles.sortOptionText,
                      { color: sortBy === option.key ? "#FFFFFF" : theme.text },
                    ]}
                  >
                    {option.label}
                  </ThemedText>
                </Pressable>
              ))}
            </View>

            {hasActiveFilters ? (
              <Pressable onPress={clearFilters} style={styles.clearFiltersButton}>
                <Feather name="x" size={14} color={theme.primary} />
                <ThemedText style={[styles.clearFiltersText, { color: theme.primary }]}>
                  Clear filters
                </ThemedText>
              </Pressable>
            ) : null}
          </Animated.View>
        ) : null}

        <SectionList
          style={{ flex: 1 }}
          contentContainerStyle={{
            paddingTop: Spacing.md,
            paddingBottom: tabBarHeight + Spacing["3xl"],
            paddingHorizontal: Spacing.lg,
            flexGrow: 1,
          }}
          scrollIndicatorInsets={{ bottom: insets.bottom }}
          sections={sections}
          renderItem={renderItem}
          renderSectionHeader={renderSectionHeader}
          keyExtractor={(item) => item.id}
          stickySectionHeadersEnabled={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={refresh}
              tintColor={theme.primary}
            />
          }
          ListEmptyComponent={<EmptyState hasFilter={!!hasActiveFilters} />}
          ItemSeparatorComponent={() => <View style={{ height: Spacing.sm }} />}
          SectionSeparatorComponent={() => <View style={{ height: Spacing.sm }} />}
        />
      </View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
  },
  loadingText: {
    marginTop: Spacing.lg,
    fontSize: 14,
  },
  errorIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  errorTitle: {
    marginBottom: Spacing.sm,
  },
  errorText: {
    textAlign: "center",
    marginBottom: Spacing.xl,
  },
  retryButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.sm,
  },
  retryText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  searchContainer: {
    flexDirection: "row",
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    gap: Spacing.sm,
  },
  searchBar: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    height: 44,
    borderRadius: BorderRadius.sm,
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    height: "100%",
  },
  filterButton: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.sm,
    justifyContent: "center",
    alignItems: "center",
  },
  filtersContainer: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
    borderBottomWidth: 1,
  },
  filterLabel: {
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: Spacing.sm,
  },
  categoryFilters: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.xs,
  },
  categoryFilterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  categoryFilterText: {
    fontSize: 13,
  },
  sortOptions: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  sortOption: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  sortOptionText: {
    fontSize: 14,
    fontWeight: "500",
  },
  clearFiltersButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    marginTop: Spacing.md,
    alignSelf: "flex-start",
  },
  clearFiltersText: {
    fontSize: 14,
    fontWeight: "500",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  sectionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: Spacing.sm,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    flex: 1,
  },
  sectionBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
    marginRight: Spacing.sm,
  },
  sectionBadgeText: {
    fontSize: 12,
    fontWeight: "500",
  },
  cardContainer: {
    position: "relative",
  },
  deleteBackground: {
    position: "absolute",
    right: 0,
    top: 0,
    bottom: 0,
    width: 85,
    backgroundColor: "#EF4444",
    borderRadius: BorderRadius.sm,
    justifyContent: "center",
    alignItems: "center",
  },
  deleteText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "500",
    marginTop: 2,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
  },
  purchasedCard: {
    opacity: 0.6,
  },
  checkboxContainer: {
    marginRight: Spacing.md,
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 13,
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
  },
  itemDetails: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  quantityBadge: {
    paddingHorizontal: Spacing.sm,
  },
  quantityText: {
    fontSize: 13,
    fontWeight: "500",
  },
  categoryTag: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: BorderRadius.xs,
    gap: 4,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: "500",
  },
  imageBadge: {
    marginLeft: "auto",
  },
  thumbnail: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.xs,
    marginRight: Spacing.sm,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing["4xl"],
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
    fontSize: 14,
  },
});
