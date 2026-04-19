// RegisterScreen.tsx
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
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Colors } from "../../constants/theme";
import { register } from "../../services/auth";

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
const NAME_REGEX = /^[A-Za-zÀ-ÖØ-öø-ÿ]+([\s'-][A-Za-zÀ-ÖØ-öø-ÿ]+)+$/;

function validateFullName(value: string): string | null {
  if (!value.trim()) return "Full name is required.";
  if (!NAME_REGEX.test(value.trim()))
    return "Enter your first and last name (letters only, e.g. Jane Doe).";
  return null;
}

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

function validateConfirmPassword(
  password: string,
  confirmValue: string,
): string | null {
  if (!confirmValue) return "Please confirm your password.";
  if (confirmValue !== password) return "Passwords do not match.";
  return null;
}

type FieldKey = "fullName" | "email" | "password" | "confirmPassword";
const FIELDS: FieldKey[] = ["fullName", "email", "password", "confirmPassword"];

interface FormErrors {
  fullName: string | null;
  email: string | null;
  password: string | null;
  confirmPassword: string | null;
}

interface FormTouched {
  fullName: boolean;
  email: boolean;
  password: boolean;
  confirmPassword: boolean;
}

interface FormValues {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export default function RegisterScreen() {
  const router = useRouter();
  const [fullName, setFullName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState<boolean>(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [agreedToTerms, setAgreedToTerms] = useState<boolean>(false);

  const [errors, setErrors] = useState<FormErrors>({
    fullName: null,
    email: null,
    password: null,
    confirmPassword: null,
  });
  const [touched, setTouched] = useState<FormTouched>({
    fullName: false,
    email: false,
    password: false,
    confirmPassword: false,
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

  const getFieldError = (field: FieldKey, value: string): string | null => {
    switch (field) {
      case "fullName":
        return validateFullName(value);
      case "email":
        return validateEmail(value);
      case "password":
        return validatePassword(value);
      case "confirmPassword":
        return validateConfirmPassword(password, value);
      default:
        return null;
    }
  };

  const validateField = (field: FieldKey, value: string): string | null => {
    const error = getFieldError(field, value);
    setErrors((prev) => ({ ...prev, [field]: error }));
    return error;
  };

  const handleBlur = (field: FieldKey, value: string): void => {
    setFocusedField(null);
    setTouched((prev) => ({ ...prev, [field]: true }));
    validateField(field, value);
  };

  const handleRegister = async (): Promise<void> => {
    const allTouched = Object.fromEntries(
      FIELDS.map((f) => [f, true]),
    ) as unknown as FormTouched;
    setTouched(allTouched);

    const currentValues: FormValues = {
      fullName,
      email,
      password,
      confirmPassword,
    };
    const newErrors = Object.fromEntries(
      FIELDS.map((f) => [f, getFieldError(f, currentValues[f])]),
    ) as unknown as FormErrors;
    setErrors(newErrors);

    const hasError = FIELDS.some((f) => newErrors[f]);
    if (hasError) return;
    if (!agreedToTerms) {
      Alert.alert("Terms Required", "You must agree to the Terms of Service.");
      return;
    }

    try {
      await register(fullName, email, password);
      router.replace("/onboarding/welcome");
    } catch (error: any) {
      console.error(error);
      Alert.alert(
        "Registration Failed",
        error.message || "Something went wrong.",
      );
    }
  };

  const handleGoogleSignup = async (): Promise<void> => {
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
        "Google Sign-Up Failed",
        error.message || "Something went wrong.",
      );
    }
  };

  const handleFacebookSignup = async (): Promise<void> => {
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
        "Facebook Sign-Up Failed",
        error.message || "Something went wrong.",
      );
    }
  };

  const showErr = (field: FieldKey): string | null =>
    touched[field] ? errors[field] : null;

  const getIconColor = (field: FieldKey) => {
    if (showErr(field)) return "#FF5A5A";
    if (focusedField === field) return Colors.primary;
    return Colors.textTertiary;
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      <KeyboardAvoidingView
        style={styles.inner}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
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
            <Text style={styles.title}>Create{"\n"}Account</Text>
            <Text style={styles.subtitle}>
              Start your fitness journey today
            </Text>
          </Animated.View>

          {/* Form */}
          <Animated.View
            style={[
              styles.form,
              { opacity: formOpacity, transform: [{ translateY: formY }] },
            ]}
          >
            {/* Full Name */}
            <View style={styles.inputWrapper}>
              <Text style={styles.inputLabel}>FULL NAME</Text>
              <View
                style={[
                  styles.inputBox,
                  focusedField === "fullName" && styles.inputBoxFocused,
                  showErr("fullName") && styles.inputBoxError,
                ]}
              >
                <Ionicons
                  name="person-outline"
                  size={18}
                  color={getIconColor("fullName")}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Jane Doe"
                  placeholderTextColor={Colors.textTertiary}
                  value={fullName}
                  onChangeText={(v: string) => {
                    setFullName(v);
                    if (touched.fullName) validateField("fullName", v);
                  }}
                  autoCapitalize="words"
                  onFocus={() => setFocusedField("fullName")}
                  onBlur={() => handleBlur("fullName", fullName)}
                  selectionColor={Colors.primary}
                />
              </View>
              {showErr("fullName") && (
                <View style={styles.errorRow}>
                  <Ionicons name="warning-outline" size={13} color="#FF5A5A" />
                  <Text style={styles.errorText}>{errors.fullName}</Text>
                </View>
              )}
            </View>

            {/* Email */}
            <View style={styles.inputWrapper}>
              <Text style={styles.inputLabel}>EMAIL</Text>
              <View
                style={[
                  styles.inputBox,
                  focusedField === "email" && styles.inputBoxFocused,
                  showErr("email") && styles.inputBoxError,
                ]}
              >
                <Ionicons
                  name="mail-outline"
                  size={18}
                  color={getIconColor("email")}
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
              {showErr("email") && (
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
                  showErr("password") && styles.inputBoxError,
                ]}
              >
                <Ionicons
                  name="lock-closed-outline"
                  size={18}
                  color={getIconColor("password")}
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
              {showErr("password") && (
                <View style={styles.errorRow}>
                  <Ionicons name="warning-outline" size={13} color="#FF5A5A" />
                  <Text style={styles.errorText}>{errors.password}</Text>
                </View>
              )}
              {!showErr("password") && password.length > 0 && (
                <Text style={styles.hintText}>
                  Must be 8+ chars, 1 uppercase, 1 number
                </Text>
              )}
            </View>

            {/* Confirm Password */}
            <View style={styles.inputWrapper}>
              <Text style={styles.inputLabel}>CONFIRM PASSWORD</Text>
              <View
                style={[
                  styles.inputBox,
                  focusedField === "confirmPassword" && styles.inputBoxFocused,
                  showErr("confirmPassword") && styles.inputBoxError,
                ]}
              >
                <Ionicons
                  name="lock-closed-outline"
                  size={18}
                  color={getIconColor("confirmPassword")}
                />
                <TextInput
                  style={styles.input}
                  placeholder="••••••••"
                  placeholderTextColor={Colors.textTertiary}
                  value={confirmPassword}
                  onChangeText={(v: string) => {
                    setConfirmPassword(v);
                    if (touched.confirmPassword)
                      validateField("confirmPassword", v);
                  }}
                  secureTextEntry={!showConfirmPassword}
                  onFocus={() => setFocusedField("confirmPassword")}
                  onBlur={() => handleBlur("confirmPassword", confirmPassword)}
                  selectionColor={Colors.primary}
                />
                <Pressable
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  <Ionicons
                    name={
                      showConfirmPassword ? "eye-off-outline" : "eye-outline"
                    }
                    size={18}
                    color={Colors.textTertiary}
                  />
                </Pressable>
              </View>
              {showErr("confirmPassword") && (
                <View style={styles.errorRow}>
                  <Ionicons name="warning-outline" size={13} color="#FF5A5A" />
                  <Text style={styles.errorText}>{errors.confirmPassword}</Text>
                </View>
              )}
            </View>

            {/* Terms */}
            <Pressable
              style={styles.termsRow}
              onPress={() => setAgreedToTerms(!agreedToTerms)}
            >
              <View
                style={[
                  styles.checkbox,
                  agreedToTerms && styles.checkboxChecked,
                ]}
              >
                {agreedToTerms && (
                  <Ionicons name="checkmark" size={14} color={Colors.text} />
                )}
              </View>
              <Text style={styles.termsText}>
                I agree to the{" "}
                <Text style={styles.termsLink}>Terms of Service</Text> and{" "}
                <Text style={styles.termsLink}>Privacy Policy</Text>
              </Text>
            </Pressable>

            {/* Register button */}
            <Animated.View style={{ transform: [{ scale: btnScale }] }}>
              <Pressable
                style={[
                  styles.registerBtn,
                  !agreedToTerms && styles.registerBtnDisabled,
                ]}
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
                onPress={handleRegister}
                disabled={!agreedToTerms}
              >
                <Text style={styles.registerBtnText}>CREATE ACCOUNT</Text>
              </Pressable>
            </Animated.View>

            <View style={styles.orRow}>
              <View style={styles.divider} />
              <Text style={styles.orText}>or sign up with</Text>
              <View style={styles.divider} />
            </View>

            <View style={styles.socialRow}>
              <Pressable style={styles.socialBtn} onPress={handleGoogleSignup}>
                <Ionicons name="logo-google" size={18} color={Colors.text} />
                <Text style={styles.socialLabel}>Google</Text>
              </Pressable>
              <Pressable
                style={styles.socialBtn}
                onPress={handleFacebookSignup}
              >
                <Ionicons name="logo-facebook" size={18} color={Colors.text} />
                <Text style={styles.socialLabel}>Facebook</Text>
              </Pressable>
            </View>

            <View style={styles.loginRow}>
              <Text style={styles.loginHint}>Already have an account? </Text>
              <Pressable onPress={() => router.push("/(auth)/login")}>
                <Text style={styles.loginLink}>Log In</Text>
              </Pressable>
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  inner: { flex: 1 },
  scrollContent: { paddingHorizontal: 28, paddingTop: 60, paddingBottom: 40 },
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
    color: Colors.text,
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
  hintText: {
    color: Colors.textTertiary,
    fontSize: 11,
    marginTop: 6,
    lineHeight: 16,
  },
  termsRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 28,
    marginTop: 4,
    gap: 12,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  checkboxChecked: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  termsText: {
    flex: 1,
    color: Colors.textSecondary,
    fontSize: 13,
    lineHeight: 20,
  },
  termsLink: { color: Colors.primary, fontWeight: "600" },
  registerBtn: {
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
  registerBtnDisabled: { opacity: 0.5, shadowOpacity: 0, elevation: 0 },
  registerBtnText: {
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
  loginRow: { flexDirection: "row", justifyContent: "center" },
  loginHint: { color: Colors.textSecondary, fontSize: 14 },
  loginLink: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: "800",
    textDecorationLine: "underline",
  },
});
