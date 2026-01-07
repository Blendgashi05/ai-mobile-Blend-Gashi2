import React, { useState, useEffect, lazy, Suspense } from "react";
import {
  View,
  StyleSheet,
  TextInput,
  Pressable,
  Alert,
  Platform,
  ActivityIndicator,
} from "react-native";
import * as Location from "expo-location";
import * as Linking from "expo-linking";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

interface LocationData {
  store_name: string | null;
  latitude: number | null;
  longitude: number | null;
}

interface LocationPickerProps {
  value: LocationData;
  onChange: (location: LocationData) => void;
}

function WebFallback({ theme }: { theme: any }) {
  return (
    <View style={[styles.webFallback, { backgroundColor: theme.backgroundSecondary }]}>
      <Feather name="map-pin" size={24} color={theme.textSecondary} />
      <ThemedText style={[styles.webFallbackText, { color: theme.textSecondary }]}>
        Map feature is available in the Expo Go app on your phone
      </ThemedText>
    </View>
  );
}

function MapLoading({ theme }: { theme: any }) {
  return (
    <View style={[styles.mapFallback, { backgroundColor: theme.backgroundSecondary }]}>
      <ActivityIndicator size="large" color={theme.primary} />
      <ThemedText style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>
        Loading map...
      </ThemedText>
    </View>
  );
}

