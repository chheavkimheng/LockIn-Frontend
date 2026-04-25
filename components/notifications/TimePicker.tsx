import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Animated,
  FlatList,
  Modal,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { Colors as COLORS } from "../../constants/theme";
import { formatTime } from "../../lib/utils";
import { ReminderTime } from "../../types/notification";

// ─── Constants ────────────────────────────────────────────────────────────────
const ITEM_HEIGHT = 46;
const VISIBLE_ITEMS = 7; // show 7 rows like iOS
const PAD = Math.floor(VISIBLE_ITEMS / 2); // 3
const PICKER_HEIGHT = ITEM_HEIGHT * VISIBLE_ITEMS; // 322
const REPEAT = 200;

const HOURS_12 = Array.from({ length: 12 }, (_, i) => String(i + 1));
const PERIODS = ["AM", "PM"];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const to12h = (h24: number) => {
  const period = h24 >= 12 ? "PM" : "AM";
  const h = h24 % 12 === 0 ? 12 : h24 % 12;
  return { hourStr: String(h), period };
};
const to24h = (hourStr: string, period: string) => {
  let h = parseInt(hourStr, 10);
  if (period === "PM" && h !== 12) h += 12;
  if (period === "AM" && h === 12) h = 0;
  return h;
};

// ─── DrumItem ─────────────────────────────────────────────────────────────────
interface DrumItemProps {
  label: string;
  flatIndex: number;
  isSelected: boolean;
  scrollY: Animated.Value;
}

const DrumItem = React.memo<DrumItemProps>(
  ({ label, flatIndex, isSelected, scrollY }) => {
    // When scrollY = (flatIndex - PAD) * ITEM_HEIGHT, this item is centered
    const inputBase = (flatIndex - PAD) * ITEM_HEIGHT;

    const { rotateX, opacity, scale } = useMemo(() => {
      const inputRange = [
        inputBase - 3 * ITEM_HEIGHT,
        inputBase - 2 * ITEM_HEIGHT,
        inputBase - 1 * ITEM_HEIGHT,
        inputBase,
        inputBase + 1 * ITEM_HEIGHT,
        inputBase + 2 * ITEM_HEIGHT,
        inputBase + 3 * ITEM_HEIGHT,
      ];
      return {
        rotateX: scrollY.interpolate({
          inputRange,
          // Subtle tilt — iOS wheels are not extreme
          outputRange: [
            "-42deg",
            "-28deg",
            "-14deg",
            "0deg",
            "14deg",
            "28deg",
            "42deg",
          ],
          extrapolate: "clamp",
        }),
        opacity: scrollY.interpolate({
          inputRange,
          // Items at ±3 still visible, just dimmer
          outputRange: [0.15, 0.35, 0.65, 1, 0.65, 0.35, 0.15],
          extrapolate: "clamp",
        }),
        scale: scrollY.interpolate({
          inputRange,
          outputRange: [0.72, 0.82, 0.92, 1, 0.92, 0.82, 0.72],
          extrapolate: "clamp",
        }),
      };
    }, [flatIndex]); // eslint-disable-line react-hooks/exhaustive-deps

    return (
      <Animated.View
        style={[
          col.item,
          {
            opacity,
            transform: [{ perspective: 800 }, { rotateX }, { scale }],
          },
        ]}
      >
        <Text style={[col.text, isSelected && col.textSelected]}>{label}</Text>
      </Animated.View>
    );
  },
);
DrumItem.displayName = "DrumItem";

// ─── DrumColumn ───────────────────────────────────────────────────────────────
type RowItem = { key: string; realIndex: number; label: string };

interface DrumColumnProps {
  items: string[];
  selectedIndex: number;
  onSelect: (i: number) => void;
  flex?: number;
}

