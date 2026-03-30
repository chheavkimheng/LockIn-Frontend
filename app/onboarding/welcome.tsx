import { useRouter } from "expo-router";
import LottieView from "lottie-react-native";
import React, { useRef } from "react";
import { Animated, StatusBar, StyleSheet, Text, View } from "react-native";
import { Colors } from "../../constants/theme";

export default function WelcomeScreen() {
  const router = useRouter();

  const textOpacity = useRef(new Animated.Value(0)).current;
  const textY = useRef(new Animated.Value(20)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoY = useRef(new Animated.Value(-20)).current;

  React.useEffect(() => {
    // Animate logo in
    Animated.parallel([
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.spring(logoY, {
        toValue: 0,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();

    // Animate text in after logo
    setTimeout(() => {
      Animated.parallel([
        Animated.timing(textOpacity, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.spring(textY, {
          toValue: 0,
          friction: 8,
          useNativeDriver: true,
        }),
      ]).start();
    }, 400);

    // Navigate to notifications screen after animation
    const timer = setTimeout(() => {
      router.replace("/onboarding/notifications");
    }, 2500);

    return () => clearTimeout(timer);
  }, [logoOpacity, logoY, textOpacity, textY, router]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      {/* Logo */}
      <Animated.View
        style={[
          styles.logoGroup,
          { opacity: logoOpacity, transform: [{ translateY: logoY }] },
        ]}
      >
        <Text style={styles.splashTitle}>LOCK</Text>
        <Text style={styles.splashSubtitle}>IN</Text>
      </Animated.View>

      {/* Lottie Animation */}
      <LottieView
        source={require("../../assets/animations/welcome.json")}
        autoPlay
        loop={false}
        style={styles.lottie}
      />

      {/* Text Block */}
      <Animated.View
        style={[
          styles.textBlock,
          { opacity: textOpacity, transform: [{ translateY: textY }] },
        ]}
      >
        <View style={styles.badge}>
          <View style={styles.badgePill}>
            <Text style={styles.badgePillText}>FOR</Text>
          </View>
          <Text style={styles.badgeLabel}>YOUR FITNESS</Text>
        </View>
        <Text style={styles.title}>Welcome Back 👋</Text>
        <Text style={styles.sub}>Let&apos;s get after it today</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: "center",
    justifyContent: "center",
  },
  logoGroup: {
    alignItems: "center",
    marginBottom: 4,
  },
  splashTitle: {
    fontSize: 76,
    fontWeight: "900",
    color: Colors.text,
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
  lottie: {
    width: 220,
    height: 220,
  },
  textBlock: {
    alignItems: "center",
    marginTop: 4,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginBottom: 10,
  },
  badgePill: {
    backgroundColor: Colors.primary,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  badgePillText: {
    color: Colors.text,
    fontWeight: "800",
    fontSize: 11,
    letterSpacing: 1,
  },
  badgeLabel: {
    color: Colors.text,
    fontWeight: "700",
    fontSize: 13,
    letterSpacing: 3,
  },
  title: {
    color: Colors.text,
    fontSize: 28,
    fontWeight: "900",
    letterSpacing: 0.3,
    textAlign: "center",
  },
  sub: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontWeight: "400",
    textAlign: "center",
    marginTop: 4,
  },
});
