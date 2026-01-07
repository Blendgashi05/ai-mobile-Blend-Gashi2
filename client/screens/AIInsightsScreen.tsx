import React, { useState, useCallback } from "react";
import {
  View,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  TextInput,
  Pressable,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BlurView } from "expo-blur";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, {
  FadeIn,
  FadeInDown,
  SlideInRight,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Card } from "@/components/Card";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { useTheme } from "@/hooks/useTheme";
import { useGroceryItems } from "@/hooks/useGroceryItems";
import { Colors, Spacing, BorderRadius, Typography } from "@/constants/theme";
import { apiRequest } from "@/lib/query-client";

interface InsightsData {
  suggestions?: string[];
  mealIdeas?: string[];
  budgetTips?: string[];
  storageTips?: string[];
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export default function AIInsightsScreen() {
  const { theme, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const { items } = useGroceryItems();
  
  const [insights, setInsights] = useState<InsightsData | null>(null);
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [insightsError, setInsightsError] = useState<string | null>(null);
  
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);

  const fetchInsights = useCallback(async () => {
    setLoadingInsights(true);
    setInsightsError(null);
    
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const response = await apiRequest("POST", "/api/grocery-insights", {
        groceryItems: items,
      });
      const data = await response.json();
      setInsights(data);
    } catch (err) {
      setInsightsError(err instanceof Error ? err.message : "Failed to get insights");
    } finally {
      setLoadingInsights(false);
    }
  }, [items]);