const DrumColumn: React.FC<DrumColumnProps> = ({
  items,
  selectedIndex,
  onSelect,
  flex = 1,
}) => {
  const count = items.length;
  const midOffset = Math.floor(REPEAT / 2) * count;

  const data: RowItem[] = useMemo(
    () =>
      Array.from({ length: count * REPEAT }, (_, i) => ({
        key: String(i),
        realIndex: i % count,
        label: items[i % count],
      })),
    [count, items],
  );

  const listRef = useRef<FlatList<RowItem>>(null);
  const mounted = useRef(false);
  const recentering = useRef(false);
  const scrollY = useRef(
    new Animated.Value(
      Math.max(0, (midOffset + selectedIndex - PAD) * ITEM_HEIGHT),
    ),
  ).current;

  const [centeredIndex, setCenteredIndex] = useState(selectedIndex);

  const centerFlat = useCallback((flatIdx: number, animated: boolean) => {
    const offset = Math.max(0, (flatIdx - PAD) * ITEM_HEIGHT);
    listRef.current?.scrollToOffset({ offset, animated });
  }, []);

  // Initial position
  useEffect(() => {
    if (mounted.current) return;
    const t = setTimeout(() => {
      centerFlat(midOffset + selectedIndex, false);
      mounted.current = true;
    }, 50);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const y = e.nativeEvent.contentOffset.y;
      scrollY.setValue(y);
      const center = Math.round(y / ITEM_HEIGHT) + PAD;
      const realIndex = ((center % count) + count) % count;
      setCenteredIndex(realIndex);
    },
    [count, scrollY],
  );

  const handleScrollEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (recentering.current) return;
      const y = e.nativeEvent.contentOffset.y;
      const topFlat = Math.round(y / ITEM_HEIGHT);
      const center = topFlat + PAD;
      const realIndex = ((center % count) + count) % count;

      setCenteredIndex(realIndex);
      onSelect(realIndex);

      if (topFlat < count * 10 || topFlat > count * (REPEAT - 10)) {
        recentering.current = true;
        setTimeout(() => {
          centerFlat(midOffset + realIndex, false);
          recentering.current = false;
        }, 80);
      }
    },
    [count, midOffset, onSelect, centerFlat],
  );

  const renderItem = useCallback(
    ({ item, index }: { item: RowItem; index: number }) => (
      <DrumItem
        label={item.label}
        flatIndex={index}
        isSelected={item.realIndex === centeredIndex}
        scrollY={scrollY}
      />
    ),
    [centeredIndex, scrollY],
  );

  return (
    <View style={[col.wrapper, { flex }]}>
      {/* Top selection line */}
      <View
        pointerEvents="none"
        style={[col.line, { top: ITEM_HEIGHT * PAD }]}
      />
      {/* Bottom selection line */}
      <View
        pointerEvents="none"
        style={[
          col.line,
          { top: ITEM_HEIGHT * (PAD + 1) - StyleSheet.hairlineWidth },
        ]}
      />

      <FlatList<RowItem>
        ref={listRef}
        data={data}
        keyExtractor={(item) => item.key}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_HEIGHT}
        decelerationRate="fast"
        getItemLayout={(_, index) => ({
          length: ITEM_HEIGHT,
          offset: ITEM_HEIGHT * index,
          index,
        })}
        onScroll={handleScroll}
        onMomentumScrollEnd={handleScrollEnd}
        scrollEventThrottle={16}
        windowSize={15}
        maxToRenderPerBatch={30}
        removeClippedSubviews={false}
        nestedScrollEnabled
      />
    </View>
  );
};

const col = StyleSheet.create({
  wrapper: { overflow: "hidden", position: "relative" },
  // Two thin lines = iOS-style selection indicator
  line: {
    position: "absolute",
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
    backgroundColor: COLORS.border,
    zIndex: 10,
  },
  item: {
    height: ITEM_HEIGHT,
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    fontSize: 22,
    color: COLORS.textSecondary,
    fontWeight: "400",
  },
  textSelected: {
    fontSize: 26,
    color: COLORS.text,
    fontWeight: "600",
  },
});

// ─── PeriodColumn — only AM / PM, no infinite repeat ─────────────────────────
interface PeriodColumnProps {
  selectedIndex: number; // 0 = AM, 1 = PM
  onSelect: (i: number) => void;
}

