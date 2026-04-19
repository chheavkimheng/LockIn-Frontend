// LoginScreen.tsx
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import React, { useRef, useState } from "react";
import {
  Alert,
  Animated,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Colors } from "../../constants/theme";
import { login } from "../../services/auth";

WebBrowser.maybeCompleteAuthSession();

// ─── OAuth config ─────────────────────────────────────────────────────────────
// Replace these with your actual client IDs / redirect URIs
const GOOGLE_AUTH_URL =
  "https://accounts.google.com/o/oauth2/v2/auth?" +
  new URLSearchParams({
    client_id: "YOUR_GOOGLE_CLIENT_ID",
    redirect_uri: "YOUR_REDIRECT_URI",
    response_type: "token",
    scope: "openid email profile",
  }).toString();

const FACEBOOK_AUTH_URL =
  "https://www.facebook.com/dialog/oauth?" +
  new URLSearchParams({
    client_id: "YOUR_FACEBOOK_APP_ID",
    redirect_uri: "YOUR_REDIRECT_URI",
    response_type: "token",
    scope: "email,public_profile",
  }).toString();

// ─── Validation helpers ───────────────────────────────────────────────────────
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateEmail(value: string): string | null {
  if (!value.trim()) return "Email is required.";
  if (!EMAIL_REGEX.test(value.trim()))
    return "Enter a valid email address (e.g. you@example.com).";
  return null;
}

function validatePassword(value: string): string | null {
  if (!value) return "Password is required.";
  if (value.length < 8) return "Password must be at least 8 characters.";
  if (!/[A-Z]/.test(value))
    return "Password must contain at least 1 uppercase letter.";
  if (!/[0-9]/.test(value)) return "Password must contain at least 1 number.";
  return null;
}

interface FormErrors {
  email: string | null;
  password: string | null;
}

