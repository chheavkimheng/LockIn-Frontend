// RegisterScreen.tsx
import { useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
  Animated,
  Image,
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

// ─── Validation helpers (unchanged) ──────────────────────────────────────────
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
      alert("You must agree to the Terms of Service");
      return;
    }

    try {
      await register(fullName, email, password);
      router.replace("/(tabs)/home");
    } catch (error: any) {
      console.error(error);
      alert(error.message || "Registration failed");
    }
  };

  const showErr = (field: FieldKey): string | null =>
    touched[field] ? errors[field] : null;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      <View style={styles.blobTop} />
      <View style={styles.blobBottom} />

      <KeyboardAvoidingView
        style={styles.inner}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Back button – changed */}
          <Pressable
            style={styles.backBtn}
            onPress={() => router.replace("/")}
            android_ripple={{
              color: Colors.border,
              borderless: true,
              radius: 21,
            }}
          >
            <Image
              source={require("../../assets/images/back.png")}
              style={styles.backArrowImg}
              resizeMode="contain"
            />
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
                <Text style={styles.inputIcon}>👤</Text>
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
                  <Text style={styles.errorIcon}>⚠</Text>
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
                <Text style={styles.inputIcon}>✉</Text>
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
                  <Text style={styles.errorIcon}>⚠</Text>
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
                <Text style={styles.inputIcon}>🔒</Text>
                <TextInput
                  style={styles.input}
                  placeholder="••••••••"
                  placeholderTextColor={Colors.textTertiary}
                  value={password}
                  onChangeText={(v: string) => {
                    setPassword(v);
                    if (touched.password) validateField("password", v);
                    if (touched.confirmPassword)
                      setErrors((prev) => ({
                        ...prev,
                        confirmPassword: validateConfirmPassword(
                          v,
                          confirmPassword,
                        ),
                      }));
                  }}
                  secureTextEntry={!showPassword}
                  onFocus={() => setFocusedField("password")}
                  onBlur={() => handleBlur("password", password)}
                  selectionColor={Colors.primary}
                />
                <Pressable onPress={() => setShowPassword(!showPassword)}>
                  <Text style={styles.eyeIcon}>
                    {showPassword ? "🙈" : "👁"}
                  </Text>
                </Pressable>
              </View>
              {showErr("password") && (
                <View style={styles.errorRow}>
                  <Text style={styles.errorIcon}>⚠</Text>
                  <Text style={styles.errorText}>{errors.password}</Text>
                </View>
              )}
              {focusedField === "password" && !showErr("password") && (
                <Text style={styles.hintText}>
                  Min 8 characters · 1 uppercase · 1 number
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
                <Text style={styles.inputIcon}>🔒</Text>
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
                  <Text style={styles.eyeIcon}>
                    {showConfirmPassword ? "🙈" : "👁"}
                  </Text>
                </Pressable>
              </View>
              {showErr("confirmPassword") && (
                <View style={styles.errorRow}>
                  <Text style={styles.errorIcon}>⚠</Text>
                  <Text style={styles.errorText}>{errors.confirmPassword}</Text>
                </View>
              )}
            </View>

            {/* Terms & Conditions */}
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
                {agreedToTerms && <Text style={styles.checkmark}>✓</Text>}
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
              <Pressable
                style={styles.socialBtn}
                onPress={() => console.log("Google signup")}
              >
                <Text style={styles.socialIcon}>G</Text>
                <Text style={styles.socialLabel}>Google</Text>
              </Pressable>
              <Pressable
                style={styles.socialBtn}
                onPress={() => console.log("Apple signup")}
              >
                <Text style={styles.socialIcon}></Text>
                <Text style={styles.socialLabel}>Apple</Text>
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
  blobTop: {
    position: "absolute",
    top: -80,
    right: -80,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: Colors.primaryMuted + "40",
  },
  blobBottom: {
    position: "absolute",
    bottom: -100,
    left: -60,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: Colors.primaryMuted + "25",
  },
  inner: { flex: 1 },
  scrollContent: { paddingHorizontal: 28, paddingTop: 60, paddingBottom: 40 },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Colors.elevatedSurface,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 28,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  backArrow: { color: Colors.textPrimary, fontSize: 20, lineHeight: 22 },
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
    color: Colors.textPrimary,
    fontWeight: "800",
    fontSize: 12,
    letterSpacing: 1,
  },
  badgeLabel: {
    color: Colors.textPrimary,
    fontWeight: "700",
    fontSize: 15,
    letterSpacing: 3,
  },
  title: {
    fontSize: 52,
    fontWeight: "900",
    color: Colors.textPrimary,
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
    backgroundColor: Colors.elevatedSurface,
  },
  inputBoxError: { borderColor: "#FF5A5A", backgroundColor: "#FF5A5A10" },
  inputIcon: { fontSize: 16 },
  input: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: 15,
    fontWeight: "500",
  },
  eyeIcon: { fontSize: 16, paddingLeft: 8 },
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
    gap: 6,
  },
  errorIcon: { fontSize: 12, color: "#FF5A5A" },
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
  checkmark: { color: Colors.textPrimary, fontSize: 13, fontWeight: "800" },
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
    color: Colors.textPrimary,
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
  socialIcon: { color: Colors.textPrimary, fontSize: 16, fontWeight: "800" },
  socialLabel: { color: Colors.textPrimary, fontSize: 14, fontWeight: "600" },
  loginRow: { flexDirection: "row", justifyContent: "center" },
  loginHint: { color: Colors.textSecondary, fontSize: 14 },
  loginLink: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: "800",
    textDecorationLine: "underline",
  },
  backArrowImg: { width: 20, height: 20 },
});
