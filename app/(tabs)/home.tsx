import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useRef } from "react";
import {
  Animated,
  Dimensions,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Colors } from "../../constants/theme";

const { width } = Dimensions.get("window");

// ─── Types ────────────────────────────────────────────────────────────────────
interface FavoriteTemplate {
  id: string;
  name: string;
  icon: string;
  exercises: number;
  duration: string;
  color: string;
}

interface Stat {
  label: string;
  value: string;
  sub: string;
  icon: keyof typeof Ionicons.glyphMap;
}

interface RecentActivity {
  id: string;
  name: string;
  icon: string;
  date: string;
  duration: string;
  volume: string;
  sets: number;
  color: string;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────
const FAVORITE_TEMPLATES: FavoriteTemplate[] = [
  {
    id: "1",
    name: "Push Day",
    icon: "💪",
    exercises: 6,
    duration: "45 min",
    color: "#FF4D4D",
  },
  {
    id: "2",
    name: "Pull Day",
    icon: "🏋️",
    exercises: 5,
    duration: "40 min",
    color: "#4D9FFF",
  },
  {
    id: "3",
    name: "Leg Day",
    icon: "🦵",
    exercises: 7,
    duration: "55 min",
    color: "#FF9F4D",
  },
  {
    id: "4",
    name: "Core Blast",
    icon: "🔥",
    exercises: 4,
    duration: "25 min",
    color: "#FF4D9F",
  },
  {
    id: "5",
    name: "Full Body",
    icon: "⚡",
    exercises: 8,
    duration: "60 min",
    color: "#4DFFB4",
  },
];

const STATS: Stat[] = [
  { label: "STREAK", value: "7", sub: "days", icon: "flame" },
  { label: "WORKOUTS", value: "18", sub: "this month", icon: "barbell" },
  { label: "VOLUME", value: "24.6k", sub: "kg lifted", icon: "trending-up" },
  { label: "AVG TIME", value: "48m", sub: "per session", icon: "time" },
];

const RECENT_ACTIVITY: RecentActivity[] = [
  {
    id: "1",
    name: "Push Day",
    icon: "💪",
    date: "Today",
    duration: "47 min",
    volume: "3,240 kg",
    sets: 18,
    color: "#FF4D4D",
  },
  {
    id: "2",
    name: "Leg Day",
    icon: "🦵",
    date: "Yesterday",
    duration: "58 min",
    volume: "4,100 kg",
    sets: 22,
    color: "#FF9F4D",
  },
  {
    id: "3",
    name: "Pull Day",
    icon: "🏋️",
    date: "Mon",
    duration: "42 min",
    volume: "2,870 kg",
    sets: 16,
    color: "#4D9FFF",
  },
];

const WEEKLY_BARS = [
  { day: "M", pct: 0.7, active: false },
  { day: "T", pct: 0.5, active: false },
  { day: "W", pct: 0.85, active: false },
  { day: "T", pct: 0.3, active: false },
  { day: "F", pct: 0.95, active: false },
  { day: "S", pct: 0.6, active: false },
  { day: "S", pct: 1.0, active: true },
];

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({ item, index }: { item: Stat; index: number }) {
  const isAccent = index === 0;
  return (
    <View style={[styles.statCard, isAccent && styles.statCardAccent]}>
      <View
        style={[styles.statIconWrap, isAccent && styles.statIconWrapAccent]}
      >
        <Ionicons
          name={item.icon}
          size={16}
          color={isAccent ? Colors.background : Colors.primary}
        />
      </View>
      <Text style={[styles.statValue, isAccent && styles.statValueAccent]}>
        {item.value}
      </Text>
      <Text
        style={[
          styles.statLabel,
          isAccent && { color: "rgba(255,255,255,0.6)" },
        ]}
      >
        {item.label}
      </Text>
      <Text
        style={[
          styles.statSub,
          isAccent && { color: "rgba(255,255,255,0.75)" },
        ]}
      >
        {item.sub}
      </Text>
    </View>
  );
}

// ─── Template Card ────────────────────────────────────────────────────────────
function TemplateCard({
  item,
  onPress,
}: {
  item: FavoriteTemplate;
  onPress: (i: FavoriteTemplate) => void;
}) {
  const scale = useRef(new Animated.Value(1)).current;
  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        style={styles.templateCard}
        onPressIn={() =>
          Animated.spring(scale, {
            toValue: 0.94,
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
        onPress={() => onPress(item)}
      >
        <View
          style={[styles.templateAccent, { backgroundColor: item.color }]}
        />
        <View style={styles.templateBody}>
          <Text style={styles.templateEmoji}>{item.icon}</Text>
          <Text style={styles.templateName}>{item.name}</Text>
          <View style={styles.templateMeta}>
            <View style={styles.templateMetaChip}>
              <Ionicons
                name="barbell-outline"
                size={10}
                color={Colors.textTertiary}
              />
              <Text style={styles.templateMetaText}>{item.exercises}</Text>
            </View>
            <View style={styles.templateMetaChip}>
              <Ionicons
                name="time-outline"
                size={10}
                color={Colors.textTertiary}
              />
              <Text style={styles.templateMetaText}>{item.duration}</Text>
            </View>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

// ─── Activity Row ─────────────────────────────────────────────────────────────
function ActivityRow({
  item,
  isLast,
}: {
  item: RecentActivity;
  isLast: boolean;
}) {
  return (
    <>
      <View style={styles.activityRow}>
        <View style={[styles.activityDot, { backgroundColor: item.color }]} />
        <View
          style={[
            styles.activityIconBox,
            { backgroundColor: item.color + "18" },
          ]}
        >
          <Text style={styles.activityEmoji}>{item.icon}</Text>
        </View>
        <View style={styles.activityInfo}>
          <Text style={styles.activityName}>{item.name}</Text>
          <Text style={styles.activityMetaText}>
            {item.date}
            {"  ·  "}
            {item.duration}
            {"  ·  "}
            {item.sets} sets
          </Text>
        </View>
        <View style={styles.activityRight}>
          <Text style={[styles.activityVolume, { color: item.color }]}>
            {item.volume}
          </Text>
          <Ionicons
            name="chevron-forward"
            size={14}
            color={Colors.textTertiary}
          />
        </View>
      </View>
      {!isLast && <View style={styles.activityDivider} />}
    </>
  );
}

// ─── Home Screen ──────────────────────────────────────────────────────────────
export default function HomeScreen() {
  const router = useRouter();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(24)).current;
  const btnScale = useRef(new Animated.Value(1)).current;
  const btn2Scale = useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 520,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        friction: 9,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#0A0A0F" />

      {/* Background glows */}
      <View style={styles.glowTopRight} />
      <View style={styles.glowBottomLeft} />

      <Animated.ScrollView
        style={{ flex: 1, opacity: fadeAnim }}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ── */}
        <Animated.View
          style={[styles.header, { transform: [{ translateY: slideAnim }] }]}
        >
          <View style={styles.headerLeft}>
            <Text style={styles.headerEyebrow}>GOOD MORNING</Text>
            <Text style={styles.headerName}>Kimheng 👋</Text>
            <Text style={styles.headerSub}>
              Ready to lock in today&apos;s session?
            </Text>
          </View>
          <Pressable
            style={styles.avatar}
            onPress={() => router.push("/profile" as any)}
          >
            <Text style={styles.avatarInitial}>K</Text>
            <View style={styles.avatarBadge} />
          </Pressable>
        </Animated.View>

        {/* ── Stats Grid ── */}
        <View style={styles.statsGrid}>
          {STATS.map((s, i) => (
            <StatCard key={s.label} item={s} index={i} />
          ))}
        </View>

        {/* ── Primary CTA ── */}
        <Animated.View style={{ transform: [{ scale: btnScale }] }}>
          <Pressable
            style={styles.startBtn}
            onPressIn={() =>
              Animated.spring(btnScale, {
                toValue: 0.97,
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
            onPress={() => console.log("Start workout")}
          >
            <Ionicons name="flash" size={20} color="#fff" />
            <Text style={styles.startBtnText}>START WORKOUT</Text>
          </Pressable>
        </Animated.View>

        {/* ── Secondary Actions ── */}
        <View style={styles.secondaryRow}>
          <Animated.View
            style={[{ flex: 1 }, { transform: [{ scale: btn2Scale }] }]}
          >
            <Pressable
              style={styles.secondaryBtn}
              onPressIn={() =>
                Animated.spring(btn2Scale, {
                  toValue: 0.96,
                  useNativeDriver: true,
                }).start()
              }
              onPressOut={() =>
                Animated.spring(btn2Scale, {
                  toValue: 1,
                  friction: 5,
                  useNativeDriver: true,
                }).start()
              }
              onPress={() => console.log("Resume last")}
            >
              <Ionicons name="refresh" size={16} color={Colors.textSecondary} />
              <Text style={styles.secondaryBtnText}>Resume Last</Text>
            </Pressable>
          </Animated.View>
          <Pressable
            style={[styles.secondaryBtn, { flex: 1 }]}
            onPress={() => router.replace("/(tabs)/workout")}
          >
            <Ionicons
              name="copy-outline"
              size={16}
              color={Colors.textSecondary}
            />
            <Text style={styles.secondaryBtnText}>Use Template</Text>
          </Pressable>
        </View>

        {/* ── Motivation Card ── */}
        <View style={styles.motivationCard}>
          <View style={styles.motivationIcon}>
            <Ionicons name="bulb" size={18} color={Colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.motivationLabel}>TODAY&apos;S MINDSET</Text>
            <Text style={styles.motivationText}>
              &ldquo;One more set is one step closer.&rdquo;
            </Text>
          </View>
        </View>

        {/* ── Weekly Progress Chart ── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>WEEKLY VOLUME</Text>
            <Text style={styles.sectionLink}>Details ›</Text>
          </View>
          <View style={styles.chartCard}>
            <View style={styles.chartBars}>
              {WEEKLY_BARS.map((bar, i) => (
                <View key={i} style={styles.chartBarWrap}>
                  <View style={styles.chartBarTrack}>
                    <View
                      style={[
                        styles.chartBar,
                        {
                          height: `${bar.pct * 100}%` as any,
                          backgroundColor: bar.active
                            ? Colors.primary
                            : Colors.primary + "35",
                        },
                      ]}
                    />
                  </View>
                  <Text
                    style={[
                      styles.chartDay,
                      bar.active && styles.chartDayActive,
                    ]}
                  >
                    {bar.day}
                  </Text>
                </View>
              ))}
            </View>
            <View style={styles.chartFooter}>
              <Text style={styles.chartStat}>
                Peak: <Text style={{ color: Colors.primary }}>4,100 kg</Text>
              </Text>
              <Text style={styles.chartStat}>
                Avg:{" "}
                <Text style={{ color: Colors.textSecondary }}>3,240 kg</Text>
              </Text>
            </View>
          </View>
        </View>

        {/* ── Favourite Templates ── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>FAVOURITES</Text>
            <Pressable onPress={() => router.replace("/(tabs)/workout")}>
              <Text style={styles.sectionLink}>View all ›</Text>
            </Pressable>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.templateScroll}
          >
            {FAVORITE_TEMPLATES.map((t) => (
              <TemplateCard
                key={t.id}
                item={t}
                onPress={(item) => console.log("Start template:", item.name)}
              />
            ))}
          </ScrollView>
        </View>

        {/* ── Recent Activity ── */}
        <View style={[styles.section, { marginBottom: 32 }]}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>RECENT ACTIVITY</Text>
            <Pressable onPress={() => console.log("View history")}>
              <Text style={styles.sectionLink}>See all ›</Text>
            </Pressable>
          </View>
          <View style={styles.activityCard}>
            {RECENT_ACTIVITY.map((item, i) => (
              <ActivityRow
                key={item.id}
                item={item}
                isLast={i === RECENT_ACTIVITY.length - 1}
              />
            ))}
          </View>
        </View>
      </Animated.ScrollView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#0A0A0F",
  },
  glowTopRight: {
    position: "absolute",
    top: -60,
    right: -60,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: Colors.primary + "18",
  },
  glowBottomLeft: {
    position: "absolute",
    bottom: 80,
    left: -80,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: Colors.primary + "0A",
  },
  scroll: {
    paddingTop: 56,
    paddingBottom: 110,
    paddingHorizontal: 20,
  },

  // Header
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 28,
  },
  headerLeft: { flex: 1 },
  headerEyebrow: {
    color: Colors.primary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 2.5,
    marginBottom: 6,
  },
  headerName: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "900",
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  headerSub: {
    color: Colors.textSecondary,
    fontSize: 13,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: Colors.primary,
    shadowOpacity: 0.55,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
    marginTop: 4,
  },
  avatarInitial: { color: "#fff", fontSize: 18, fontWeight: "900" },
  avatarBadge: {
    position: "absolute",
    bottom: 1,
    right: 1,
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: "#4DFFB4",
    borderWidth: 2,
    borderColor: "#0A0A0F",
  },

  // Stats
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 20,
  },
  statCard: {
    width: (width - 50) / 2,
    backgroundColor: "#141419",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#1E1E28",
  },
  statCardAccent: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  statIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: Colors.primary + "20",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  statIconWrapAccent: {
    backgroundColor: "rgba(255,255,255,0.25)",
  },
  statValue: {
    color: "#FFFFFF",
    fontSize: 26,
    fontWeight: "900",
    letterSpacing: -0.5,
    lineHeight: 30,
  },
  statValueAccent: { color: "#fff" },
  statLabel: {
    color: Colors.textTertiary,
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginTop: 4,
  },
  statSub: {
    color: Colors.textSecondary,
    fontSize: 11,
    marginTop: 2,
  },

  // Start button
  startBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: Colors.primary,
    borderRadius: 18,
    paddingVertical: 20,
    marginBottom: 12,
    shadowColor: Colors.primary,
    shadowOpacity: 0.5,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 6 },
    elevation: 12,
  },
  startBtnText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "900",
    letterSpacing: 3,
  },

