import { router } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CreateExerciseSheet from "../../../components/workout/CreateExerciseSheet";
import ExercisesTab from "../../../components/workout/ExercisesTab";
import TemplatesTab from "../../../components/workout/TemplatesTab";
import { Colors } from "../../../constants/theme";
import { useWorkoutStore } from "../../../store/workoutStore";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const TAB_WIDTH = SCREEN_WIDTH / 2;
const INDICATOR_WIDTH = TAB_WIDTH * 0.38;

type Segment = "templates" | "exercises";
const SEGMENTS: Segment[] = ["templates", "exercises"];
const LABELS = ["Templates", "Exercises"];

export default function WorkoutTab() {
  const activeSession = useWorkoutStore((s) => s.activeSession);
  // Derive a boolean so the navigation effect only fires when a session
  // is created or destroyed — NOT on every store update (logging sets,
  // typing weight, etc.). The old code had the full object as a
  // dependency which caused router.replace to be called on every keystroke,
  // making the screen slide/jump repeatedly during a workout.
  const hasActiveSession = !!activeSession;
  const [showCreate, setShowCreate] = useState(false);

  // Positions stored in state so that updating them after layout
  // causes one re-render, which lets the interpolation pick up the
  // correct outputRange values. This is a one-time cost on mount only.
  const [tabPos, setTabPos] = useState({ left: 0, right: SCREEN_WIDTH });
  // Track how many tabs have reported their layout so we only
  // call setTabPos once both are measured (avoids an extra re-render).
  const measuredPos = useRef<{ left?: number; right?: number }>({});

  const scrollRef = useRef<ScrollView>(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (hasActiveSession) router.replace("/active-session");
  }, [hasActiveSession]);

  const openCreate = useCallback(() => setShowCreate(true), []);
  const closeCreate = useCallback(() => setShowCreate(false), []);

  const goToTab = useCallback((index: number) => {
    scrollRef.current?.scrollTo({ x: index * SCREEN_WIDTH, animated: true });
  }, []);

  const handleMomentumScrollEnd = useCallback(
    (_e: NativeSyntheticEvent<NativeScrollEvent>) => {
      // no-op: scrollX drives all visual state
    },
    [],
  );

  // Called once per tab after first layout — batches both measurements
  // into a single setState so only one re-render fires.
  const onTabLayout = useCallback(
    (index: number) => (event: LayoutChangeEvent) => {
      const { x, width } = event.nativeEvent.layout;
      const centerX = x + width / 2 - INDICATOR_WIDTH / 2;

      if (index === 0) {
        measuredPos.current.left = centerX;
      } else {
        measuredPos.current.right = centerX;
      }

      // Once both tabs are measured, commit to state in one shot
      const { left, right } = measuredPos.current;
      if (left !== undefined && right !== undefined) {
        setTabPos({ left, right });
      }
    },
    [],
  );

  // Now that tabPos comes from state, this interpolation always has the
  // correct outputRange after the one-time layout re-render.
  const indicatorTranslateX = scrollX.interpolate({
    inputRange: [0, SCREEN_WIDTH],
    outputRange: [tabPos.left, tabPos.right],
    extrapolate: "clamp",
  });

  // Labels scale and fade continuously with the swipe — no state involved
  const leftScale = scrollX.interpolate({
    inputRange: [0, SCREEN_WIDTH],
    outputRange: [1, 0.8],
    extrapolate: "clamp",
  });
  const rightScale = scrollX.interpolate({
    inputRange: [0, SCREEN_WIDTH],
    outputRange: [0.8, 1],
    extrapolate: "clamp",
  });
  const leftOpacity = scrollX.interpolate({
    inputRange: [0, SCREEN_WIDTH],
    outputRange: [1, 0.4],
    extrapolate: "clamp",
  });
  const rightOpacity = scrollX.interpolate({
    inputRange: [0, SCREEN_WIDTH],
    outputRange: [0.4, 1],
    extrapolate: "clamp",
  });

  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
    { useNativeDriver: false },
  );

  return (
    <SafeAreaView style={styles.root} edges={["bottom"]}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      <View
        style={[styles.tabBar, { paddingTop: Platform.OS === "ios" ? 62 : 42 }]}
      >
        <View style={styles.tabsContainer}>
          {SEGMENTS.map((seg, i) => (
            <Pressable
              key={seg}
              style={styles.tabBtn}
              onPress={() => goToTab(i)}
              onLayout={onTabLayout(i)}
            >
              <Animated.Text
                style={[
                  styles.tabText,
                  {
                    transform: [{ scale: i === 0 ? leftScale : rightScale }],
                    opacity: i === 0 ? leftOpacity : rightOpacity,
                  },
                ]}
              >
                {LABELS[i]}
              </Animated.Text>
            </Pressable>
          ))}
        </View>

        <Animated.View
          style={[
            styles.indicator,
            {
              width: INDICATOR_WIDTH,
              transform: [{ translateX: indicatorTranslateX }],
            },
          ]}
        />
      </View>

      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        scrollEventThrottle={16}
        scrollEnabled={!hasActiveSession}
        style={styles.pager}
      >
        <View style={styles.page}>
          <TemplatesTab />
        </View>
        <View style={styles.page}>
          <ExercisesTab onCreatePress={openCreate} />
        </View>
      </ScrollView>

      <CreateExerciseSheet visible={showCreate} onClose={closeCreate} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  tabBar: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
    position: "relative",
    marginBottom: 20,
  },
  tabsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 55,
    paddingHorizontal: 16,
  },
  tabBtn: {
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  tabText: {
    fontSize: 20,
    fontWeight: "800",
    color: Colors.text,
  },
  indicator: {
    position: "absolute",
    bottom: 0,
    height: 3,
    backgroundColor: Colors.primary,
    borderRadius: 2,
  },
  pager: { flex: 1 },
  page: { width: SCREEN_WIDTH, flex: 1 },
});
