import React, { useRef } from "react";
import {
  Animated,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { MuscleGroupCard } from "../../constants/workoutData";

// ─── Category image map ───────────────────────────────────────────────────────
// Place images in: assets/images/workout/categories/
const CATEGORY_IMAGES: Record<string, any> = {
  chest: require("../../assets/images/workout/categories/chest.jpg"),
  back: require("../../assets/images/workout/categories/back.jpg"),
  arms: require("../../assets/images/workout/categories/arms.jpg"),
  shoulders: require("../../assets/images/workout/categories/shoulders.jpg"),
  core: require("../../assets/images/workout/categories/core.jpg"),
  legs: require("../../assets/images/workout/categories/legs.jpg"),
  fullbody: require("../../assets/images/workout/categories/fullbody.jpg"),
};

const CARD_HEIGHT = 150;

interface Props {
  category: MuscleGroupCard;
  onPress: (category: MuscleGroupCard) => void;
}

export default function ExerciseCategoryCard({ category, onPress }: Props) {
  const scale = useRef(new Animated.Value(1)).current;
  const image = CATEGORY_IMAGES[category.imageName];

  return (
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
          {image ? (
            <Image source={image} style={styles.bgImage} resizeMode="cover" />
          ) : (
            <View
              style={[styles.bgFallback, { backgroundColor: category.color }]}
            />
          )}

          <View
            style={[styles.tint, { backgroundColor: category.color + "B0" }]}
          />
          <View style={styles.darkGradient} />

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
  wrapper: {
    height: CARD_HEIGHT,
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 12,
  },
  card: { width: "100%", height: "100%" },
  pressable: { width: "100%", height: "100%" },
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
