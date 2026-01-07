import React, { useState } from "react";
import {
  View,
  StyleSheet,
  Pressable,
  Alert,
  Switch,
  ActivityIndicator,
  Platform,
  Linking,
  Modal,
  TouchableOpacity,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Image } from "expo-image";
import { BlurView } from "expo-blur";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { Card } from "@/components/Card";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { useGroceryItems } from "@/hooks/useGroceryItems";
import { useNotifications, ReminderTime } from "@/hooks/useNotifications";
import { Spacing, BorderRadius } from "@/constants/theme";

interface MenuItemProps {
  icon: keyof typeof Feather.glyphMap;
  iconColor?: string;
  iconBg?: string;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  rightElement?: React.ReactNode;
  destructive?: boolean;
}

function MenuItem({
  icon,
  iconColor,
  iconBg,
  title,
  subtitle,
  onPress,
  rightElement,
  destructive,
}: MenuItemProps) {
  const { theme } = useTheme();

  return (
    <Pressable
      style={styles.menuItem}
      onPress={onPress}
      disabled={!onPress}
      android_ripple={{ color: theme.backgroundSecondary }}
    >
      <View
        style={[
          styles.menuIcon,
          { backgroundColor: iconBg || theme.backgroundSecondary },
        ]}
      >
        <Feather
          name={icon}
          size={18}
          color={iconColor || theme.text}
        />
      </View>
      <View style={styles.menuContent}>
        <ThemedText
          style={[
            styles.menuTitle,
            destructive && { color: theme.error },
          ]}
        >
          {title}
        </ThemedText>
        {subtitle ? (
          <ThemedText style={[styles.menuSubtitle, { color: theme.textSecondary }]}>
            {subtitle}
          </ThemedText>
        ) : null}
      </View>
      {rightElement || (onPress ? (
        <Feather name="chevron-right" size={18} color={theme.textSecondary} />
      ) : null)}
    </Pressable>
  );
}

function MenuDivider() {
  const { theme } = useTheme();
  return <View style={[styles.divider, { backgroundColor: theme.border }]} />;
}

const HOURS = Array.from({ length: 12 }, (_, i) => i + 1);
const MINUTES = [0, 15, 30, 45];

interface TimePickerModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: (time: ReminderTime) => void;
  initialTime?: ReminderTime;
}