export function LocationPicker({ value, onChange }: LocationPickerProps) {
  const { theme, isDark } = useTheme();
  const [permission, setPermission] = useState<Location.PermissionStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(!!value.latitude);
  const [MapComponents, setMapComponents] = useState<{
    MapView: React.ComponentType<any>;
    Marker: React.ComponentType<any>;
    PROVIDER_GOOGLE: any;
  } | null>(null);

  useEffect(() => {
    checkPermission();
    if (Platform.OS !== "web") {
      loadMapComponents();
    }
  }, []);

  const loadMapComponents = async () => {
    try {
      const Maps = await import("react-native-maps");
      setMapComponents({
        MapView: Maps.default,
        Marker: Maps.Marker,
        PROVIDER_GOOGLE: Maps.PROVIDER_GOOGLE,
      });
    } catch (e) {
      console.error("Failed to load maps:", e);
    }
  };

  const checkPermission = async () => {
    const { status } = await Location.getForegroundPermissionsAsync();
    setPermission(status);
  };

  const requestPermission = async (): Promise<boolean> => {
    const { status, canAskAgain } = await Location.requestForegroundPermissionsAsync();
    setPermission(status);

    if (status === "denied" && !canAskAgain && Platform.OS !== "web") {
      Alert.alert(
        "Location Access Required",
        "To pin store locations on the map, please enable location access in Settings.",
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
  };

  const getCurrentLocation = async () => {
    setLoading(true);
    try {
      if (permission !== "granted") {
        const granted = await requestPermission();
        if (!granted) {
          setLoading(false);
          return;
        }
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      onChange({
        ...value,
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
      setExpanded(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (error) {
      Alert.alert("Error", "Could not get your current location. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleMapPress = (event: any) => {
    const { latitude, longitude } = event.nativeEvent.coordinate;
    onChange({
      ...value,
      latitude,
      longitude,
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const clearLocation = () => {
    onChange({
      store_name: null,
      latitude: null,
      longitude: null,
    });
    setExpanded(false);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const hasLocation = value.latitude !== null && value.longitude !== null;

  if (Platform.OS === "web") {
    return (
      <View style={styles.container}>
        <TextInput
          style={[
            styles.storeInput,
            {
              backgroundColor: theme.backgroundDefault,
              color: theme.text,
              borderColor: theme.border,
            },
          ]}
          value={value.store_name || ""}
          onChangeText={(text) => onChange({ ...value, store_name: text || null })}
          placeholder="Store name (optional)"
          placeholderTextColor={theme.textSecondary}
        />
        <WebFallback theme={theme} />
      </View>
    );
  }

  const { MapView, Marker, PROVIDER_GOOGLE } = MapComponents || {};

  return (
    <View style={styles.container}>
      <View style={styles.storeNameRow}>
        <TextInput
          style={[
            styles.storeInput,
            {
              backgroundColor: theme.backgroundDefault,
              color: theme.text,
              borderColor: theme.border,
            },
          ]}
          value={value.store_name || ""}
          onChangeText={(text) => onChange({ ...value, store_name: text || null })}
          placeholder="Store name (optional)"
          placeholderTextColor={theme.textSecondary}
        />
        <Pressable
          onPress={getCurrentLocation}
          style={[styles.locationButton, { backgroundColor: theme.primary }]}
          disabled={loading}
        >
          <Feather
            name={loading ? "loader" : "crosshair"}
            size={18}
            color="#FFFFFF"
          />
        </Pressable>
      </View>

      {!expanded && !hasLocation ? (
        <Pressable
          onPress={() => {
            setExpanded(true);
            if (permission !== "granted") {
              getCurrentLocation();
            }
          }}
          style={[styles.expandButton, { backgroundColor: theme.backgroundSecondary }]}
        >
          <Feather name="map" size={18} color={theme.textSecondary} />
          <ThemedText style={[styles.expandText, { color: theme.textSecondary }]}>
            Add map pin for store location
          </ThemedText>
          <Feather name="chevron-down" size={16} color={theme.textSecondary} />
        </Pressable>
      ) : null}

      {expanded || hasLocation ? (
        <View style={styles.mapSection}>
          <View style={styles.mapHeader}>
            <ThemedText style={[styles.mapLabel, { color: theme.textSecondary }]}>
              Tap the map to set location
            </ThemedText>
            {hasLocation ? (
              <Pressable onPress={clearLocation} hitSlop={8}>
                <ThemedText style={[styles.clearText, { color: theme.error }]}>
                  Clear
                </ThemedText>
              </Pressable>
            ) : null}
          </View>

          <View style={[styles.mapContainer, { borderColor: theme.border }]}>
            {MapView ? (
              <MapView
                style={styles.map}
                provider={Platform.OS === "android" ? PROVIDER_GOOGLE : undefined}
                initialRegion={{
                  latitude: value.latitude || 37.78825,
                  longitude: value.longitude || -122.4324,
                  latitudeDelta: 0.01,
                  longitudeDelta: 0.01,
                }}
                region={
                  hasLocation
                    ? {
                        latitude: value.latitude!,
                        longitude: value.longitude!,
                        latitudeDelta: 0.01,
                        longitudeDelta: 0.01,
                      }
                    : undefined
                }
                onPress={handleMapPress}
                showsUserLocation
                showsMyLocationButton={false}
                userInterfaceStyle={isDark ? "dark" : "light"}
              >
                {hasLocation && Marker ? (
                  <Marker
                    coordinate={{
                      latitude: value.latitude!,
                      longitude: value.longitude!,
                    }}
                    title={value.store_name || "Store Location"}
                  />
                ) : null}
              </MapView>
            ) : (
              <MapLoading theme={theme} />
            )}
          </View>

          {hasLocation ? (
            <ThemedText style={[styles.coordsText, { color: theme.textSecondary }]}>
              {value.latitude!.toFixed(6)}, {value.longitude!.toFixed(6)}
            </ThemedText>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.sm,
  },
  storeNameRow: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  storeInput: {
    flex: 1,
    height: 48,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.md,
    fontSize: 16,
    borderWidth: 1,
  },
  locationButton: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.sm,
    justifyContent: "center",
    alignItems: "center",
  },
  expandButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.sm,
  },
  expandText: {
    flex: 1,
    fontSize: 14,
  },
  mapSection: {
    gap: Spacing.xs,
  },
  mapHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  mapLabel: {
    fontSize: 12,
  },
  clearText: {
    fontSize: 13,
    fontWeight: "600",
  },
  mapContainer: {
    height: 200,
    borderRadius: BorderRadius.md,
    overflow: "hidden",
    borderWidth: 1,
  },
  map: {
    flex: 1,
  },
  mapFallback: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  coordsText: {
    fontSize: 11,
    textAlign: "center",
  },
  webFallback: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    alignItems: "center",
    gap: Spacing.sm,
  },
  webFallbackText: {
    fontSize: 13,
    textAlign: "center",
  },
});
