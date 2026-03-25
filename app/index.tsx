import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
    Animated,
    Dimensions,
    ImageBackground,
    Pressable,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { Colors } from "../constants/theme";
import { getToken } from "../services/storage";

const { height } = Dimensions.get("window");

// ─── Types ────────────────────────────────────────────────────────────────────
interface SplashScreenProps {
  onFinish: () => void;
}

interface WelcomeScreenProps {
  onStart: () => void;
  onLogin: () => void;
}

// ─── Splash Screen ────────────────────────────────────────────────────────────
function SplashScreen({ onFinish }: SplashScreenProps) {
  const screenOpacity = useRef(new Animated.Value(1)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoY = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(logoY, {
        toValue: 0,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();

    const timer = setTimeout(() => {
      Animated.timing(screenOpacity, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }).start(onFinish);
    }, 2500);

    return () => clearTimeout(timer);
  }, [logoOpacity, logoY, screenOpacity, onFinish]);

  return (
    <Animated.View style={[styles.splashRoot, { opacity: screenOpacity }]}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      <Animated.View
        style={[
          styles.logoGroup,
          { opacity: logoOpacity, transform: [{ translateY: logoY }] },
        ]}
      >
        <Text style={styles.splashTitle}>LOCK</Text>
        <Text style={styles.splashSubtitle}>IN</Text>
        <View style={styles.badge}>
          <View style={styles.badgePill}>
            <Text style={styles.badgePillText}>FOR</Text>
          </View>
          <Text style={styles.badgeLabel}>YOUR FITNESS</Text>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

// ─── Welcome Screen ───────────────────────────────────────────────────────────
function WelcomeScreen({ onStart, onLogin }: WelcomeScreenProps) {
  const contentOpacity = useRef(new Animated.Value(0)).current;
  const contentY = useRef(new Animated.Value(40)).current;
  const btnScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(contentOpacity, {
        toValue: 1,
        duration: 700,
        useNativeDriver: true,
      }),
      Animated.spring(contentY, {
        toValue: 0,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, [contentOpacity, contentY]);

  return (
    <View style={{ flex: 1 }}>
      <StatusBar
        barStyle="light-content"
        translucent
        backgroundColor="transparent"
      />

      <ImageBackground
        source={require("../assets/images/Davidlaid.jpg")}
        style={styles.bgImage}
        resizeMode="cover"
      >
        <View style={styles.overlay} />

        <Animated.View
          style={[
            styles.welcomeContent,
            { opacity: contentOpacity, transform: [{ translateY: contentY }] },
          ]}
        >
          <View style={styles.statsBlock}>
            <Text style={styles.statNumber}>WELCOME</Text>
            <Text style={styles.statLabel}>TO OUR FITNESS APP</Text>
          </View>

          <View style={styles.ctaBlock}>
            <Animated.View style={{ transform: [{ scale: btnScale }] }}>
              <TouchableOpacity
                style={styles.startBtn}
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
                onPress={onStart}
              >
                <Text style={styles.startBtnText}>START</Text>
              </TouchableOpacity>
            </Animated.View>

            <View style={styles.loginRow}>
              <View style={styles.divider} />
              <Text style={styles.loginHint}>Already our user?</Text>
              <View style={styles.divider} />
            </View>

            <Pressable onPress={onLogin} style={styles.loginLink}>
              <Text style={styles.loginLinkText}>
                Continue with your existing account ›
              </Text>
            </Pressable>
          </View>
        </Animated.View>
      </ImageBackground>
    </View>
  );
}

// ─── Root ─────────────────────────────────────────────────────────────────────
type ScreenName = "splash" | "welcome";

// 1. Create a module-level variable to track the session state
let hasShownSplashThisSession = false;

export default function HomeWorkoutOnboarding() {
  const router = useRouter();
  const { skip } = useLocalSearchParams<{ skip?: string }>();

  // 2. Check the variable during initial state setup
  const [screen, setScreen] = useState<ScreenName>(
    skip === "true" || hasShownSplashThisSession ? "welcome" : "splash",
  );

  useEffect(() => {
    // 3. Mark the splash screen as shown for any future visits in this session
    hasShownSplashThisSession = true;

    const checkAuth = async () => {
      const token = await getToken();
      if (token) {
        // Already logged in → go straight to home
        router.replace("/(tabs)/home");
      }
    };
    checkAuth();
  }, [router]);

  return (
    <View style={{ flex: 1, backgroundColor: Colors.background }}>
      {screen === "splash" ? (
        <SplashScreen onFinish={() => setScreen("welcome")} />
      ) : (
        <WelcomeScreen
          onStart={() => router.push("/(auth)/register")}
          onLogin={() => router.push("/(auth)/login")}
        />
      )}
    </View>
  );
}

// ─── Styles (unchanged) ──────────────────────────────────────────────────────
const styles = StyleSheet.create({
  splashRoot: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: "center",
    justifyContent: "center",
  },
  logoGroup: {
    alignItems: "center",
  },
  splashTitle: {
    fontSize: 76,
    fontWeight: "900",
    color: Colors.textPrimary,
    letterSpacing: 3,
    lineHeight: 80,
  },
  splashSubtitle: {
    fontSize: 26,
    fontWeight: "300",
    color: Colors.textSecondary,
    letterSpacing: 10,
    marginTop: 2,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 30,
    gap: 10,
  },
  badgePill: {
    backgroundColor: Colors.primary,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 5,
  },
  badgePillText: {
    color: Colors.textPrimary,
    fontWeight: "800",
    fontSize: 14,
    letterSpacing: 1,
  },
  badgeLabel: {
    color: Colors.textPrimary,
    fontWeight: "700",
    fontSize: 18,
    letterSpacing: 3,
  },
  bgImage: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(15,20,21,0.60)",
  },
  welcomeContent: {
    flex: 1,
    justifyContent: "space-between",
    paddingTop: height * 0.38,
    paddingBottom: 40,
    paddingHorizontal: 24,
  },
  statsBlock: {},
  statNumber: {
    fontSize: 66,
    fontWeight: "900",
    color: Colors.textPrimary,
    lineHeight: 70,
  },
  statLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.textSecondary,
    letterSpacing: 1.5,
    marginTop: 4,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    gap: 10,
  },
  stars: {
    fontSize: 24,
    color: Colors.warning,
    letterSpacing: 2,
  },
  ratingNumber: {
    color: Colors.textPrimary,
    fontSize: 22,
    fontWeight: "700",
  },
  ctaBlock: {},
  startBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 40,
    paddingVertical: 18,
    alignItems: "center",
    shadowColor: Colors.accentGlow,
    shadowOpacity: 0.5,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
    elevation: 12,
  },
  startBtnText: {
    color: Colors.textPrimary,
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: 4,
  },
  loginRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 24,
    marginBottom: 8,
    gap: 10,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border,
  },
  loginHint: {
    color: Colors.textSecondary,
    fontSize: 13,
  },
  loginLink: {
    alignItems: "center",
    paddingVertical: 4,
  },
  loginLinkText: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: "600",
  },
});
