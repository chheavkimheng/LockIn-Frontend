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
  Text,
  View,
} from "react-native";
import CreateExerciseSheet from "../../../components/workout/CreateExerciseSheet";
import ExercisesTab from "../../../components/workout/ExercisesTab";
import TemplatesTab from "../../../components/workout/TemplatesTab";
import { Colors } from "../../../constants/theme";
import { useWorkoutStore } from "../../../store/workoutStore";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const TAB_WIDTH = SCREEN_WIDTH / 2;
const INDICATOR_WIDTH = TAB_WIDTH * 0.38; // Restored original dynamic width

type Segment = "templates" | "exercises";
const SEGMENTS: Segment[] = ["templates", "exercises"];
const LABELS = ["Templates", "Exercises"];

export default function WorkoutTab() {
  const activeSession = useWorkoutStore((s) => s.activeSession);
  const [activeIndex, setActiveIndex] = useState(0);
  const [showCreate, setShowCreate] = useState(false);
  const [tabPositions, setTabPositions] = useState<{
    left: number;
    right: number;
  }>({ left: 0, right: 0 });

  const scrollRef = useRef<ScrollView>(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (activeSession) router.replace("/active-session");
  }, [activeSession]);

  const openCreate = useCallback(() => setShowCreate(true), []);
  const closeCreate = useCallback(() => setShowCreate(false), []);

  const goToTab = useCallback((index: number) => {
    scrollRef.current?.scrollTo({ x: index * SCREEN_WIDTH, animated: true });
  }, []);

  const handleMomentumScrollEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
      setActiveIndex(index);
    },
    [],
  );

  const onTabLayout = (index: number) => (event: LayoutChangeEvent) => {
    const { x, width } = event.nativeEvent.layout;
    // Center of the tab button minus half the indicator width
    const centerX = x + width / 2 - INDICATOR_WIDTH / 2;
    setTabPositions((prev) => {
      if (index === 0) return { ...prev, left: centerX };
      return { ...prev, right: centerX };
    });
  };

  const indicatorTranslateX = scrollX.interpolate({
    inputRange: [0, SCREEN_WIDTH],
    outputRange: [tabPositions.left, tabPositions.right],
    extrapolate: "clamp",
  });

  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
    { useNativeDriver: false },
  );

  return (
    <View style={styles.root}>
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
              <Text
                style={[
                  styles.tabText,
                  activeIndex === i && styles.tabTextActive,
                ]}
              >
                {LABELS[i]}
              </Text>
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
    </View>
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
    marginBottom: 20, // space under the tabs
  },
  tabsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 55, // smaller gap between tabs
    paddingHorizontal: 16,
  },
  tabBtn: {
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  tabText: {
    fontSize: 16,
    fontWeight: "500",
    color: Colors.textTertiary,
  },
  tabTextActive: {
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
