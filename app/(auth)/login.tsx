// LoginScreen.tsx
import { useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Image,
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

Dimensions.get("window");

// ─── Validation helpers (unchanged) ─────────────────────────────────────────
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
    const allTouched: FormTouched = { email: true, password: true };
    setTouched(allTouched);

    const emailErr = validateEmail(email);
    const passwordErr = validatePassword(password);
    setErrors({ email: emailErr, password: passwordErr });

    if (emailErr || passwordErr) return;

    try {
      await login(email, password);
      router.replace("/(tabs)/home");
    } catch (error: any) {
      console.error(error);
      alert(error.message || "Login failed");
    }
  };

  const showEmailError = touched.email && errors.email;
  const showPasswordError = touched.password && errors.password;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      <View style={styles.blobTop} />
      <View style={styles.blobBottom} />

      <KeyboardAvoidingView
        style={styles.inner}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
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
            {showEmailError && (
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
                showPasswordError && styles.inputBoxError,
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
                }}
                secureTextEntry={!showPassword}
                onFocus={() => setFocusedField("password")}
                onBlur={() => handleBlur("password", password)}
                selectionColor={Colors.primary}
              />
              <Pressable onPress={() => setShowPassword(!showPassword)}>
                <Text style={styles.eyeIcon}>{showPassword ? "🙈" : "👁"}</Text>
              </Pressable>
            </View>
            {showPasswordError && (
              <View style={styles.errorRow}>
                <Text style={styles.errorIcon}>⚠</Text>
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
            <Pressable
              style={styles.socialBtn}
              onPress={() => console.log("Google login")}
            >
              <Text style={styles.socialIcon}>G</Text>
              <Text style={styles.socialLabel}>Google</Text>
            </Pressable>
            <Pressable
              style={styles.socialBtn}
              onPress={() => console.log("Apple login")}
            >
              <Text style={styles.socialIcon}></Text>
              <Text style={styles.socialLabel}>Apple</Text>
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
  inner: { flex: 1, paddingHorizontal: 28, paddingTop: 60, paddingBottom: 32 },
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
  signupRow: { flexDirection: "row", justifyContent: "center" },
  signupHint: { color: Colors.textSecondary, fontSize: 14 },
  signupLink: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: "800",
    textDecorationLine: "underline",
  },
  backArrowImg: { width: 20, height: 20 },
});
