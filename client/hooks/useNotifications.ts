import { useState, useEffect, useRef } from "react";
import { Platform, Alert } from "react-native";
import * as Notifications from "expo-notifications";
import * as Linking from "expo-linking";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export function useNotifications() {
  const [permission, setPermission] = useState<Notifications.PermissionStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const notificationListener = useRef<Notifications.EventSubscription | null>(null);

  useEffect(() => {
    checkPermission();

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

  const requestPermission = async (): Promise<boolean> => {
    try {
      const { status, canAskAgain } = await Notifications.requestPermissionsAsync();
      setPermission(status);

      if (status === "denied" && !canAskAgain && Platform.OS !== "web") {
        Alert.alert(
          "Notifications Disabled",
          "To receive purchase notifications, please enable them in Settings.",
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

  const isGranted = permission === "granted";

  return {
    permission,
    isGranted,
    loading,
    requestPermission,
    sendPurchaseNotification,
  };
}
