import React, { useState } from "react";
import {
  View,
  StyleSheet,
  TextInput,
  Alert,
  ActivityIndicator,
  Pressable,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, {
  FadeInDown,
  FadeInUp,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/hooks/useAuth";
import { Spacing, BorderRadius } from "@/constants/theme";

export default function AuthScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { signIn, signUp, isConfigured } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async () => {
    const trimmedEmail = email.trim().toLowerCase();
    
    if (!trimmedEmail || !password.trim()) {
      Alert.alert("Missing Information", "Please enter both email and password");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      Alert.alert("Invalid Email", "Please enter a valid email address");
      return;
    }

    if (password.length < 6) {
      Alert.alert("Password Too Short", "Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    try {
      if (isSignUp) {
        await signUp(trimmedEmail, password);
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        Alert.alert(
          "Account Created",
          "Please check your email to verify your account, then sign in.",
          [{ text: "OK", onPress: () => setIsSignUp(false) }]
        );
        setPassword("");
      } else {
        await signIn(trimmedEmail, password);
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "An error occurred";
      Alert.alert("Error", message);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsSignUp(!isSignUp);
    setPassword("");
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  if (!isConfigured) {
    return (
      <View
        style={[
          styles.container,
          {
            backgroundColor: theme.backgroundRoot,
            paddingTop: insets.top + Spacing["4xl"],
            paddingBottom: insets.bottom + Spacing.xl,
          },
        ]}
      >
        <View style={styles.content}>
          <View style={[styles.iconContainer, { backgroundColor: theme.errorLight }]}>
            <Feather name="alert-circle" size={48} color={theme.error} />
          </View>
          <ThemedText type="h3" style={styles.title}>
            Setup Required
          </ThemedText>
          <ThemedText style={[styles.subtitle, { color: theme.textSecondary }]}>
            Supabase credentials are not configured. Please add EXPO_PUBLIC_SUPABASE_URL
            and EXPO_PUBLIC_SUPABASE_ANON_KEY to your environment variables.
          </ThemedText>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAwareScrollViewCompat
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        flexGrow: 1,
        paddingTop: insets.top + Spacing["4xl"],
        paddingBottom: insets.bottom + Spacing["2xl"],
        paddingHorizontal: Spacing.xl,
      }}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.content}>
        <Animated.View
          entering={FadeInDown.duration(600).delay(100)}
          style={styles.headerSection}
        >
          <View style={[styles.iconContainer, { backgroundColor: theme.primaryLight }]}>
            <Feather name="shopping-bag" size={48} color={theme.primary} />
          </View>

          <ThemedText type="h2" style={styles.title}>
            Grocery List
          </ThemedText>
          <ThemedText style={[styles.subtitle, { color: theme.textSecondary }]}>
            {isSignUp
              ? "Create an account to save your lists"
              : "Sign in to access your grocery list"}
          </ThemedText>
        </Animated.View>

        <Animated.View
          entering={FadeInUp.duration(600).delay(300)}
          style={styles.form}
        >
          <View style={styles.inputContainer}>
            <View style={[styles.inputIcon, { backgroundColor: theme.backgroundSecondary }]}>
              <Feather name="mail" size={18} color={theme.textSecondary} />
            </View>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.backgroundDefault,
                  color: theme.text,
                  borderColor: theme.border,
                },
              ]}
              value={email}
              onChangeText={setEmail}
              placeholder="Email address"
              placeholderTextColor={theme.textSecondary}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              autoCorrect={false}
              returnKeyType="next"
            />
          </View>

          <View style={styles.inputContainer}>
            <View style={[styles.inputIcon, { backgroundColor: theme.backgroundSecondary }]}>
              <Feather name="lock" size={18} color={theme.textSecondary} />
            </View>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.backgroundDefault,
                  color: theme.text,
                  borderColor: theme.border,
                  paddingRight: 52,
                },
              ]}
              value={password}
              onChangeText={setPassword}
              placeholder="Password"
              placeholderTextColor={theme.textSecondary}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoComplete="password"
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
            />
            <Pressable
              style={styles.passwordToggle}
              onPress={() => {
                setShowPassword(!showPassword);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              hitSlop={8}
            >
              <Feather
                name={showPassword ? "eye-off" : "eye"}
                size={18}
                color={theme.textSecondary}
              />
            </Pressable>
          </View>

          <Button
            onPress={handleSubmit}
            disabled={loading || !email.trim() || !password.trim()}
            style={styles.submitButton}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : isSignUp ? (
              "Create Account"
            ) : (
              "Sign In"
            )}
          </Button>

          <View style={styles.switchContainer}>
            <ThemedText style={[styles.switchText, { color: theme.textSecondary }]}>
              {isSignUp ? "Already have an account?" : "Don't have an account?"}
            </ThemedText>
            <Pressable onPress={toggleMode} hitSlop={8}>
              <ThemedText style={[styles.switchLink, { color: theme.primary }]}>
                {isSignUp ? "Sign In" : "Sign Up"}
              </ThemedText>
            </Pressable>
          </View>
        </Animated.View>
      </View>

      <Animated.View
        entering={FadeInUp.duration(600).delay(500)}
        style={styles.footer}
      >
        <ThemedText style={[styles.footerText, { color: theme.textSecondary }]}>
          Your data is securely stored and synced
        </ThemedText>
        <View style={styles.securityBadge}>
          <Feather name="shield" size={14} color={theme.primary} />
          <ThemedText style={[styles.securityText, { color: theme.primary }]}>
            Secure
          </ThemedText>
        </View>
      </Animated.View>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
  },
  content: {
    flex: 1,
    justifyContent: "center",
  },
  headerSection: {
    alignItems: "center",
    marginBottom: Spacing["3xl"],
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  title: {
    textAlign: "center",
    marginBottom: Spacing.sm,
  },
  subtitle: {
    textAlign: "center",
    fontSize: 15,
    paddingHorizontal: Spacing.lg,
    lineHeight: 22,
  },
  form: {
    gap: Spacing.lg,
  },
  inputContainer: {
    position: "relative",
    flexDirection: "row",
    alignItems: "center",
  },
  inputIcon: {
    position: "absolute",
    left: 0,
    width: 48,
    height: "100%",
    borderTopLeftRadius: BorderRadius.sm,
    borderBottomLeftRadius: BorderRadius.sm,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
  },
  input: {
    flex: 1,
    height: Spacing.inputHeight,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.lg,
    paddingLeft: 56,
    fontSize: 16,
    borderWidth: 1,
  },
  passwordToggle: {
    position: "absolute",
    right: Spacing.lg,
    height: "100%",
    justifyContent: "center",
  },
  submitButton: {
    marginTop: Spacing.sm,
  },
  switchContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: Spacing.xs,
    marginTop: Spacing.md,
  },
  switchText: {
    fontSize: 14,
  },
  switchLink: {
    fontSize: 14,
    fontWeight: "600",
  },
  footer: {
    alignItems: "center",
    paddingTop: Spacing.xl,
  },
  footerText: {
    fontSize: 13,
    marginBottom: Spacing.sm,
  },
  securityBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  securityText: {
    fontSize: 12,
    fontWeight: "600",
  },
});