function TimePickerModal({ visible, onClose, onConfirm, initialTime }: TimePickerModalProps) {
  const { theme, isDark } = useTheme();
  const [selectedHour, setSelectedHour] = useState(initialTime?.hour ? (initialTime.hour % 12 || 12) : 9);
  const [selectedMinute, setSelectedMinute] = useState(initialTime?.minute || 0);
  const [isPM, setIsPM] = useState(initialTime?.hour ? initialTime.hour >= 12 : false);

  const handleConfirm = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    let hour24 = selectedHour;
    if (isPM && selectedHour !== 12) {
      hour24 = selectedHour + 12;
    } else if (!isPM && selectedHour === 12) {
      hour24 = 0;
    }
    onConfirm({ hour: hour24, minute: selectedMinute });
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.modalOverlay} onPress={onClose}>
        <BlurView intensity={isDark ? 40 : 60} tint={isDark ? "dark" : "light"} style={styles.blurContainer}>
          <Pressable style={[styles.timePickerContainer, { backgroundColor: theme.backgroundDefault }]} onPress={(e) => e.stopPropagation()}>
            <ThemedText type="h4" style={styles.timePickerTitle}>Set Daily Reminder</ThemedText>
            <ThemedText style={[styles.timePickerSubtitle, { color: theme.textSecondary }]}>
              Choose when to be reminded to shop
            </ThemedText>

            <View style={styles.timeSelectors}>
              <View style={styles.selectorColumn}>
                <ThemedText style={[styles.selectorLabel, { color: theme.textSecondary }]}>Hour</ThemedText>
                <View style={[styles.selectorBox, { backgroundColor: theme.backgroundSecondary }]}>
                  {HOURS.map((hour) => (
                    <TouchableOpacity
                      key={hour}
                      style={[
                        styles.selectorOption,
                        selectedHour === hour && { backgroundColor: theme.primary },
                      ]}
                      onPress={() => {
                        Haptics.selectionAsync();
                        setSelectedHour(hour);
                      }}
                    >
                      <ThemedText style={[
                        styles.selectorText,
                        selectedHour === hour && { color: "#FFFFFF", fontWeight: "600" },
                      ]}>
                        {hour}
                      </ThemedText>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.selectorColumn}>
                <ThemedText style={[styles.selectorLabel, { color: theme.textSecondary }]}>Minute</ThemedText>
                <View style={[styles.selectorBox, { backgroundColor: theme.backgroundSecondary }]}>
                  {MINUTES.map((minute) => (
                    <TouchableOpacity
                      key={minute}
                      style={[
                        styles.selectorOption,
                        selectedMinute === minute && { backgroundColor: theme.primary },
                      ]}
                      onPress={() => {
                        Haptics.selectionAsync();
                        setSelectedMinute(minute);
                      }}
                    >
                      <ThemedText style={[
                        styles.selectorText,
                        selectedMinute === minute && { color: "#FFFFFF", fontWeight: "600" },
                      ]}>
                        {minute.toString().padStart(2, "0")}
                      </ThemedText>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.selectorColumn}>
                <ThemedText style={[styles.selectorLabel, { color: theme.textSecondary }]}>Period</ThemedText>
                <View style={[styles.selectorBox, { backgroundColor: theme.backgroundSecondary }]}>
                  {["AM", "PM"].map((period) => (
                    <TouchableOpacity
                      key={period}
                      style={[
                        styles.selectorOption,
                        styles.periodOption,
                        (period === "PM" ? isPM : !isPM) && { backgroundColor: theme.primary },
                      ]}
                      onPress={() => {
                        Haptics.selectionAsync();
                        setIsPM(period === "PM");
                      }}
                    >
                      <ThemedText style={[
                        styles.selectorText,
                        (period === "PM" ? isPM : !isPM) && { color: "#FFFFFF", fontWeight: "600" },
                      ]}>
                        {period}
                      </ThemedText>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>

            <View style={styles.timePickerButtons}>
              <TouchableOpacity
                style={[styles.timePickerButton, { backgroundColor: theme.backgroundSecondary }]}
                onPress={onClose}
              >
                <ThemedText style={{ fontWeight: "500" }}>Cancel</ThemedText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.timePickerButton, { backgroundColor: theme.primary }]}
                onPress={handleConfirm}
              >
                <ThemedText style={{ color: "#FFFFFF", fontWeight: "600" }}>Set Reminder</ThemedText>
              </TouchableOpacity>
            </View>
          </Pressable>
        </BlurView>
      </Pressable>
    </Modal>
  );
}

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme, isDark, toggleDarkMode } = useTheme();
  const { user, signOut } = useAuth();
  const { items } = useGroceryItems();
  const { profile, avatarUrl, uploading, uploadAvatar, removeAvatar } = useProfile();
  const {
    isGranted: notificationsEnabled,
    requestPermission: requestNotificationPermission,
    scheduleDailyReminder,
    cancelDailyReminder,
    reminderTime,
    reminderEnabled,
    formatReminderTime,
  } = useNotifications();

  const [timePickerVisible, setTimePickerVisible] = useState(false);

  const totalItems = items.length;
  const purchasedItems = items.filter((i) => i.purchased).length;

  const handleChangeAvatar = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    if (Platform.OS === "web") {
      Alert.alert(
        "Not Available",
        "Photo selection is not available on web. Please use Expo Go on your phone to upload a profile photo."
      );
      return;
    }

    Alert.alert("Change Profile Photo", "Choose how you'd like to update your photo", [
      {
        text: "Take Photo",
        onPress: async () => {
          const permission = await ImagePicker.requestCameraPermissionsAsync();
          if (!permission.granted) {
            if (!permission.canAskAgain && Platform.OS !== "web") {
              Alert.alert(
                "Permission Required",
                "Camera access was denied. Please enable it in Settings.",
                [
                  { text: "Cancel", style: "cancel" },
                  {
                    text: "Open Settings",
                    onPress: async () => {
                      try {
                        await Linking.openSettings();
                      } catch {
                      }
                    },
                  },
                ]
              );
            } else {
              Alert.alert(
                "Permission Required",
                "Camera permission is needed to take a photo."
              );
            }
            return;
          }

          const result = await ImagePicker.launchCameraAsync({
            mediaTypes: ["images"],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
          });

          if (!result.canceled && result.assets[0]) {
            try {
              await uploadAvatar(result.assets[0].uri);
              await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            } catch (err) {
              Alert.alert("Upload Failed", "Failed to upload photo. Please try again.");
            }
          }
        },
      },
      {
        text: "Choose from Library",
        onPress: async () => {
          const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
          if (!permission.granted) {
            if (!permission.canAskAgain && Platform.OS !== "web") {
              Alert.alert(
                "Permission Required",
                "Photo library access was denied. Please enable it in Settings.",
                [
                  { text: "Cancel", style: "cancel" },
                  {
                    text: "Open Settings",
                    onPress: async () => {
                      try {
                        await Linking.openSettings();
                      } catch {
                      }
                    },
                  },
                ]
              );
            } else {
              Alert.alert(
                "Permission Required",
                "Photo library permission is needed to select a photo."
              );
            }
            return;
          }

          const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
          });

          if (!result.canceled && result.assets[0]) {
            try {
              await uploadAvatar(result.assets[0].uri);
              await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            } catch (err) {
              Alert.alert("Upload Failed", "Failed to upload photo. Please try again.");
            }
          }
        },
      },
      ...(profile?.avatar_path
        ? [
            {
              text: "Remove Photo",
              style: "destructive" as const,
              onPress: async () => {
                try {
                  await removeAvatar();
                  await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                } catch (err) {
                  Alert.alert("Error", "Failed to remove photo. Please try again.");
                }
              },
            },
          ]
        : []),
      { text: "Cancel", style: "cancel" as const },
    ]);
  };

  const handleLogout = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(
      "Sign Out",
      "Are you sure you want to sign out of your account?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Sign Out",
          style: "destructive",
          onPress: async () => {
            try {
              await signOut();
              await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            } catch (err) {
              Alert.alert("Error", "Failed to sign out. Please try again.");
            }
          },
        },
      ]
    );
  };

  const handleClearPurchased = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (purchasedItems === 0) {
      Alert.alert("No Items", "You don't have any purchased items to clear.");
      return;
    }

    Alert.alert(
      "Clear Purchased Items",
      `This will remove ${purchasedItems} purchased item${purchasedItems !== 1 ? "s" : ""} from your list. This cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear All",
          style: "destructive",
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            Alert.alert("Coming Soon", "This feature will be available in a future update.");
          },
        },
      ]
    );
  };

  const handleExportData = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert("Export Data", "Your grocery list data will be exported as a file.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Export",
        onPress: () => {
          Alert.alert("Coming Soon", "This feature will be available in a future update.");
        },
      },
    ]);
  };

  const handleNotificationToggle = async (value: boolean) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (value) {
      const granted = await requestNotificationPermission();
      if (granted) {
        Alert.alert("Notifications Enabled", "You'll receive notifications when items are marked as purchased.");
      }
    }
  };

  const handleDailyReminderPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setTimePickerVisible(true);
  };

  const handleReminderTimeConfirm = async (time: ReminderTime) => {
    setTimePickerVisible(false);
    const success = await scheduleDailyReminder(time);
    if (success) {
      Alert.alert(
        "Reminder Set",
        `You'll receive a daily shopping reminder at ${formatReminderTime(time)}.`
      );
    } else {
      Alert.alert("Error", "Failed to set reminder. Please check notification permissions.");
    }
  };

  const handleReminderToggle = async (value: boolean) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (value) {
      setTimePickerVisible(true);
    } else {
      await cancelDailyReminder();
      Alert.alert("Reminder Disabled", "Daily shopping reminders have been turned off.");
    }
  };

  const handleHelpSupport = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert(
      "Help & Support",
      "Need help with the app? Contact us at support@grocerylist.app",
      [{ text: "OK" }]
    );
  };

  const handleAbout = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert(
      "About Grocery List",
      "Version 1.0.0\n\nA simple and elegant way to manage your grocery shopping.\n\nMade with care.",
      [{ text: "OK" }]
    );
  };

  const username = user?.email ? user.email.split("@")[0] : "User";
  const avatarLetter = username.charAt(0).toUpperCase();

  return (
    <KeyboardAwareScrollViewCompat
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
        paddingBottom: tabBarHeight + Spacing["3xl"],
        paddingHorizontal: Spacing.lg,
      }}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
    >
      <Animated.View entering={FadeInDown.duration(400).delay(100)} style={styles.profileSection}>
        <Pressable onPress={handleChangeAvatar} disabled={uploading} style={styles.avatarContainer}>
          {avatarUrl ? (
            <Image
              source={{ uri: avatarUrl }}
              style={styles.avatarImage}
              contentFit="cover"
              transition={200}
            />
          ) : (
            <View style={[styles.avatar, { backgroundColor: theme.primary }]}>
              <ThemedText style={styles.avatarText}>{avatarLetter}</ThemedText>
            </View>
          )}
          <View style={[styles.editBadge, { backgroundColor: theme.backgroundDefault }]}>
            {uploading ? (
              <ActivityIndicator size="small" color={theme.primary} />
            ) : (
              <Feather name="camera" size={14} color={theme.primary} />
            )}
          </View>
        </Pressable>
        <ThemedText type="h3" style={styles.username}>
          {profile?.display_name || username}
        </ThemedText>
        <ThemedText style={[styles.email, { color: theme.textSecondary }]}>
          {user?.email || "No email"}
        </ThemedText>

        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <ThemedText type="h4">{totalItems}</ThemedText>
            <ThemedText style={[styles.statLabel, { color: theme.textSecondary }]}>
              Total Items
            </ThemedText>
          </View>
          <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
          <View style={styles.statItem}>
            <ThemedText type="h4">{purchasedItems}</ThemedText>
            <ThemedText style={[styles.statLabel, { color: theme.textSecondary }]}>
              Purchased
            </ThemedText>
          </View>
          <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
          <View style={styles.statItem}>
            <ThemedText type="h4">{totalItems - purchasedItems}</ThemedText>
            <ThemedText style={[styles.statLabel, { color: theme.textSecondary }]}>
              Remaining
            </ThemedText>
          </View>
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(200)}>
        <ThemedText style={[styles.sectionTitle, { color: theme.textSecondary }]}>
          List Management
        </ThemedText>
        <Card elevation={1} style={styles.menuCard}>
          <MenuItem
            icon="trash-2"
            iconColor={theme.warning}
            iconBg={theme.warningLight}
            title="Clear Purchased Items"
            subtitle={`${purchasedItems} item${purchasedItems !== 1 ? "s" : ""} purchased`}
            onPress={handleClearPurchased}
          />
          <MenuDivider />
          <MenuItem
            icon="download"
            iconColor={theme.primary}
            iconBg={theme.primaryLight}
            title="Export List"
            subtitle="Download your grocery list"
            onPress={handleExportData}
          />
        </Card>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(300)}>
        <ThemedText style={[styles.sectionTitle, { color: theme.textSecondary }]}>
          Preferences
        </ThemedText>
        <Card elevation={1} style={styles.menuCard}>
          <MenuItem
            icon="bell"
            iconColor="#8B5CF6"
            iconBg="#EDE9FE"
            title="Push Notifications"
            subtitle="Get reminders for your list"
            rightElement={
              <Switch
                value={notificationsEnabled}
                onValueChange={handleNotificationToggle}
                trackColor={{ false: theme.backgroundSecondary, true: theme.primary }}
                thumbColor="#FFFFFF"
              />
            }
          />
          <MenuDivider />
          <MenuItem
            icon="clock"
            iconColor="#10B981"
            iconBg="#D1FAE5"
            title="Daily Shopping Reminder"
            subtitle={reminderEnabled && reminderTime ? `Every day at ${formatReminderTime(reminderTime)}` : "Set a daily reminder time"}
            onPress={handleDailyReminderPress}
            rightElement={
              <Switch
                value={reminderEnabled}
                onValueChange={handleReminderToggle}
                trackColor={{ false: theme.backgroundSecondary, true: theme.primary }}
                thumbColor="#FFFFFF"
              />
            }
          />
          <MenuDivider />
          <MenuItem
            icon={isDark ? "moon" : "sun"}
            iconColor="#F59E0B"
            iconBg="#FEF3C7"
            title="Dark Mode"
            subtitle={isDark ? "On" : "Off"}
            rightElement={
              <Switch
                value={isDark}
                onValueChange={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  toggleDarkMode?.();
                }}
                trackColor={{ false: theme.backgroundSecondary, true: theme.primary }}
                thumbColor="#FFFFFF"
              />
            }
          />
        </Card>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(400)}>
        <ThemedText style={[styles.sectionTitle, { color: theme.textSecondary }]}>
          Support
        </ThemedText>
        <Card elevation={1} style={styles.menuCard}>
          <MenuItem
            icon="help-circle"
            iconColor="#3B82F6"
            iconBg="#DBEAFE"
            title="Help & Support"
            onPress={handleHelpSupport}
          />
          <MenuDivider />
          <MenuItem
            icon="info"
            iconColor="#6B7280"
            iconBg="#F3F4F6"
            title="About"
            subtitle="Version 1.0.0"
            onPress={handleAbout}
          />
        </Card>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(500)}>
        <Card elevation={1} style={StyleSheet.flatten([styles.menuCard, styles.logoutCard])}>
          <MenuItem
            icon="log-out"
            iconColor={theme.error}
            iconBg={theme.errorLight}
            title="Sign Out"
            onPress={handleLogout}
            destructive
          />
        </Card>
      </Animated.View>

      <ThemedText style={[styles.footerText, { color: theme.textSecondary }]}>
        Grocery List v1.0.0
      </ThemedText>

      <TimePickerModal
        visible={timePickerVisible}
        onClose={() => setTimePickerVisible(false)}
        onConfirm={handleReminderTimeConfirm}
        initialTime={reminderTime || undefined}
      />
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  profileSection: {
    alignItems: "center",
    marginBottom: Spacing["2xl"],
  },
  avatarContainer: {
    position: "relative",
    marginBottom: Spacing.md,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarImage: {
    width: 88,
    height: 88,
    borderRadius: 44,
  },
  editBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  avatarText: {
    fontSize: 36,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  username: {
    textAlign: "center",
    marginBottom: Spacing.xs,
  },
  email: {
    fontSize: 14,
    marginBottom: Spacing.xl,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.lg,
  },
  statItem: {
    alignItems: "center",
  },
  statLabel: {
    fontSize: 12,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 32,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: Spacing.sm,
    marginTop: Spacing.lg,
    paddingHorizontal: Spacing.xs,
  },
  menuCard: {
    padding: 0,
    overflow: "hidden",
  },
  logoutCard: {
    marginTop: Spacing.xl,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.sm,
    justifyContent: "center",
    alignItems: "center",
  },
  menuContent: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: "500",
  },
  menuSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  divider: {
    height: 1,
    marginLeft: 68,
  },
  footerText: {
    textAlign: "center",
    fontSize: 12,
    marginTop: Spacing["2xl"],
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  blurContainer: {
    flex: 1,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  timePickerContainer: {
    width: "90%",
    maxWidth: 360,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  timePickerTitle: {
    textAlign: "center",
    marginBottom: Spacing.xs,
  },
  timePickerSubtitle: {
    textAlign: "center",
    fontSize: 14,
    marginBottom: Spacing.xl,
  },
  timeSelectors: {
    flexDirection: "row",
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  selectorColumn: {
    flex: 1,
  },
  selectorLabel: {
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: Spacing.sm,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  selectorBox: {
    borderRadius: BorderRadius.md,
    padding: Spacing.xs,
    gap: 4,
  },
  selectorOption: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.xs,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
  },
  periodOption: {
    paddingVertical: Spacing.md,
  },
  selectorText: {
    fontSize: 15,
    fontWeight: "500",
  },
  timePickerButtons: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  timePickerButton: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: "center",
  },
});
