import { useState, useEffect, useRef, useCallback } from "react";
import { Platform, Alert } from "react-native";
import * as Notifications from "expo-notifications";
import * as Linking from "expo-linking";
import AsyncStorage from "@react-native-async-storage/async-storage";

const REMINDER_TIME_KEY = "@grocery_reminder_time";
const REMINDER_ENABLED_KEY = "@grocery_reminder_enabled";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export interface ReminderTime {
  hour: number;
  minute: number;
}

export function useNotifications() {
  const [permission, setPermission] = useState<Notifications.PermissionStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [reminderTime, setReminderTimeState] = useState<ReminderTime | null>(null);
  const [reminderEnabled, setReminderEnabledState] = useState(false);
  const notificationListener = useRef<Notifications.EventSubscription | null>(null);

  useEffect(() => {
    checkPermission();
    loadReminderSettings();

    notificationListener.current = Notifications.addNotificationReceivedListener(() => {
    });

    return () => {
      if (notificationListener.current) {
        notificationListener.current.remove();
      }
    };
  }, []);

  const checkPermission = async () => {
    try {
      const { status } = await Notifications.getPermissionsAsync();
      setPermission(status);
    } catch (error) {
      console.error("Error checking notification permission:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadReminderSettings = async () => {
    try {
      const [timeStr, enabledStr] = await Promise.all([
        AsyncStorage.getItem(REMINDER_TIME_KEY),
        AsyncStorage.getItem(REMINDER_ENABLED_KEY),
      ]);

      if (timeStr) {
        setReminderTimeState(JSON.parse(timeStr));
      }
      if (enabledStr) {
        setReminderEnabledState(JSON.parse(enabledStr));
      }
    } catch (error) {
      console.error("Error loading reminder settings:", error);
    }
  };

  const requestPermission = async (): Promise<boolean> => {
    try {
      const { status, canAskAgain } = await Notifications.requestPermissionsAsync();
      setPermission(status);

      if (status === "denied" && !canAskAgain && Platform.OS !== "web") {
        Alert.alert(
          "Notifications Disabled",
          "To receive notifications, please enable them in Settings.",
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
        return false;
      }

      return status === "granted";
    } catch (error) {
      console.error("Error requesting notification permission:", error);
      return false;
    }
  };

  const sendPurchaseNotification = async (itemName: string, storeName?: string | null) => {
    if (permission !== "granted") {
      const granted = await requestPermission();
      if (!granted) return;
    }

    try {
      const body = storeName
        ? `${itemName} purchased at ${storeName}`
        : `${itemName} marked as purchased`;

      await Notifications.scheduleNotificationAsync({
        content: {
          title: "Item Purchased",
          body,
          sound: true,
        },
        trigger: null,
      });
    } catch (error) {
      console.error("Error sending notification:", error);
    }
  };

  const scheduleDailyReminder = useCallback(async (time: ReminderTime): Promise<boolean> => {
    if (permission !== "granted") {
      const granted = await requestPermission();
      if (!granted) return false;
    }

    try {
      await Notifications.cancelAllScheduledNotificationsAsync();

      await Notifications.scheduleNotificationAsync({
        content: {
          title: "Time to Shop",
          body: "Check your grocery list and see what you need to buy today!",
          sound: true,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: time.hour,
          minute: time.minute,
        },
      });

      await AsyncStorage.setItem(REMINDER_TIME_KEY, JSON.stringify(time));
      await AsyncStorage.setItem(REMINDER_ENABLED_KEY, JSON.stringify(true));

      setReminderTimeState(time);
      setReminderEnabledState(true);

      return true;
    } catch (error) {
      console.error("Error scheduling daily reminder:", error);
      return false;
    }
  }, [permission, requestPermission]);

  const cancelDailyReminder = useCallback(async (): Promise<void> => {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      await AsyncStorage.setItem(REMINDER_ENABLED_KEY, JSON.stringify(false));
      setReminderEnabledState(false);
    } catch (error) {
      console.error("Error canceling daily reminder:", error);
    }
  }, []);

  const formatReminderTime = useCallback((time: ReminderTime): string => {
    const period = time.hour >= 12 ? "PM" : "AM";
    const hour12 = time.hour % 12 || 12;
    const minuteStr = time.minute.toString().padStart(2, "0");
    return `${hour12}:${minuteStr} ${period}`;
  }, []);

  const isGranted = permission === "granted";

  return {
    permission,
    isGranted,
    loading,
    requestPermission,
    sendPurchaseNotification,
    scheduleDailyReminder,
    cancelDailyReminder,
    reminderTime,
    reminderEnabled,
    formatReminderTime,
  };
}