  const sendChatMessage = async () => {
    if (!chatInput.trim() || chatLoading) return;
    
    const userMessage = chatInput.trim();
    setChatInput("");
    setChatMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setChatLoading(true);
    
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const groceryContext = items
        .map((i) => `${i.name} (${i.quantity}x)`)
        .join(", ");
      
      const response = await apiRequest("POST", "/api/grocery-chat", {
        message: userMessage,
        groceryContext,
      });
      const data = await response.json();
      setChatMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply },
      ]);
    } catch (err) {
      setChatMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Sorry, I couldn't process that. Please try again." },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const renderInsightSection = (
    title: string,
    icon: string,
    items?: string[],
    delay: number = 0
  ) => {
    if (!items || items.length === 0) return null;
    
    return (
      <Animated.View
        entering={FadeInDown.delay(delay).duration(400)}
        style={{ marginBottom: Spacing.lg }}
      >
        <Card style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View
              style={[
                styles.sectionIconContainer,
                { backgroundColor: theme.primaryLight },
              ]}
            >
              <Feather name={icon as any} size={18} color={theme.primary} />
            </View>
            <ThemedText style={styles.sectionTitle}>{title}</ThemedText>
          </View>
          {items.map((item, index) => (
            <Animated.View
              key={index}
              entering={SlideInRight.delay(delay + index * 50).duration(300)}
              style={styles.insightItem}
            >
              <View
                style={[styles.bulletPoint, { backgroundColor: theme.primary }]}
              />
              <ThemedText style={styles.insightText}>{item}</ThemedText>
            </Animated.View>
          ))}
        </Card>
      </Animated.View>
    );
  };

  return (
    <ThemedView style={styles.container}>
      <KeyboardAwareScrollViewCompat
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: Spacing.xl, paddingBottom: insets.bottom + 100 },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={loadingInsights}
            onRefresh={fetchInsights}
            tintColor={theme.primary}
          />
        }
      >
        <Animated.View entering={FadeIn.duration(400)}>
          <View style={styles.headerSection}>
            <View
              style={[
                styles.aiIconContainer,
                { backgroundColor: theme.primaryLight },
              ]}
            >
              <Feather name="cpu" size={28} color={theme.primary} />
            </View>
            <ThemedText style={[Typography.h3, { marginTop: Spacing.md }]}>
              AI Grocery Assistant
            </ThemedText>
            <ThemedText
              style={[
                Typography.body,
                { color: theme.textSecondary, textAlign: "center", marginTop: Spacing.sm },
              ]}
            >
              Get smart suggestions based on your grocery list
            </ThemedText>
          </View>
        </Animated.View>

        {!insights && !loadingInsights && !insightsError ? (
          <Animated.View entering={FadeInDown.delay(200).duration(400)}>
            <Pressable
              onPress={fetchInsights}
              style={({ pressed }) => [
                styles.generateButton,
                { backgroundColor: theme.primary, opacity: pressed ? 0.8 : 1 },
              ]}
            >
              <Feather name="zap" size={20} color="#FFFFFF" />
              <ThemedText style={styles.generateButtonText}>
                Generate Insights
              </ThemedText>
            </Pressable>
            <ThemedText
              style={[
                Typography.caption,
                { color: theme.textSecondary, textAlign: "center", marginTop: Spacing.sm },
              ]}
            >
              {items.length} items in your list
            </ThemedText>
          </Animated.View>
        ) : null}

        {loadingInsights ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.primary} />
            <ThemedText
              style={[
                Typography.body,
                { color: theme.textSecondary, marginTop: Spacing.md },
              ]}
            >
              Analyzing your grocery list...
            </ThemedText>
          </View>
        ) : null}

        {insightsError ? (
          <Card style={StyleSheet.flatten([styles.errorCard, { borderColor: theme.error }])}>
            <Feather name="alert-circle" size={24} color={theme.error} />
            <ThemedText
              style={[Typography.body, { color: theme.error, marginTop: Spacing.sm }]}
            >
              {insightsError}
            </ThemedText>
            <Pressable
              onPress={fetchInsights}
              style={[styles.retryButton, { borderColor: theme.error }]}
            >
              <ThemedText style={{ color: theme.error }}>Try Again</ThemedText>
            </Pressable>
          </Card>
        ) : null}

        {insights ? (
          <View style={styles.insightsContainer}>
            {renderInsightSection("Suggested Items", "plus-circle", insights.suggestions, 0)}
            {renderInsightSection("Meal Ideas", "book-open", insights.mealIdeas, 100)}
            {renderInsightSection("Budget Tips", "dollar-sign", insights.budgetTips, 200)}
            {renderInsightSection("Storage Tips", "package", insights.storageTips, 300)}
            
            <Pressable
              onPress={fetchInsights}
              style={[styles.refreshButton, { borderColor: theme.border }]}
            >
              <Feather name="refresh-cw" size={16} color={theme.primary} />
              <ThemedText style={{ color: theme.primary, marginLeft: Spacing.sm }}>
                Refresh Insights
              </ThemedText>
            </Pressable>
          </View>
        ) : null}

        <Animated.View
          entering={FadeInDown.delay(400).duration(400)}
          style={styles.chatSection}
        >
          <ThemedText style={[Typography.h4, { marginBottom: Spacing.md }]}>
            Ask Me Anything
          </ThemedText>
          
          {chatMessages.length > 0 ? (
            <View style={styles.chatMessages}>
              {chatMessages.map((msg, index) => (
                <Animated.View
                  key={index}
                  entering={FadeInDown.duration(300)}
                  style={[
                    styles.chatBubble,
                    msg.role === "user"
                      ? [styles.userBubble, { backgroundColor: theme.primary }]
                      : [styles.assistantBubble, { backgroundColor: theme.backgroundSecondary }],
                  ]}
                >
                  <ThemedText
                    style={[
                      styles.chatText,
                      msg.role === "user" ? { color: "#FFFFFF" } : { color: theme.text },
                    ]}
                  >
                    {msg.content}
                  </ThemedText>
                </Animated.View>
              ))}
              {chatLoading ? (
                <View style={[styles.chatBubble, styles.assistantBubble, { backgroundColor: theme.backgroundSecondary }]}>
                  <ActivityIndicator size="small" color={theme.primary} />
                </View>
              ) : null}
            </View>
          ) : null}

          <View style={[styles.chatInputContainer, { backgroundColor: theme.backgroundSecondary }]}>
            <TextInput
              style={[styles.chatInput, { color: theme.text }]}
              placeholder="Ask about recipes, substitutes..."
              placeholderTextColor={theme.textSecondary}
              value={chatInput}
              onChangeText={setChatInput}
              onSubmitEditing={sendChatMessage}
              returnKeyType="send"
              editable={!chatLoading}
            />
            <Pressable
              onPress={sendChatMessage}
              disabled={!chatInput.trim() || chatLoading}
              style={({ pressed }) => [
                styles.sendButton,
                {
                  backgroundColor: chatInput.trim() ? theme.primary : theme.backgroundTertiary,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Feather
                name="send"
                size={18}
                color={chatInput.trim() ? "#FFFFFF" : theme.textSecondary}
              />
            </Pressable>
          </View>
        </Animated.View>
      </KeyboardAwareScrollViewCompat>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
  },
  headerSection: {
    alignItems: "center",
    marginBottom: Spacing["2xl"],
  },
  aiIconContainer: {
    width: 64,
    height: 64,
    borderRadius: BorderRadius.xl,
    alignItems: "center",
    justifyContent: "center",
  },
  generateButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing["2xl"],
    borderRadius: BorderRadius.lg,
    gap: Spacing.sm,
  },
  generateButtonText: {
    color: "#FFFFFF",
    ...Typography.body,
    fontWeight: "600",
  },
  loadingContainer: {
    alignItems: "center",
    paddingVertical: Spacing["3xl"],
  },
  errorCard: {
    alignItems: "center",
    padding: Spacing.xl,
    borderWidth: 1,
  },
  retryButton: {
    marginTop: Spacing.lg,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
  },
  insightsContainer: {
    marginTop: Spacing.lg,
  },
  sectionCard: {
    padding: Spacing.lg,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  sectionIconContainer: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  sectionTitle: {
    ...Typography.h4,
  },
  insightItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: Spacing.sm,
    paddingLeft: Spacing.xs,
  },
  bulletPoint: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 8,
    marginRight: Spacing.md,
  },
  insightText: {
    flex: 1,
    ...Typography.body,
  },
  refreshButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginTop: Spacing.md,
  },
  chatSection: {
    marginTop: Spacing["2xl"],
    marginBottom: Spacing["2xl"],
  },
  chatMessages: {
    marginBottom: Spacing.lg,
  },
  chatBubble: {
    maxWidth: "85%",
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.sm,
  },
  userBubble: {
    alignSelf: "flex-end",
    borderBottomRightRadius: BorderRadius.xs,
  },
  assistantBubble: {
    alignSelf: "flex-start",
    borderBottomLeftRadius: BorderRadius.xs,
  },
  chatText: {
    ...Typography.body,
  },
  chatInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: BorderRadius.lg,
    paddingLeft: Spacing.lg,
    paddingRight: Spacing.xs,
    paddingVertical: Spacing.xs,
  },
  chatInput: {
    flex: 1,
    paddingVertical: Spacing.md,
    ...Typography.body,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    alignItems: "center",
    justifyContent: "center",
  },
});
