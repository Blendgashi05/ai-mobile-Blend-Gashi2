import React from "react";
import { View, ScrollView, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";

import { ThemedText } from "@/components/ThemedText";
import { Card } from "@/components/Card";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/hooks/useAuth";
import { useGroceryItems } from "@/hooks/useGroceryItems";
import { Spacing } from "@/constants/theme";

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const { user } = useAuth();
  const { items } = useGroceryItems();
  const navigation = useNavigation();

  const unpurchasedCount = items.filter((i) => !i.purchased).length;
  const purchasedCount = items.filter((i) => i.purchased).length;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
        paddingBottom: tabBarHeight + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
    >
      <ThemedText type="h3" style={styles.greeting}>
        Hello{user?.email ? `, ${user.email.split("@")[0]}` : ""}!
      </ThemedText>
      <ThemedText style={styles.subtitle}>
        Here's your grocery overview
      </ThemedText>

      <View style={styles.statsContainer}>
        <Card
          elevation={1}
          style={styles.statCard}
          onPress={() => navigation.navigate("GroceryTab" as never)}
        >
          <View style={[styles.statIcon, { backgroundColor: "#FEF3C7" }]}>
            <Feather name="shopping-cart" size={24} color="#F59E0B" />
          </View>
          <ThemedText type="h2" style={styles.statNumber}>
            {unpurchasedCount}
          </ThemedText>
          <ThemedText style={styles.statLabel}>Items to buy</ThemedText>
        </Card>

        <Card elevation={1} style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: "#D1FAE5" }]}>
            <Feather name="check-circle" size={24} color="#10B981" />
          </View>
          <ThemedText type="h2" style={styles.statNumber}>
            {purchasedCount}
          </ThemedText>
          <ThemedText style={styles.statLabel}>Purchased</ThemedText>
        </Card>
      </View>

      <Card
        elevation={1}
        style={styles.actionCard}
        onPress={() => navigation.navigate("GroceryTab" as never)}
      >
        <View style={styles.actionContent}>
          <View style={[styles.actionIcon, { backgroundColor: "#DBEAFE" }]}>
            <Feather name="list" size={24} color="#3B82F6" />
          </View>
          <View style={styles.actionText}>
            <ThemedText type="h4">View Grocery List</ThemedText>
            <ThemedText style={styles.actionSubtext}>
              Manage your shopping items
            </ThemedText>
          </View>
          <Feather name="chevron-right" size={24} color="#9CA3AF" />
        </View>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  greeting: {
    marginBottom: Spacing.xs,
  },
  subtitle: {
    opacity: 0.7,
    marginBottom: Spacing["2xl"],
  },
  statsContainer: {
    flexDirection: "row",
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  statCard: {
    flex: 1,
    alignItems: "center",
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  statNumber: {
    marginBottom: Spacing.xs,
  },
  statLabel: {
    opacity: 0.7,
    fontSize: 14,
  },
  actionCard: {
    marginBottom: Spacing.md,
  },
  actionContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  actionText: {
    flex: 1,
  },
  actionSubtext: {
    opacity: 0.7,
    fontSize: 14,
    marginTop: 2,
  },
});
