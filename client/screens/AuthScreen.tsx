import React, { useState } from "react";
import {
  View,
  StyleSheet,
  TextInput,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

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
    if (!email.trim() || !password.trim()) {
      Alert.alert("Error", "Please enter both email and password");
      return;
    }

    if (password.length < 6) {
      Alert.alert("Error", "Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    try {
      if (isSignUp) {
        await signUp(email.trim(), password);
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        Alert.alert(
          "Account Created",
          "Please check your email to verify your account before signing in."
        );
        setIsSignUp(false);
      } else {
        await signIn(email.trim(), password);
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "An error occurred";
      Alert.alert("Error", message);
    } finally {
      setLoading(false);
    }
  };

  if (!isConfigured) {
    return (
      <View
        style={[
          styles.container,
          {
            backgroundColor: theme.backgroundRoot,
            paddingTop: insets.top + Spacing["3xl"],
            paddingBottom: insets.bottom + Spacing.xl,
          },
        ]}
      >
        <View style={styles.content}>
          <View style={[styles.iconContainer, { backgroundColor: "#FEE2E2" }]}>
            <Feather name="alert-circle" size={48} color="#EF4444" />
          </View>
          <ThemedText type="h3" style={styles.title}>
            Setup Required
          </ThemedText>
          <ThemedText style={styles.subtitle}>
            Supabase credentials are not configured. Please add SUPABASE_URL and
            SUPABASE_ANON_KEY to your environment variables.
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
        paddingTop: insets.top + Spacing["3xl"],
        paddingBottom: insets.bottom + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
    >
      <View style={styles.content}>
        <View style={[styles.iconContainer, { backgroundColor: "#D1FAE5" }]}>
          <Feather name="shopping-cart" size={48} color="#10B981" />
        </View>

        <ThemedText type="h2" style={styles.title}>
          Grocery List
        </ThemedText>
        <ThemedText style={styles.subtitle}>
          {isSignUp
            ? "Create an account to get started"
            : "Sign in to access your grocery list"}
        </ThemedText>

        <View style={styles.form}>
          <View style={styles.inputContainer}>
            <Feather
              name="mail"
              size={20}
              color="#9CA3AF"
              style={styles.inputIcon}
            />
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.backgroundDefault,
                  color: theme.text,
                },
              ]}
              value={email}
              onChangeText={setEmail}
              placeholder="Email address"
              placeholderTextColor="#9CA3AF"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              returnKeyType="next"
            />
          </View>

          <View style={styles.inputContainer}>
            <Feather
              name="lock"
              size={20}
              color="#9CA3AF"
              style={styles.inputIcon}
            />
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.backgroundDefault,
                  color: theme.text,
                  paddingRight: 48,
                },
              ]}
              value={password}
              onChangeText={setPassword}
              placeholder="Password"
              placeholderTextColor="#9CA3AF"
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoComplete="password"
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
            />
            <View style={styles.passwordToggle}>
              <Feather
                name={showPassword ? "eye-off" : "eye"}
                size={20}
                color="#9CA3AF"
                onPress={() => setShowPassword(!showPassword)}
              />
            </View>
          </View>

          <Button
            onPress={handleSubmit}
            disabled={loading || !email.trim() || !password.trim()}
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
            <ThemedText style={styles.switchText}>
              {isSignUp ? "Already have an account?" : "Don't have an account?"}
            </ThemedText>
            <ThemedText
              style={styles.switchLink}
              onPress={() => {
                setIsSignUp(!isSignUp);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
            >
              {isSignUp ? "Sign In" : "Sign Up"}
            </ThemedText>
          </View>
        </View>
      </View>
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
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing["2xl"],
  },
  title: {
    textAlign: "center",
    marginBottom: Spacing.sm,
  },
  subtitle: {
    textAlign: "center",
    opacity: 0.7,
    marginBottom: Spacing["3xl"],
    paddingHorizontal: Spacing.lg,
  },
  form: {
    width: "100%",
    gap: Spacing.lg,
  },
  inputContainer: {
    position: "relative",
  },
  inputIcon: {
    position: "absolute",
    left: Spacing.lg,
    top: 14,
    zIndex: 1,
  },
  input: {
    height: Spacing.inputHeight,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.lg,
    paddingLeft: 48,
    fontSize: 16,
  },
  passwordToggle: {
    position: "absolute",
    right: Spacing.lg,
    top: 14,
  },
  switchContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: Spacing.xs,
    marginTop: Spacing.md,
  },
  switchText: {
    opacity: 0.7,
  },
  switchLink: {
    color: "#10B981",
    fontWeight: "600",
  },
});