const PeriodColumn: React.FC<PeriodColumnProps> = ({
  selectedIndex,
  onSelect,
}) => {
  type PItem = { key: string; label: string | null; realIndex: number };

  const paddedData = useMemo<PItem[]>(
    () => [
      ...Array.from({ length: PAD }, (_, i) => ({
        key: `pre${i}`,
        label: null,
        realIndex: -1,
      })),
      { key: "am", label: "AM", realIndex: 0 },
      { key: "pm", label: "PM", realIndex: 1 },
      ...Array.from({ length: PAD }, (_, i) => ({
        key: `post${i}`,
        label: null,
        realIndex: -1,
      })),
    ],
    [],
  );

  const listRef = useRef<FlatList<PItem>>(null);
  const mounted = useRef(false);
  const scrollY = useRef(
    new Animated.Value(selectedIndex * ITEM_HEIGHT),
  ).current;
  const [centeredIndex, setCenteredIndex] = useState(selectedIndex);

  const centerFlat = useCallback((flatIdx: number, animated: boolean) => {
    listRef.current?.scrollToOffset({
      offset: Math.max(0, (flatIdx - PAD) * ITEM_HEIGHT),
      animated,
    });
  }, []);

  // Scroll to correct item on open
  useEffect(() => {
    if (mounted.current) return;
    const t = setTimeout(() => {
      centerFlat(PAD + selectedIndex, false);
      mounted.current = true;
    }, 50);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const y = e.nativeEvent.contentOffset.y;
      scrollY.setValue(y);
      const top = Math.round(y / ITEM_HEIGHT);
      const clamped = Math.max(0, Math.min(1, top));
      setCenteredIndex(clamped);
    },
    [scrollY],
  );

  const handleScrollEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const y = e.nativeEvent.contentOffset.y;
      const top = Math.round(y / ITEM_HEIGHT);
      const clamped = Math.max(0, Math.min(1, top));
      setCenteredIndex(clamped);
      onSelect(clamped);
      centerFlat(PAD + clamped, true);
    },
    [onSelect, centerFlat],
  );

  const renderItem = useCallback(
    ({ item, index }: { item: PItem; index: number }) => {
      if (!item.label) return <View style={col.item} />;

      const inputBase = (index - PAD) * ITEM_HEIGHT;
      const inputRange = [
        inputBase - ITEM_HEIGHT,
        inputBase,
        inputBase + ITEM_HEIGHT,
      ];
      const rotateX = scrollY.interpolate({
        inputRange,
        outputRange: ["-18deg", "0deg", "18deg"],
        extrapolate: "clamp",
      });
      const opacity = scrollY.interpolate({
        inputRange,
        outputRange: [0.4, 1, 0.4],
        extrapolate: "clamp",
      });
      const scale = scrollY.interpolate({
        inputRange,
        outputRange: [0.85, 1, 0.85],
        extrapolate: "clamp",
      });
      const isSelected = item.realIndex === centeredIndex;
      return (
        <Animated.View
          style={[
            col.item,
            {
              opacity,
              transform: [{ perspective: 800 }, { rotateX }, { scale }],
            },
          ]}
        >
          <Text style={[col.text, isSelected && col.textSelected]}>
            {item.label}
          </Text>
        </Animated.View>
      );
    },
    [centeredIndex, scrollY],
  );

  return (
    <View style={[col.wrapper, { flex: 0.7 }]}>
      <View
        pointerEvents="none"
        style={[col.line, { top: ITEM_HEIGHT * PAD }]}
      />
      <View
        pointerEvents="none"
        style={[
          col.line,
          { top: ITEM_HEIGHT * (PAD + 1) - StyleSheet.hairlineWidth },
        ]}
      />
      <FlatList<PItem>
        ref={listRef}
        data={paddedData}
        keyExtractor={(item) => item.key}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_HEIGHT}
        decelerationRate="fast"
        getItemLayout={(_, index) => ({
          length: ITEM_HEIGHT,
          offset: ITEM_HEIGHT * index,
          index,
        })}
        onScroll={handleScroll}
        onMomentumScrollEnd={handleScrollEnd}
        scrollEventThrottle={16}
        removeClippedSubviews={false}
        nestedScrollEnabled
      />
    </View>
  );
};

// ─── TimePicker ───────────────────────────────────────────────────────────────
interface TimePickerProps {
  value: ReminderTime;
  onChange: (time: ReminderTime) => void;
  disabled?: boolean;
}