  // Secondary
  secondaryRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 20,
  },
  secondaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    backgroundColor: "#141419",
    borderRadius: 14,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: "#1E1E28",
  },
  secondaryBtnText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: "600",
  },

  // Motivation
  motivationCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: Colors.primary + "12",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.primary + "30",
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 28,
  },
  motivationIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.primary + "20",
    alignItems: "center",
    justifyContent: "center",
  },
  motivationLabel: {
    color: Colors.primary,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 2,
    marginBottom: 3,
  },
  motivationText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "500",
    fontStyle: "italic",
    lineHeight: 18,
  },

  // Section
  section: { marginBottom: 28 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  sectionTitle: {
    color: Colors.textTertiary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 2,
  },
  sectionLink: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: "700",
  },

  // Chart
  chartCard: {
    backgroundColor: "#141419",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#1E1E28",
    padding: 16,
  },
  chartBars: {
    flexDirection: "row",
    alignItems: "flex-end",
    height: 80,
    gap: 6,
    marginBottom: 12,
  },
  chartBarWrap: {
    flex: 1,
    alignItems: "center",
    gap: 6,
    height: "100%",
    justifyContent: "flex-end",
  },
  chartBarTrack: {
    flex: 1,
    width: "100%",
    justifyContent: "flex-end",
  },
  chartBar: {
    width: "100%",
    borderRadius: 4,
    minHeight: 4,
  },
  chartDay: {
    color: Colors.textTertiary,
    fontSize: 10,
    fontWeight: "600",
  },
  chartDayActive: {
    color: Colors.primary,
    fontWeight: "800",
  },
  chartFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#1E1E28",
    paddingTop: 10,
  },
  chartStat: {
    color: Colors.textTertiary,
    fontSize: 11,
    fontWeight: "600",
  },

  // Templates
  templateScroll: { gap: 12, paddingRight: 4 },
  templateCard: {
    width: 140,
    backgroundColor: "#141419",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#1E1E28",
    overflow: "hidden",
  },
  templateAccent: { height: 3, width: "100%" },
  templateBody: { padding: 14, gap: 6 },
  templateEmoji: { fontSize: 26, marginBottom: 4 },
  templateName: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
  templateMeta: { flexDirection: "row", gap: 8, marginTop: 2 },
  templateMetaChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  templateMetaText: {
    color: Colors.textTertiary,
    fontSize: 11,
    fontWeight: "500",
  },

  // Activity
  activityCard: {
    backgroundColor: "#141419",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#1E1E28",
    overflow: "hidden",
  },
  activityRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 12,
  },
  activityDot: {
    width: 3,
    height: 36,
    borderRadius: 2,
  },
  activityIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  activityEmoji: { fontSize: 20 },
  activityInfo: { flex: 1 },
  activityName: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 3,
  },
  activityMetaText: {
    color: Colors.textTertiary,
    fontSize: 11,
  },
  activityRight: {
    alignItems: "flex-end",
    gap: 4,
  },
  activityVolume: {
    fontSize: 13,
    fontWeight: "800",
  },
  activityDivider: {
    height: 1,
    backgroundColor: "#1E1E28",
    marginLeft: 69,
  },
});
