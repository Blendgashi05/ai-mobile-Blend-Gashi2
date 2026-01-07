import React from "react";
import { View, ScrollView, StyleSheet, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, {
  FadeInDown,
  FadeInUp,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { Card } from "@/components/Card";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/hooks/useAuth";
import { useGroceryItems } from "@/hooks/useGroceryItems";
import { Spacing, BorderRadius, CategoryColors, CategoryIcons } from "@/constants/theme";
import { GroceryCategory, GROCERY_CATEGORIES } from "@/lib/supabase";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

const AnimatedCard = Animated.createAnimatedComponent(Card);
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme, isDark } = useTheme();
  const { user } = useAuth();
  const { items } = useGroceryItems();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const unpurchasedItems = items.filter((i) => !i.purchased);
  const purchasedItems = items.filter((i) => i.purchased);
  const unpurchasedCount = unpurchasedItems.length;
  const purchasedCount = purchasedItems.length;
  const totalItems = items.length;
  const completionRate = totalItems > 0 ? Math.round((purchasedCount / totalItems) * 100) : 0;

  const categoryStats = GROCERY_CATEGORIES.map((cat) => ({
    category: cat,
    count: items.filter((i) => i.category === cat && !i.purchased).length,
  })).filter((c) => c.count > 0);

  const recentItems = unpurchasedItems.slice(0, 3);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const userName = user?.email ? user.email.split("@")[0] : "there";

  const handleAddItem = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate("GroceryItemModal", {});
  };

  const handleViewList = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    (navigation as any).navigate("Main", { screen: "GroceryTab" });
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
        paddingBottom: tabBarHeight + Spacing["3xl"],
        paddingHorizontal: Spacing.lg,
      }}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
      showsVerticalScrollIndicator={false}
    >
      <Animated.View entering={FadeInDown.duration(400).delay(100)}>
        <ThemedText type="h2" style={styles.greeting}>
          {getGreeting()}, {userName}
        </ThemedText>
        <ThemedText style={[styles.subtitle, { color: theme.textSecondary }]}>
          {unpurchasedCount === 0
            ? "Your list is empty. Add some items!"
            : `You have ${unpurchasedCount} item${unpurchasedCount !== 1 ? "s" : ""} to buy`}
        </ThemedText>
      </Animated.View>

      <View style={styles.statsGrid}>
        <AnimatedCard
          elevation={1}
          style={styles.statCard}
          entering={FadeInUp.duration(400).delay(200)}
        >
          <View style={[styles.statIcon, { backgroundColor: theme.primaryLight }]}>
            <Feather name="shopping-bag" size={22} color={theme.primary} />
          </View>
          <ThemedText type="h2" style={styles.statNumber}>
            {unpurchasedCount}
          </ThemedText>
          <ThemedText style={[styles.statLabel, { color: theme.textSecondary }]}>
            To Buy
          </ThemedText>
        </AnimatedCard>

        <AnimatedCard
          elevation={1}
          style={styles.statCard}
          entering={FadeInUp.duration(400).delay(300)}
        >
          <View style={[styles.statIcon, { backgroundColor: theme.successLight }]}>
            <Feather name="check-circle" size={22} color={theme.success} />
          </View>
          <ThemedText type="h2" style={styles.statNumber}>
            {purchasedCount}
          </ThemedText>
          <ThemedText style={[styles.statLabel, { color: theme.textSecondary }]}>
            Purchased
          </ThemedText>
        </AnimatedCard>

        <AnimatedCard
          elevation={1}
          style={styles.statCard}
          entering={FadeInUp.duration(400).delay(400)}
        >
          <View style={[styles.statIcon, { backgroundColor: theme.warningLight }]}>
            <Feather name="trending-up" size={22} color={theme.warning} />
          </View>
          <ThemedText type="h2" style={styles.statNumber}>
            {completionRate}%
          </ThemedText>
          <ThemedText style={[styles.statLabel, { color: theme.textSecondary }]}>
            Complete
          </ThemedText>
        </AnimatedCard>
      </View>

      <AnimatedCard
        elevation={1}
        style={styles.quickAddCard}
        onPress={handleAddItem}
        entering={FadeInUp.duration(400).delay(500)}
      >
        <View style={styles.quickAddContent}>
          <View style={[styles.quickAddIcon, { backgroundColor: theme.primary }]}>
            <Feather name="plus" size={24} color="#FFFFFF" />
          </View>
          <View style={styles.quickAddText}>
            <ThemedText type="h4">Add New Item</ThemedText>
            <ThemedText style={[styles.quickAddSubtext, { color: theme.textSecondary }]}>
              Quickly add items to your list
            </ThemedText>
          </View>
          <Feather name="chevron-right" size={24} color={theme.textSecondary} />
        </View>
      </AnimatedCard>

      {categoryStats.length > 0 ? (
        <Animated.View entering={FadeInUp.duration(400).delay(600)}>
          <ThemedText type="h4" style={styles.sectionTitle}>
            Categories
          </ThemedText>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryScroll}
          >
            {categoryStats.map((stat) => {
              const catColor = CategoryColors[stat.category as GroceryCategory];
              const bgColor = isDark ? catColor.dark : catColor.light;
              const iconName = CategoryIcons[stat.category] || "grid";

              return (
                <Pressable
                  key={stat.category}
                  style={[styles.categoryChip, { backgroundColor: bgColor }]}
                  onPress={handleViewList}
                >
                  <Feather
                    name={iconName as keyof typeof Feather.glyphMap}
                    size={16}
                    color={isDark ? "#FFFFFF" : "#374151"}
                  />
                  <ThemedText style={styles.categoryChipText}>
                    {stat.category}
                  </ThemedText>
                  <View style={[styles.categoryBadge, { backgroundColor: isDark ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.1)" }]}>
                    <ThemedText style={styles.categoryBadgeText}>{stat.count}</ThemedText>
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>
        </Animated.View>
      ) : null}

      {recentItems.length > 0 ? (
        <Animated.View entering={FadeInUp.duration(400).delay(700)}>
          <View style={styles.sectionHeader}>
            <ThemedText type="h4" style={styles.sectionTitle}>
              Up Next
            </ThemedText>
            <Pressable onPress={handleViewList}>
              <ThemedText style={[styles.viewAllLink, { color: theme.primary }]}>
                View All
              </ThemedText>
            </Pressable>
          </View>
          <Card elevation={1} style={styles.recentCard}>
            {recentItems.map((item, index) => {
              const catColor = CategoryColors[item.category as GroceryCategory];
              const bgColor = isDark ? catColor.dark : catColor.light;

              return (
                <View key={item.id}>
                  <Pressable
                    style={styles.recentItem}
                    onPress={() => navigation.navigate("GroceryItemModal", { item })}
                  >
                    <View style={[styles.recentItemDot, { backgroundColor: bgColor }]} />
                    <View style={styles.recentItemContent}>
                      <ThemedText style={styles.recentItemName}>{item.name}</ThemedText>
                      <ThemedText style={[styles.recentItemDetail, { color: theme.textSecondary }]}>
                        Qty: {item.quantity}
                      </ThemedText>
                    </View>
                    <Feather name="chevron-right" size={18} color={theme.textSecondary} />
                  </Pressable>
                  {index < recentItems.length - 1 ? (
                    <View style={[styles.divider, { backgroundColor: theme.border }]} />
                  ) : null}
                </View>
              );
            })}
          </Card>
        </Animated.View>
      ) : null}

      <Animated.View entering={FadeInUp.duration(400).delay(800)}>
        <Card elevation={1} style={styles.tipCard}>
          <View style={[styles.tipIcon, { backgroundColor: theme.primaryLight }]}>
            <Feather name="zap" size={20} color={theme.primary} />
          </View>
          <View style={styles.tipContent}>
            <ThemedText type="small" style={{ fontWeight: "600" }}>
              Quick Tip
            </ThemedText>
            <ThemedText style={[styles.tipText, { color: theme.textSecondary }]}>
              Swipe left on any item in your list to quickly delete it
            </ThemedText>
          </View>
        </Card>
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  greeting: {
    marginBottom: Spacing.xs,
  },
  subtitle: {
    marginBottom: Spacing["2xl"],
  },
  statsGrid: {
    flexDirection: "row",
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  statCard: {
    flex: 1,
    alignItems: "center",
    paddingVertical: Spacing.lg,
  },
  statIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  statNumber: {
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
  },
  quickAddCard: {
    marginBottom: Spacing.xl,
  },
  quickAddContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  quickAddIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.sm,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  quickAddText: {
    flex: 1,
  },
  quickAddSubtext: {
    fontSize: 14,
    marginTop: 2,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    marginBottom: Spacing.md,
  },
  viewAllLink: {
    fontWeight: "600",
    fontSize: 14,
  },
  categoryScroll: {
    gap: Spacing.sm,
    paddingBottom: Spacing.xl,
  },
  categoryChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    gap: Spacing.xs,
  },
  categoryChipText: {
    fontSize: 14,
    fontWeight: "500",
  },
  categoryBadge: {
    paddingHorizontal: Spacing.xs,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
    minWidth: 20,
    alignItems: "center",
  },
  categoryBadgeText: {
    fontSize: 11,
    fontWeight: "600",
  },
  recentCard: {
    padding: 0,
    overflow: "hidden",
    marginBottom: Spacing.xl,
  },
  recentItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
  },
  recentItemDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: Spacing.md,
  },
  recentItemContent: {
    flex: 1,
  },
  recentItemName: {
    fontSize: 16,
    fontWeight: "500",
  },
  recentItemDetail: {
    fontSize: 13,
    marginTop: 2,
  },
  divider: {
    height: 1,
    marginHorizontal: Spacing.lg,
  },
  tipCard: {
    flexDirection: "row",
    alignItems: "center",
  },
  tipIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  tipContent: {
    flex: 1,
  },
  tipText: {
    fontSize: 13,
    marginTop: 2,
  },
});
