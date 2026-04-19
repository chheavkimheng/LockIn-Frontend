import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Colors } from "../../constants/theme";
import { DEFAULT_REST_SECONDS } from "../../constants/workoutData";
import { useRestTimer } from "../../hooks/useRestTimer";

// ─── Ring geometry ─────────────────────────────────────────────────────────────
const RING = 180;
const C = RING / 2;
const SEG_W = 3;
const SEG_H = 18;
const SEG_TOP = 6;
const PIVOT = C - (SEG_TOP + SEG_H / 2);
const SEG_LEFT = C - SEG_W / 2;
const HOLE = 118;
const NUM_SEGS = 72;

interface Props {
  visible: boolean;
  defaultSeconds?: number;
  onDismiss: () => void;
}

export default function RestTimerModal({
  defaultSeconds = DEFAULT_REST_SECONDS,
  ...props
}: Props) {
  const { visible, onDismiss } = props;
  const timer = useRestTimer(defaultSeconds);

  const bgOpacity = useRef(new Animated.Value(0)).current;
  const cardScale = useRef(new Animated.Value(0.88)).current;
  const glowOp = useRef(new Animated.Value(0.12)).current;
  const glowScale = useRef(new Animated.Value(0.9)).current;

  // ── Enter / exit animation ────────────────────────────────────────────────
  useEffect(() => {
    if (visible) {
      bgOpacity.setValue(0);
      cardScale.setValue(0.88);

      timer.start(defaultSeconds);

      Animated.parallel([
        Animated.timing(bgOpacity, {
          toValue: 1,
          duration: 280,
          useNativeDriver: true,
        }),
        Animated.spring(cardScale, {
          toValue: 1,
          friction: 7,
          tension: 55,
          useNativeDriver: true,
        }),
      ]).start();

      const breath = Animated.loop(
        Animated.parallel([
          Animated.sequence([
            Animated.timing(glowOp, {
              toValue: 0.32,
              duration: 1800,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(glowOp, {
              toValue: 0.1,
              duration: 1800,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
          ]),
          Animated.sequence([
            Animated.timing(glowScale, {
              toValue: 1.12,
              duration: 1800,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(glowScale, {
              toValue: 0.9,
              duration: 1800,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
          ]),
        ]),
      );
      breath.start();
      return () => breath.stop();
    } else {
      Animated.parallel([
        Animated.timing(bgOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(cardScale, {
          toValue: 0.88,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, defaultSeconds]);

  const handleDismiss = () => {
    timer.dismiss();
    onDismiss();
  };

  // ── Derived ───────────────────────────────────────────────────────────────
  const progress =
    timer.totalTime > 0 ? timer.timeRemaining / timer.totalTime : 0;
  const mins = Math.floor(timer.timeRemaining / 60);
  const secs = String(timer.timeRemaining % 60).padStart(2, "0");
  const isDone = timer.timeRemaining === 0;

  const ringColor = isDone
    ? Colors.primary
    : timer.timeRemaining <= 10
      ? "#FF5252"
      : timer.timeRemaining <= 20
        ? "#FF9800"
        : Colors.primary;

  const timeLabel = mins > 0 ? `${mins}:${secs}` : `${timer.timeRemaining}`;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={handleDismiss}
    >
      <Animated.View style={[styles.overlay, { opacity: bgOpacity }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={handleDismiss} />

        {/* ── Breathing glow halo ── */}
        <Animated.View
          pointerEvents="none"
          style={[
            styles.glow,
            {
              backgroundColor: ringColor,
              opacity: glowOp,
              transform: [{ scale: glowScale }],
            },
          ]}
        />

        {/* ── Card ── */}
        <Animated.View
          style={[
            styles.card,
            { borderColor: ringColor + "35" },
            { transform: [{ scale: cardScale }] },
          ]}
        >
          {/* Status dot + label */}
          <View style={styles.labelRow}>
            <View
              style={[
                styles.dot,
                {
                  backgroundColor: timer.isRunning
                    ? ringColor
                    : Colors.textTertiary,
                },
              ]}
            />
            <Text style={styles.labelTxt}>REST</Text>
          </View>

          {/* ── Ring ── */}
          <View style={styles.ringWrap}>
            <View
              style={[styles.ringTrack, { borderColor: ringColor + "20" }]}
            />

            {Array.from({ length: NUM_SEGS }, (_, i) => {
              const angleDeg = (i / NUM_SEGS) * 360;
              const active = i / NUM_SEGS < progress;
              return (
                <View
                  key={i}
                  style={[
                    styles.seg,
                    {
                      transform: [
                        { translateY: PIVOT },
                        { rotate: `${angleDeg}deg` },
                        { translateY: -PIVOT },
                      ],
                      backgroundColor: active ? ringColor : Colors.border,
                      opacity: active ? 1 : 0.3,
                    },
                  ]}
                />
              );
            })}

            <View style={styles.hole} />

            {/* ── Center: countdown OR done state ── */}
            <View style={styles.centerWrap} pointerEvents="none">
              {isDone ? (
                <>
                  <Ionicons
                    name="checkmark-circle"
                    size={46}
                    color={ringColor}
                  />
                  <Text style={[styles.doneTitleTxt, { color: ringColor }]}>
                    REST OVER
                  </Text>
                  <Text style={styles.doneSubTxt}>Time to lift! 💪</Text>
                </>
              ) : (
                <>
                  <Text style={[styles.timeNum, { color: Colors.text }]}>
                    {timeLabel}
                  </Text>
                  <Text style={[styles.unitTxt, { color: ringColor }]}>
                    {mins > 0 ? "min" : "sec"}
                  </Text>
                  <Text style={[styles.pctTxt, { color: ringColor }]}>
                    {Math.round(progress * 100)}%
                  </Text>
                </>
              )}
            </View>
          </View>

          {/* ── Controls ── */}
          <View style={styles.controls}>
            <Pressable style={styles.adjBtn} onPress={() => timer.addTime(-15)}>
              <Ionicons
                name="remove-circle-outline"
                size={20}
                color={Colors.textSecondary}
              />
              <Text style={styles.adjTxt}>15s</Text>
            </Pressable>

            <Pressable
              style={[
                styles.playBtn,
                { borderColor: ringColor, shadowColor: ringColor },
              ]}
              onPress={timer.isRunning ? timer.pause : timer.resume}
            >
              <View
                style={[
                  styles.playBtnBg,
                  { backgroundColor: ringColor + "1A" },
                ]}
              />
              <Ionicons
                name={timer.isRunning ? "pause" : "play"}
                size={28}
                color={ringColor}
              />
            </Pressable>

            <Pressable style={styles.adjBtn} onPress={() => timer.addTime(15)}>
              <Ionicons
                name="add-circle-outline"
                size={20}
                color={Colors.textSecondary}
              />
              <Text style={styles.adjTxt}>15s</Text>
            </Pressable>
          </View>

          {/* ── Skip ── */}
          <Pressable style={styles.skipRow} onPress={handleDismiss}>
            <Ionicons
              name="play-skip-forward-outline"
              size={13}
              color={Colors.textTertiary}
            />
            <Text style={styles.skipTxt}>SKIP REST</Text>
          </Pressable>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.82)",
    alignItems: "center",
    justifyContent: "center",
  },
  glow: {
    position: "absolute",
    width: 280,
    height: 280,
    borderRadius: 140,
  },
  card: {
    width: 310,
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 30,
    borderWidth: 1.5,
    paddingTop: 26,
    paddingBottom: 22,
    paddingHorizontal: 24,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.55,
    shadowRadius: 36,
    shadowOffset: { width: 0, height: 10 },
    elevation: 20,
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 22,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  labelTxt: {
    color: Colors.textTertiary,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 3.5,
  },
  ringWrap: {
    width: RING,
    height: RING,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 30,
  },
  ringTrack: {
    position: "absolute",
    width: RING,
    height: RING,
    borderRadius: RING / 2,
    borderWidth: 1,
  },
  seg: {
    position: "absolute",
    width: SEG_W,
    height: SEG_H,
    top: SEG_TOP,
    left: SEG_LEFT,
    borderRadius: SEG_W / 2,
  },
  hole: {
    position: "absolute",
    width: HOLE,
    height: HOLE,
    borderRadius: HOLE / 2,
    backgroundColor: Colors.surfaceElevated,
  },
  centerWrap: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
  timeNum: {
    fontSize: 52,
    fontWeight: "900",
    letterSpacing: -2,
    lineHeight: 56,
    includeFontPadding: false,
  },
  doneTitleTxt: {
    fontSize: 16,
    fontWeight: "900",
    letterSpacing: 2.5,
    marginTop: 8,
  },
  doneSubTxt: {
    color: Colors.textSecondary,
    fontSize: 11,
    fontWeight: "600",
    marginTop: 4,
    letterSpacing: 0.5,
  },
  unitTxt: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginTop: 3,
  },
  pctTxt: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
    marginTop: 5,
    opacity: 0.65,
  },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 28,
    marginBottom: 18,
  },
  adjBtn: {
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  adjTxt: {
    color: Colors.textSecondary,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  playBtn: {
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    shadowOpacity: 0.45,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 5 },
    elevation: 10,
  },
  playBtnBg: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 35,
  },
  skipRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  skipTxt: {
    color: Colors.textTertiary,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 2,
  },
});