interface FormTouched {
  email: boolean;
  password: boolean;
}

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const [errors, setErrors] = useState<FormErrors>({
    email: null,
    password: null,
  });
  const [touched, setTouched] = useState<FormTouched>({
    email: false,
    password: false,
  });

  const btnScale = useRef(new Animated.Value(1)).current;
  const formOpacity = useRef(new Animated.Value(0)).current;
  const formY = useRef(new Animated.Value(40)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(formOpacity, {
        toValue: 1,
        duration: 700,
        useNativeDriver: true,
      }),
      Animated.spring(formY, {
        toValue: 0,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, [formOpacity, formY]);

  const validateField = (
    field: keyof FormErrors,
    value: string,
  ): string | null => {
    let error: string | null = null;
    if (field === "email") error = validateEmail(value);
    if (field === "password") error = validatePassword(value);
    setErrors((prev) => ({ ...prev, [field]: error }));
    return error;
  };

  const handleBlur = (field: keyof FormErrors, value: string): void => {
    setFocusedField(null);
    setTouched((prev) => ({ ...prev, [field]: true }));
    validateField(field, value);
  };

  const handleLogin = async (): Promise<void> => {
    setTouched({ email: true, password: true });

    const emailErr = validateEmail(email);
    const passwordErr = validatePassword(password);
    setErrors({ email: emailErr, password: passwordErr });

    if (emailErr || passwordErr) return;

    try {
      await login(email, password);
      router.replace("/onboarding/welcome");
    } catch (error: any) {
      console.error(error);
      Alert.alert("Login Failed", error.message || "Something went wrong.");
    }
  };

  const handleGoogleLogin = async (): Promise<void> => {
    try {
      const result = await WebBrowser.openAuthSessionAsync(
        GOOGLE_AUTH_URL,
        "YOUR_REDIRECT_URI",
      );
      if (result.type === "success") {
        // TODO: Exchange token with your backend
        console.log("Google auth result:", result.url);
        router.replace("/onboarding/welcome");
      }
    } catch (error: any) {
      Alert.alert(
        "Google Login Failed",
        error.message || "Something went wrong.",
      );
    }
  };

  const handleFacebookLogin = async (): Promise<void> => {
    try {
      const result = await WebBrowser.openAuthSessionAsync(
        FACEBOOK_AUTH_URL,
        "YOUR_REDIRECT_URI",
      );
      if (result.type === "success") {
        // TODO: Exchange token with your backend
        console.log("Facebook auth result:", result.url);
        router.replace("/onboarding/welcome");
      }
    } catch (error: any) {
      Alert.alert(
        "Facebook Login Failed",
        error.message || "Something went wrong.",
      );
    }
  };

  const showEmailError = touched.email && errors.email;
  const showPasswordError = touched.password && errors.password;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      <KeyboardAvoidingView
        style={styles.inner}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        {/* Back button */}
        <Pressable
          style={styles.backBtn}
          onPress={() => router.replace("/")}
          android_ripple={{
            color: Colors.border,
            borderless: true,
            radius: 21,
          }}
        >
          <Ionicons name="chevron-back" size={22} color={Colors.text} />
        </Pressable>

        {/* Header */}
        <Animated.View
          style={[
            styles.header,
            { opacity: formOpacity, transform: [{ translateY: formY }] },
          ]}
        >
          <View style={styles.badge}>
            <View style={styles.badgePill}>
              <Text style={styles.badgePillText}>FOR</Text>
            </View>
            <Text style={styles.badgeLabel}>YOUR FITNESS</Text>
          </View>
          <Text style={styles.title}>Welcome{"\n"}Back</Text>
          <Text style={styles.subtitle}>
            Sign in to continue your fitness journey
          </Text>
        </Animated.View>

        {/* Form */}
        <Animated.View
          style={[
            styles.form,
            { opacity: formOpacity, transform: [{ translateY: formY }] },
          ]}
        >
          {/* Email */}
          <View style={styles.inputWrapper}>
            <Text style={styles.inputLabel}>EMAIL</Text>
            <View
              style={[
                styles.inputBox,
                focusedField === "email" && styles.inputBoxFocused,
                showEmailError && styles.inputBoxError,
              ]}
            >
              <Ionicons
                name="mail-outline"
                size={18}
                color={
                  showEmailError
                    ? "#FF5A5A"
                    : focusedField === "email"
                      ? Colors.primary
                      : Colors.textTertiary
                }
              />
              <TextInput
                style={styles.input}
                placeholder="you@example.com"
                placeholderTextColor={Colors.textTertiary}
                value={email}
                onChangeText={(v: string) => {
                  setEmail(v);
                  if (touched.email) validateField("email", v);
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                onFocus={() => setFocusedField("email")}
                onBlur={() => handleBlur("email", email)}
                selectionColor={Colors.primary}
              />
            </View>
            {showEmailError && (
              <View style={styles.errorRow}>
                <Ionicons name="warning-outline" size={13} color="#FF5A5A" />
                <Text style={styles.errorText}>{errors.email}</Text>
              </View>
            )}
          </View>

          {/* Password */}
          <View style={styles.inputWrapper}>
            <Text style={styles.inputLabel}>PASSWORD</Text>
            <View
              style={[
                styles.inputBox,
                focusedField === "password" && styles.inputBoxFocused,
                showPasswordError && styles.inputBoxError,
              ]}
            >
              <Ionicons
                name="lock-closed-outline"
                size={18}
                color={
                  showPasswordError
                    ? "#FF5A5A"
                    : focusedField === "password"
                      ? Colors.primary
                      : Colors.textTertiary
                }
              />
              <TextInput
                style={styles.input}
                placeholder="••••••••"
                placeholderTextColor={Colors.textTertiary}
                value={password}
                onChangeText={(v: string) => {
                  setPassword(v);
                  if (touched.password) validateField("password", v);
                }}
                secureTextEntry={!showPassword}
                onFocus={() => setFocusedField("password")}
                onBlur={() => handleBlur("password", password)}
                selectionColor={Colors.primary}
              />
              <Pressable onPress={() => setShowPassword(!showPassword)}>
                <Ionicons
                  name={showPassword ? "eye-off-outline" : "eye-outline"}
                  size={18}
                  color={Colors.textTertiary}
                />
              </Pressable>
            </View>
            {showPasswordError && (
              <View style={styles.errorRow}>
                <Ionicons name="warning-outline" size={13} color="#FF5A5A" />
                <Text style={styles.errorText}>{errors.password}</Text>
              </View>
            )}
          </View>

          {/* Forgot password */}
          <Pressable
            style={styles.forgotBtn}
            onPress={() => console.log("Forgot password")}
          >
            <Text style={styles.forgotText}>Forgot password?</Text>
          </Pressable>

          {/* Login button */}
          <Animated.View style={{ transform: [{ scale: btnScale }] }}>
            <Pressable
              style={styles.loginBtn}
              onPressIn={() =>
                Animated.spring(btnScale, {
                  toValue: 0.96,
                  useNativeDriver: true,
                }).start()
              }
              onPressOut={() =>
                Animated.spring(btnScale, {
                  toValue: 1,
                  friction: 5,
                  useNativeDriver: true,
                }).start()
              }
              onPress={handleLogin}
            >
              <Text style={styles.loginBtnText}>LOG IN</Text>
            </Pressable>
          </Animated.View>

          <View style={styles.orRow}>
            <View style={styles.divider} />
            <Text style={styles.orText}>or continue with</Text>
            <View style={styles.divider} />
          </View>

          <View style={styles.socialRow}>
            <Pressable style={styles.socialBtn} onPress={handleGoogleLogin}>
              <Ionicons name="logo-google" size={18} color={Colors.text} />
              <Text style={styles.socialLabel}>Google</Text>
            </Pressable>
            <Pressable style={styles.socialBtn} onPress={handleFacebookLogin}>
              <Ionicons name="logo-facebook" size={18} color={Colors.text} />
              <Text style={styles.socialLabel}>Facebook</Text>
            </Pressable>
          </View>

          <View style={styles.signupRow}>
            <Text style={styles.signupHint}>Don&apos;t have an account? </Text>
            <Pressable onPress={() => router.push("/(auth)/register")}>
              <Text style={styles.signupLink}>Sign Up</Text>
            </Pressable>
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  inner: { flex: 1, paddingHorizontal: 28, paddingTop: 60, paddingBottom: 32 },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Colors.surfaceElevated,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 28,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  header: { marginBottom: 36 },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    gap: 8,
  },
  badgePill: {
    backgroundColor: Colors.primary,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  badgePillText: {
    color: Colors.text,
    fontWeight: "800",
    fontSize: 12,
    letterSpacing: 1,
  },
  badgeLabel: {
    color: Colors.text,
    fontWeight: "700",
    fontSize: 15,
    letterSpacing: 3,
  },
  title: {
    fontSize: 52,
    fontWeight: "900",
    color: Colors.text,
    lineHeight: 56,
    marginBottom: 10,
  },
  subtitle: { fontSize: 15, color: Colors.textSecondary, fontWeight: "400" },
  form: { flex: 1 },
  inputWrapper: { marginBottom: 18 },
  inputLabel: {
    color: Colors.textTertiary,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 2,
    marginBottom: 8,
  },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === "ios" ? 16 : 4,
    gap: 10,
  },
  inputBoxFocused: {
    borderColor: Colors.primary,
    backgroundColor: Colors.surfaceElevated,
  },
  inputBoxError: { borderColor: "#FF5A5A", backgroundColor: "#FF5A5A10" },
  input: {
    flex: 1,
    color: Colors.text,
    fontSize: 15,
    fontWeight: "500",
  },
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
    gap: 6,
  },
  errorText: {
    flex: 1,
    color: "#FF5A5A",
    fontSize: 12,
    fontWeight: "500",
    lineHeight: 16,
  },
  forgotBtn: { alignSelf: "flex-end", marginBottom: 28, marginTop: 4 },
  forgotText: { color: Colors.primary, fontSize: 13, fontWeight: "600" },
  loginBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 40,
    paddingVertical: 18,
    alignItems: "center",
    shadowColor: Colors.accentGlow,
    shadowOpacity: 0.4,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  loginBtnText: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: 4,
  },
  orRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 24,
    gap: 12,
  },
  divider: { flex: 1, height: 1, backgroundColor: Colors.border },
  orText: { color: Colors.textSecondary, fontSize: 13 },
  socialRow: { flexDirection: "row", gap: 14, marginBottom: 32 },
  socialBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.surface,
    borderRadius: 14,
    paddingVertical: 14,
    gap: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  socialLabel: { color: Colors.text, fontSize: 14, fontWeight: "600" },
  signupRow: { flexDirection: "row", justifyContent: "center" },
  signupHint: { color: Colors.textSecondary, fontSize: 14 },
  signupLink: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: "800",
    textDecorationLine: "underline",
  },
});
