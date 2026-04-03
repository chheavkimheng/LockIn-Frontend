import React, { useRef } from "react";
import {
  Animated,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { WorkoutCategory } from "../../constants/workoutData";

// ─── Category image map ───────────────────────────────────────────────────────
// Place images in: assets/images/workout/categories/
// Uncomment the matching line once you add the image file.
const CATEGORY_IMAGES: Record<string, any> = {
  chest: require("../../assets/images/workout/categories/chest.jpg"),
  back: require("../../assets/images/workout/categories/back.jpg"),
  arms: require("../../assets/images/workout/categories/arms.jpg"),
  shoulders: require("../../assets/images/workout/categories/shoulders.jpg"),
  abs: require("../../assets/images/workout/categories/abs.jpg"),
  legs: require("../../assets/images/workout/categories/legs.jpg"),
};

const CARD_HEIGHT = 150;

interface Props {
  category: WorkoutCategory;
  onPress: (category: WorkoutCategory) => void;
}

export default function ExerciseCategoryCard({ category, onPress }: Props) {
  const scale = useRef(new Animated.Value(1)).current;
  const image = CATEGORY_IMAGES[category.imageName];

  return (
    // Use a plain View with explicit height so the image can fill it correctly.
    // Animated.View only wraps the scale — it does NOT set height, which caused
    // absoluteFillObject to not work on the inner Image.
    <View style={styles.wrapper}>
      <Animated.View style={[styles.card, { transform: [{ scale }] }]}>
        <Pressable
          style={styles.pressable}
          onPressIn={() =>
            Animated.spring(scale, {
              toValue: 0.97,
              useNativeDriver: true,
            }).start()
          }
          onPressOut={() =>
            Animated.spring(scale, {
              toValue: 1,
              friction: 5,
              useNativeDriver: true,
            }).start()
          }
          onPress={() => onPress(category)}
        >
          {/* ── Background layer ────────────────────────────────────────────
              The image fills the full card using absolute positioning with
              explicit top/left/right/bottom = 0 AND width/height = '100%'.
              This is more reliable than StyleSheet.absoluteFillObject inside
              an Animated.View because RN needs both offset AND dimension hints.
          ─────────────────────────────────────────────────────────────────── */}
          {image ? (
            // IMAGE — add file to assets/images/workout/categories/{imageName}.jpg
            <Image source={image} style={styles.bgImage} resizeMode="cover" />
          ) : (
            // Solid colour fallback until the image file is added
            <View
              style={[styles.bgFallback, { backgroundColor: category.color }]}
            />
          )}

          {/* Colour tint matching the card's theme colour */}
          <View
            style={[styles.tint, { backgroundColor: category.color + "B0" }]}
          />

          {/* Bottom-gradient darkening so text is always readable */}
          <View style={styles.darkGradient} />

          {/* Text */}
          <View style={styles.textBlock}>
            <Text style={styles.name}>{category.name}</Text>
            <Text style={styles.subtitle}>{category.subtitle}</Text>
          </View>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Outer plain View gives the block its height — Animated.View inherits it
  wrapper: {
    height: CARD_HEIGHT,
    borderRadius: 16,
    overflow: "hidden", // clips the image to the rounded corners
    marginBottom: 12,
  },
  // Animated.View fills the wrapper
  card: {
    width: "100%",
    height: "100%",
  },
  // Pressable fills the card
  pressable: {
    width: "100%",
    height: "100%",
  },
  // Image — absolute, all four sides pinned, plus explicit 100% dimensions
  // Both are needed: offsets tell it where to start, dimensions tell it how big to be
  bgImage: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: "100%",
    height: "100%",
  },
  bgFallback: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  tint: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.45,
  },
  darkGradient: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.30)",
  },
  textBlock: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 18,
  },
  name: {
    color: "#ffffff",
    fontSize: 22,
    fontWeight: "900",
    letterSpacing: 0.5,
    lineHeight: 26,
    marginBottom: 4,
  },
  subtitle: {
    color: "rgba(255,255,255,0.82)",
    fontSize: 13,
    fontWeight: "500",
  },
});
