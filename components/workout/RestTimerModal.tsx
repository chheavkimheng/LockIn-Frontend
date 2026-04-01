import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useRef } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { Colors } from "../../constants/theme";
import { useRestTimer } from "../../hooks/useRestTimer";

interface Props {
  visible: boolean;
  defaultSeconds?: number;
  onDismiss: () => void;
}

export default function RestTimerModal({
  visible,
  defaultSeconds = 90,
  onDismiss,
}: Props) {
  const timer = useRestTimer(defaultSeconds);
  const bgOpacity = useRef(new Animated.Value(0)).current;
  const cardScale = useRef(new Animated.Value(0.85)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Show/hide animation
  useEffect(() => {
    if (visible) {
      timer.start(defaultSeconds);
      Animated.parallel([
        Animated.timing(bgOpacity, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.spring(cardScale, {
          toValue: 1,
          friction: 7,
          tension: 60,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(bgOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(cardScale, {
          toValue: 0.85,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  // Pulse when timer ends
  useEffect(() => {
    if (timer.timeRemaining === 0 && visible) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.06,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
        ]),
        { iterations: 3 },
      ).start();
    }
  }, [timer.timeRemaining, visible]);

  if (!visible) return null;

  const progress =
    timer.totalTime > 0 ? timer.timeRemaining / timer.totalTime : 0;
  const circumference = 2 * Math.PI * 56;
  const strokeDashoffset = circumference * (1 - progress);
  const mins = Math.floor(timer.timeRemaining / 60);
  const secs = String(timer.timeRemaining % 60).padStart(2, "0");
  const isLow = timer.timeRemaining <= 10 && timer.timeRemaining > 0;
  const isDone = timer.timeRemaining === 0;
  const ringColor = isDone
    ? Colors.primary
    : isLow
      ? "#FF6B6B"
      : Colors.primary;

  return (
    <Animated.View style={[styles.overlay, { opacity: bgOpacity }]}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onDismiss} />
      <Animated.View
        style={[
          styles.card,
          { transform: [{ scale: cardScale }, { scale: pulseAnim }] },
        ]}
      >
        <Text style={styles.label}>REST</Text>

        {/* Ring (SVG-free segmented approach) */}
        <View style={styles.ringContainer}>
          {/* Track */}
          <View style={styles.ringTrack} />
          {/* Segments */}
          {Array.from({ length: 60 }, (_, i) => {
            const angle = (i / 60) * 360;
            const active = i / 60 <= progress;
            return (
              <View
                key={i}
                style={[
                  styles.segment,
                  { transform: [{ rotate: `${angle}deg` }] },
                  { backgroundColor: active ? ringColor : "transparent" },
                ]}
              />
            );
          })}
          {/* Center */}
          <View style={styles.ringCenter}>
            <Text
              style={[
                styles.timeText,
                isLow && styles.timeTextLow,
                isDone && styles.timeTextDone,
              ]}
            >
              {isDone
                ? "GO!"
                : mins > 0
                  ? `${mins}:${secs}`
                  : timer.timeRemaining.toString()}
            </Text>
            {!isDone && <Text style={styles.unitText}>sec</Text>}
          </View>
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          <Pressable style={styles.adjBtn} onPress={() => timer.addTime(-15)}>
            <Text style={styles.adjText}>−15s</Text>
          </Pressable>

          <Pressable
            style={[
              styles.mainBtn,
              timer.isRunning ? styles.mainBtnRunning : styles.mainBtnPaused,
            ]}
            onPress={timer.isRunning ? timer.pause : timer.resume}
          >
            <Ionicons
              name={timer.isRunning ? "pause" : "play"}
              size={22}
              color={Colors.text}
            />
          </Pressable>

          <Pressable style={styles.adjBtn} onPress={() => timer.addTime(15)}>
            <Text style={styles.adjText}>+15s</Text>
          </Pressable>
        </View>

        <Pressable style={styles.skipBtn} onPress={onDismiss}>
          <Ionicons
            name="play-skip-forward"
            size={14}
            color={Colors.textTertiary}
          />
          <Text style={styles.skipText}>SKIP REST</Text>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.75)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 999,
  },
  card: {
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 28,
    padding: 32,
    alignItems: "center",
    width: 300,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.primary,
    shadowOpacity: 0.2,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 0 },
    elevation: 12,
  },
  label: {
    color: Colors.textTertiary,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 3,
    marginBottom: 24,
  },

  ringContainer: {
    width: 150,
    height: 150,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 28,
    position: "relative",
  },
  ringTrack: {
    position: "absolute",
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 8,
    borderColor: Colors.surfaceElevated,
    backgroundColor: Colors.surface,
  },
  segment: {
    position: "absolute",
    width: 7,
    height: 71,
    top: 4,
    left: 71.5,
    borderRadius: 4,
    // transformOrigin bottom center
    transform: [{ rotate: "0deg" }],
  },
  ringCenter: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
  timeText: {
    color: Colors.primary,
    fontSize: 44,
    fontWeight: "900",
    letterSpacing: -1,
    lineHeight: 50,
  },
  timeTextLow: { color: "#FF6B6B" },
  timeTextDone: { color: Colors.primary, fontSize: 36 },
  unitText: {
    color: Colors.textTertiary,
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 1,
  },

  controls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
    marginBottom: 16,
  },
  adjBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  adjText: { color: Colors.textSecondary, fontSize: 13, fontWeight: "700" },
  mainBtn: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
  },
  mainBtnRunning: {
    backgroundColor: Colors.primary + "20",
    borderColor: Colors.primary,
  },
  mainBtnPaused: {
    backgroundColor: Colors.surfaceElevated,
    borderColor: Colors.border,
  },
  skipBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
  },
  skipText: {
    color: Colors.textTertiary,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 2,
  },
});