export const TimePicker: React.FC<TimePickerProps> = ({
  value,
  onChange,
  disabled = false,
}) => {
  const [visible, setVisible] = useState(false);
  const [hourIdx, setHourIdx] = useState(0);
  const [minuteIdx, setMinuteIdx] = useState(0);
  const [periodIdx, setPeriodIdx] = useState(0);

  const handleOpen = () => {
    if (disabled) return;
    const { hourStr, period } = to12h(value.hour);
    setHourIdx(Math.max(0, HOURS_12.indexOf(hourStr)));
    setMinuteIdx(value.minute);
    setPeriodIdx(Math.max(0, PERIODS.indexOf(period)));
    setVisible(true);
  };

  const handleConfirm = () => {
    onChange({
      hour: to24h(HOURS_12[hourIdx], PERIODS[periodIdx]),
      minute: minuteIdx,
    });
    setVisible(false);
  };

  const MINUTES_DISPLAY = useMemo(
    () => Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0")),
    [],
  );

  const previewLabel = `${HOURS_12[hourIdx]}:${MINUTES_DISPLAY[minuteIdx]} ${PERIODS[periodIdx]}`;

  return (
    <>
      {/* ── Trigger ── */}
      <View style={styles.container}>
        <Text style={styles.label}>Reminder time</Text>
        <TouchableOpacity
          style={[styles.timeBtn, disabled && styles.timeBtnDisabled]}
          onPress={handleOpen}
          activeOpacity={disabled ? 1 : 0.75}
        >
          <Text style={[styles.timeText, disabled && styles.timeTextDisabled]}>
            {formatTime(value)}
          </Text>
          {!disabled && <Text style={styles.chevron}>›</Text>}
        </TouchableOpacity>
      </View>

      {/* ── Modal ── */}
      <Modal
        visible={visible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setVisible(false)}>
          <View style={styles.backdrop} />
        </TouchableWithoutFeedback>

        <View style={styles.cardContainer} pointerEvents="box-none">
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Set Reminder Time</Text>
              <Text style={styles.cardSub}>Daily workout reminder</Text>
            </View>

            <Text style={styles.liveTime}>{previewLabel}</Text>

            {/* Three drum columns: hour · minute · period */}
            <View style={styles.drumsRow}>
              <DrumColumn
                items={HOURS_12}
                selectedIndex={hourIdx}
                onSelect={setHourIdx}
              />
              <Text style={styles.colon}>:</Text>
              <DrumColumn
                items={MINUTES_DISPLAY}
                selectedIndex={minuteIdx}
                onSelect={setMinuteIdx}
              />
              {/* AM/PM — 2 items only, no repeat */}
              <View style={styles.periodSpacer} />
              <PeriodColumn selectedIndex={periodIdx} onSelect={setPeriodIdx} />
            </View>

            <View style={styles.actions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setVisible(false)}
                activeOpacity={0.7}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmBtn}
                onPress={handleConfirm}
                activeOpacity={0.85}
              >
                <Text style={styles.confirmText}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  container: { gap: 10 },
  label: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  timeBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  timeBtnDisabled: { opacity: 0.45 },
  timeText: { color: COLORS.text, fontSize: 17, fontWeight: "600" },
  timeTextDisabled: { color: COLORS.textDisabled },
  chevron: {
    color: COLORS.textTertiary,
    fontSize: 22,
    fontWeight: "300",
    lineHeight: 24,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.65)",
  },
  cardContainer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    width: 320,
    backgroundColor: COLORS.surface,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingTop: 24,
    paddingBottom: 20,
    paddingHorizontal: 20,
    gap: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.5,
    shadowRadius: 32,
    elevation: 24,
  },
  cardHeader: { gap: 3 },
  cardTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: "700",
    letterSpacing: -0.2,
  },
  cardSub: { color: COLORS.textSecondary, fontSize: 13 },
  liveTime: {
    color: COLORS.primary,
    fontSize: 38,
    fontWeight: "700",
    textAlign: "center",
    letterSpacing: -1,
  },
  drumsRow: {
    flexDirection: "row",
    alignItems: "center",
    height: PICKER_HEIGHT,
  },
  colon: {
    color: COLORS.textSecondary,
    fontSize: 24,
    fontWeight: "300",
    paddingHorizontal: 4,
    marginBottom: 4,
  },
  periodSpacer: { width: 8 },
  actions: { flexDirection: "row", gap: 10, marginTop: 4 },
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceElevated,
    alignItems: "center",
  },
  cancelText: { color: COLORS.textSecondary, fontSize: 15, fontWeight: "600" },
  confirmBtn: {
    flex: 2,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: "center",
  },
  confirmText: { color: COLORS.background, fontSize: 15, fontWeight: "700" },
});
