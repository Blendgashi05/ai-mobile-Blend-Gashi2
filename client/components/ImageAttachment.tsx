import React, { useState } from "react";
import {
  View,
  StyleSheet,
  Pressable,
  Alert,
  ActivityIndicator,
  Platform,
} from "react-native";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/hooks/useAuth";
import { uploadGroceryImage, deleteGroceryImage } from "@/lib/supabase";
import { Spacing, BorderRadius } from "@/constants/theme";

interface ImageAttachmentProps {
  value: string | null;
  onChange: (url: string | null) => void;
}

export function ImageAttachment({ value, onChange }: ImageAttachmentProps) {
  const { theme } = useTheme();
  const { user } = useAuth();
  const [uploading, setUploading] = useState(false);

  const pickImage = async (useCamera: boolean) => {
    if (!user) {
      Alert.alert("Error", "Please sign in to attach images");
      return;
    }

    try {
      let result: ImagePicker.ImagePickerResult;

      if (useCamera) {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== "granted") {
          Alert.alert(
            "Permission Required",
            "Camera access is needed to take photos. Please enable it in Settings."
          );
          return;
        }
        result = await ImagePicker.launchCameraAsync({
          mediaTypes: ["images"],
          allowsEditing: true,
          aspect: [4, 3],
          quality: 0.7,
        });
      } else {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== "granted") {
          Alert.alert(
            "Permission Required",
            "Photo library access is needed to select images. Please enable it in Settings."
          );
          return;
        }
        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          allowsEditing: true,
          aspect: [4, 3],
          quality: 0.7,
        });
      }

      if (!result.canceled && result.assets[0]) {
        setUploading(true);
        const { url, error } = await uploadGroceryImage(user.id, result.assets[0].uri);
        
        if (error) {
          throw error;
        }

        onChange(url);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (err) {
      console.error("Image pick/upload error:", err);
      Alert.alert("Upload Failed", "Could not upload the image. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const showImageOptions = () => {
    if (value) {
      Alert.alert(
        "Image Options",
        "What would you like to do?",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "View Full Image",
            onPress: () => {},
          },
          {
            text: "Replace Image",
            onPress: () => showPickerOptions(),
          },
          {
            text: "Remove Image",
            style: "destructive",
            onPress: handleRemove,
          },
        ]
      );
    } else {
      showPickerOptions();
    }
  };

  const showPickerOptions = () => {
    Alert.alert(
      "Add Photo",
      "Choose how to add a photo",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Take Photo",
          onPress: () => pickImage(true),
        },
        {
          text: "Choose from Library",
          onPress: () => pickImage(false),
        },
      ]
    );
  };

  const handleRemove = async () => {
    if (!value) return;

    try {
      await deleteGroceryImage(value);
      onChange(null);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {
      onChange(null);
    }
  };

  if (Platform.OS === "web") {
    return (
      <View style={[styles.webFallback, { backgroundColor: theme.backgroundSecondary }]}>
        <Feather name="camera" size={24} color={theme.textSecondary} />
        <ThemedText style={[styles.webFallbackText, { color: theme.textSecondary }]}>
          Photo attachments are available in the Expo Go app on your phone
        </ThemedText>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {value ? (
        <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(150)}>
          <Pressable onPress={showImageOptions} style={styles.imageContainer}>
            <Image
              source={{ uri: value }}
              style={styles.image}
              contentFit="cover"
              transition={200}
            />
            <View style={[styles.imageBadge, { backgroundColor: theme.backgroundDefault }]}>
              <Feather name="edit-2" size={14} color={theme.primary} />
            </View>
          </Pressable>
        </Animated.View>
      ) : (
        <Pressable
          onPress={showPickerOptions}
          disabled={uploading}
          style={[
            styles.addButton,
            { backgroundColor: theme.backgroundSecondary, borderColor: theme.border },
          ]}
        >
          {uploading ? (
            <ActivityIndicator size="small" color={theme.primary} />
          ) : (
            <>
              <View style={[styles.iconCircle, { backgroundColor: theme.primaryLight }]}>
                <Feather name="camera" size={20} color={theme.primary} />
              </View>
              <ThemedText style={[styles.addText, { color: theme.textSecondary }]}>
                Add receipt or product photo
              </ThemedText>
              <Feather name="plus" size={18} color={theme.textSecondary} />
            </>
          )}
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.sm,
  },
  imageContainer: {
    position: "relative",
    borderRadius: BorderRadius.md,
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: 180,
    borderRadius: BorderRadius.md,
  },
  imageBadge: {
    position: "absolute",
    top: Spacing.sm,
    right: Spacing.sm,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderStyle: "dashed",
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  addText: {
    flex: 1,
    fontSize: 14,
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
