import { useRouter } from "expo-router";
import LottieView from "lottie-react-native";
import React, { useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Colors } from "../../constants/theme";

const { width } = Dimensions.get("window");

// ── Module-level flag — survives navigation, resets only on full app restart ──
let welcomeHasPlayed = false;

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
  icon: string;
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

interface TabItem {
  id: string;
  label: string;
  icon: string;
}

interface TabBarProps {
  activeTab: string;
  onTabPress: (tabId: string) => void;
}

interface WelcomeAnimationProps {
  visible: boolean;
  onFinish: () => void;
}

interface TemplateCardProps {
  item: FavoriteTemplate;
  onPress: (item: FavoriteTemplate) => void;
}

interface StatCardProps {
  item: Stat;
  index: number;
}

interface ActivityItemProps {
  item: RecentActivity;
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
  { label: "WORKOUTS", value: "18", sub: "this month", icon: "🏅" },
  { label: "VOLUME", value: "24.6k", sub: "kg lifted", icon: "📦" },
  { label: "STREAK", value: "7", sub: "day streak", icon: "🔥" },
  { label: "AVG TIME", value: "48m", sub: "per session", icon: "⏱" },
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

// ─── Welcome Lottie Overlay ───────────────────────────────────────────────────
function WelcomeAnimation({ visible, onFinish }: WelcomeAnimationProps) {
  const textOpacity = useRef(new Animated.Value(0)).current;
  const textY = useRef(new Animated.Value(20)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoY = useRef(new Animated.Value(-20)).current;

  React.useEffect(() => {
    if (!visible) return;

    // 1. LOCK IN fades in first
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

    // 2. Badge + title fades in 400ms later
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

    // 3. Auto-dismiss after 2 seconds
    const timer = setTimeout(onFinish, 2000);
    return () => clearTimeout(timer);
  }, [visible, logoOpacity, logoY, textOpacity, textY, onFinish]);

  if (!visible) return null;

  return (
    <Modal transparent animationType="fade" visible={visible}>
      <View style={welcomeStyles.container}>
        {/* LOCK IN — same as index.tsx */}
        <Animated.View
          style={[
            welcomeStyles.logoGroup,
            { opacity: logoOpacity, transform: [{ translateY: logoY }] },
          ]}
        >
          <Text style={welcomeStyles.splashTitle}>LOCK</Text>
          <Text style={welcomeStyles.splashSubtitle}>IN</Text>
        </Animated.View>

        {/* Dumbbell Lottie */}
        <LottieView
          source={require("../../assets/animations/welcome.json")}
          autoPlay
          loop={false}
          style={welcomeStyles.lottie}
        />

        {/* Welcome text */}
        <Animated.View
          style={[
            welcomeStyles.textBlock,
            { opacity: textOpacity, transform: [{ translateY: textY }] },
          ]}
        >
          <View style={welcomeStyles.badge}>
            <View style={welcomeStyles.badgePill}>
              <Text style={welcomeStyles.badgePillText}>FOR</Text>
            </View>
            <Text style={welcomeStyles.badgeLabel}>YOUR FITNESS</Text>
          </View>
          <Text style={welcomeStyles.title}>Welcome Back 👋</Text>
          <Text style={welcomeStyles.sub}>Let&apos;s get after it today</Text>
        </Animated.View>
      </View>
    </Modal>
  );
}

// ─── Shared Tab Bar ───────────────────────────────────────────────────────────
export function TabBar({ activeTab, onTabPress }: TabBarProps) {
  const tabs: TabItem[] = [
    { id: "home", label: "Home", icon: "⚡" },
    { id: "workout", label: "Workout", icon: "💪" },
    { id: "history", label: "History", icon: "📋" },
    { id: "profile", label: "Profile", icon: "👤" },
  ];
  return (
    <View style={styles.tabBar}>
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <Pressable
            key={tab.id}
            style={styles.tabItem}
            onPress={() => onTabPress(tab.id)}
          >
            <View
              style={[styles.tabIconWrap, isActive && styles.tabIconActive]}
            >
              <Text style={[styles.tabIcon, isActive && styles.tabIconBig]}>
                {tab.icon}
              </Text>
              {isActive && <View style={styles.tabActiveDot} />}
            </View>
            <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// ─── Template Card ────────────────────────────────────────────────────────────
function TemplateCard({ item, onPress }: TemplateCardProps) {
  const scale = useRef(new Animated.Value(1)).current;
  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        style={styles.templateCard}
        onPressIn={() =>
          Animated.spring(scale, {
            toValue: 0.93,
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
          style={[styles.templateAccentBar, { backgroundColor: item.color }]}
        />
        <View style={styles.templateIconCircle}>
          <Text style={styles.templateEmoji}>{item.icon}</Text>
        </View>
        <Text style={styles.templateName} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.templateMeta}>{item.exercises} exercises</Text>
        <View
          style={[
            styles.templateDurationBadge,
            {
              backgroundColor: item.color + "20",
              borderColor: item.color + "40",
            },
          ]}
        >
          <Text style={[styles.templateDuration, { color: item.color }]}>
            {item.duration}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({ item, index }: StatCardProps) {
  const isHighlighted = index === 2;
  return (
    <View
      style={[styles.statCard, isHighlighted && styles.statCardHighlighted]}
    >
      <Text style={styles.statIcon}>{item.icon}</Text>
      <Text
        style={[styles.statValue, isHighlighted && styles.statValueHighlighted]}
      >
        {item.value}
      </Text>
      <Text style={styles.statLabel}>{item.label}</Text>
      <Text style={styles.statSub}>{item.sub}</Text>
    </View>
  );
}

// ─── Activity Item ────────────────────────────────────────────────────────────
function ActivityItem({ item }: ActivityItemProps) {
  return (
    <View style={styles.activityItem}>
      <View
        style={[
          styles.activityIconWrap,
          {
            borderColor: item.color + "50",
            backgroundColor: item.color + "15",
          },
        ]}
      >
        <Text style={styles.activityEmoji}>{item.icon}</Text>
      </View>
      <View style={styles.activityInfo}>
        <Text style={styles.activityName}>{item.name}</Text>
        <View style={styles.activityMetaRow}>
          <Text style={styles.activityDateChip}>{item.date}</Text>
          <Text style={styles.activityDot}>·</Text>
          <Text style={styles.activityDuration}>{item.duration}</Text>
        </View>
      </View>
      <View style={styles.activityStats}>
        <Text style={[styles.activityVolume, { color: item.color }]}>
          {item.volume}
        </Text>
        <View style={styles.activitySetsBadge}>
          <Text style={styles.activitySets}>{item.sets} sets</Text>
        </View>
      </View>
    </View>
  );
}

// ─── Dashboard Screen ─────────────────────────────────────────────────────────
export default function HomeScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<string>("home");

  // Module-level flag means this stays false after first visit ✅
  const [showWelcome, setShowWelcome] = useState<boolean>(!welcomeHasPlayed);

  const handleWelcomeFinish = (): void => {
    welcomeHasPlayed = true;
    setShowWelcome(false);
  };

  const headerOpacity = useRef(new Animated.Value(0)).current;
  const headerY = useRef(new Animated.Value(-20)).current;
  const contentOpacity = useRef(new Animated.Value(0)).current;
  const contentY = useRef(new Animated.Value(30)).current;
  const quickBtnScale = useRef(new Animated.Value(1)).current;
  const repeatBtnScale = useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(headerOpacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(headerY, {
        toValue: 0,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
    setTimeout(() => {
      Animated.parallel([
        Animated.timing(contentOpacity, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.spring(contentY, {
          toValue: 0,
          friction: 8,
          useNativeDriver: true,
        }),
      ]).start();
    }, 150);
  }, [headerOpacity, headerY, contentOpacity, contentY]);

  const handleTabPress = (tabId: string): void => {
    if (tabId === "home") return;
    setActiveTab(tabId);
    if (tabId === "workout") router.navigate("/(tabs)/workout");
    if (tabId === "history") router.navigate("/(tabs)/history");
    if (tabId === "profile") router.navigate("/(tabs)/profile");
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />
      <View style={styles.blobTop} />
      <View style={styles.blobBottom} />
      <View style={styles.blobAccent} />

      {/* ── Welcome Lottie Overlay ── */}
      <WelcomeAnimation visible={showWelcome} onFinish={handleWelcomeFinish} />

      {/* ── Header ── */}
      <Animated.View
        style={[
          styles.header,
          { opacity: headerOpacity, transform: [{ translateY: headerY }] },
        ]}
      >
        <View style={styles.headerLeft}>
          <View style={styles.badge}>
            <View style={styles.badgePill}>
              <Text style={styles.badgePillText}>FOR</Text>
            </View>
            <Text style={styles.badgeLabel}>YOUR FITNESS</Text>
          </View>
          <Text style={styles.greeting}>Good morning,</Text>
          <Text style={styles.userName}>Kim Heng 👋</Text>
        </View>
        <Pressable style={styles.avatarBtn}>
          <Text style={styles.avatarInitial}>K</Text>
          <View style={styles.avatarOnline} />
        </Pressable>
      </Animated.View>

      {/* ── Scrollable Content ── */}
      <Animated.ScrollView
        style={{ flex: 1, opacity: contentOpacity }}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Today's Goal Banner */}
        <View style={styles.goalBanner}>
          <View style={styles.goalBannerLeft}>
            <Text style={styles.goalBannerLabel}>TODAY&apos;S GOAL</Text>
            <Text style={styles.goalBannerTitle}>Push Day 💪</Text>
            <Text style={styles.goalBannerSub}>
              6 exercises · 45 min estimated
            </Text>
          </View>
          <Pressable style={styles.goalBannerBtn}>
            <Text style={styles.goalBannerBtnText}>START</Text>
          </Pressable>
        </View>

        {/* Quick Start */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>QUICK START</Text>
          <View style={styles.quickStartRow}>
            <Animated.View
              style={[
                styles.quickBtnWrap,
                { transform: [{ scale: quickBtnScale }] },
              ]}
            >
              <Pressable
                style={styles.quickStartBtn}
                onPressIn={() =>
                  Animated.spring(quickBtnScale, {
                    toValue: 0.95,
                    useNativeDriver: true,
                  }).start()
                }
                onPressOut={() =>
                  Animated.spring(quickBtnScale, {
                    toValue: 1,
                    friction: 5,
                    useNativeDriver: true,
                  }).start()
                }
                onPress={() => console.log("Start blank workout")}
              >
                <Text style={styles.quickStartIconText}>＋</Text>
                <Text style={styles.quickStartLabel}>BLANK{"\n"}WORKOUT</Text>
              </Pressable>
            </Animated.View>
            <Animated.View
              style={[
                styles.quickBtnWrap,
                { transform: [{ scale: repeatBtnScale }] },
              ]}
            >
              <Pressable
                style={[styles.quickStartBtn, styles.quickStartBtnAlt]}
                onPressIn={() =>
                  Animated.spring(repeatBtnScale, {
                    toValue: 0.95,
                    useNativeDriver: true,
                  }).start()
                }
                onPressOut={() =>
                  Animated.spring(repeatBtnScale, {
                    toValue: 1,
                    friction: 5,
                    useNativeDriver: true,
                  }).start()
                }
                onPress={() => console.log("Repeat last")}
              >
                <Text
                  style={[styles.quickStartIconText, styles.quickStartIconAlt]}
                >
                  ↩
                </Text>
                <Text
                  style={[styles.quickStartLabel, styles.quickStartLabelAlt]}
                >
                  REPEAT{"\n"}LAST
                </Text>
              </Pressable>
            </Animated.View>
          </View>
        </View>

        {/* Monthly Stats */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>THIS MONTH</Text>
          <View style={styles.statsGrid}>
            {STATS.map((stat, index) => (
              <StatCard key={stat.label} item={stat} index={index} />
            ))}
          </View>
        </View>

        {/* Favourite Templates */}
        <View style={styles.section}>
          <View style={styles.sectionRow}>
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
            {FAVORITE_TEMPLATES.map((item) => (
              <TemplateCard
                key={item.id}
                item={item}
                onPress={(t) => console.log("Start template:", t.name)}
              />
            ))}
          </ScrollView>
        </View>

        {/* Recent Activity */}
        <View style={[styles.section, styles.sectionLast]}>
          <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>RECENT ACTIVITY</Text>
            <Pressable onPress={() => console.log("View history")}>
              <Text style={styles.sectionLink}>See all ›</Text>
            </Pressable>
          </View>
          <View style={styles.activityList}>
            {RECENT_ACTIVITY.map((item, index) => (
              <React.Fragment key={item.id}>
                <ActivityItem item={item} />
                {index < RECENT_ACTIVITY.length - 1 && (
                  <View style={styles.activityDivider} />
                )}
              </React.Fragment>
            ))}
          </View>
        </View>
      </Animated.ScrollView>

      <TabBar activeTab={activeTab} onTabPress={handleTabPress} />
    </View>
  );
}

// ─── Welcome Styles ───────────────────────────────────────────────────────────
const welcomeStyles = StyleSheet.create({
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
    color: Colors.textPrimary,
    fontWeight: "800",
    fontSize: 11,
    letterSpacing: 1,
  },
  badgeLabel: {
    color: Colors.textPrimary,
    fontWeight: "700",
    fontSize: 13,
    letterSpacing: 3,
  },
  title: {
    color: Colors.textPrimary,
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

// ─── Main Styles ──────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  blobTop: {
    position: "absolute",
    top: -100,
    right: -80,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: Colors.primaryMuted + "35",
  },
  blobBottom: {
    position: "absolute",
    bottom: 60,
    left: -80,
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: Colors.primaryMuted + "18",
  },
  blobAccent: {
    position: "absolute",
    top: "40%",
    right: -120,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: "#FF4D4D08",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingHorizontal: 24,
    paddingTop: 56,
    paddingBottom: 16,
  },
  headerLeft: { flex: 1 },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    gap: 8,
  },
  badgePill: {
    backgroundColor: Colors.primary,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  badgePillText: {
    color: Colors.textPrimary,
    fontWeight: "800",
    fontSize: 11,
    letterSpacing: 1,
  },
  badgeLabel: {
    color: Colors.textPrimary,
    fontWeight: "700",
    fontSize: 13,
    letterSpacing: 3,
  },
  greeting: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: "400",
    marginBottom: 2,
  },
  userName: {
    fontSize: 28,
    fontWeight: "900",
    color: Colors.textPrimary,
    letterSpacing: 0.3,
  },
  avatarBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 30,
    shadowColor: Colors.primary,
    shadowOpacity: 0.5,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  avatarInitial: { color: "#fff", fontSize: 18, fontWeight: "900" },
  avatarOnline: {
    position: "absolute",
    bottom: 2,
    right: 2,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#4DFFB4",
    borderWidth: 2,
    borderColor: Colors.background,
  },
  scrollContent: { paddingBottom: 20 },
  goalBanner: {
    marginHorizontal: 24,
    marginBottom: 28,
    marginTop: 8,
    backgroundColor: Colors.primary,
    borderRadius: 20,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    shadowColor: Colors.primary,
    shadowOpacity: 0.45,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
    elevation: 10,
  },
  goalBannerLeft: { flex: 1 },
  goalBannerLabel: {
    color: "rgba(255,255,255,0.65)",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 2,
    marginBottom: 4,
  },
  goalBannerTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "900",
    marginBottom: 4,
  },
  goalBannerSub: {
    color: "rgba(255,255,255,0.70)",
    fontSize: 12,
    fontWeight: "500",
  },
  goalBannerBtn: {
    backgroundColor: "rgba(0,0,0,0.20)",
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
  },
  goalBannerBtnText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "900",
    letterSpacing: 2,
  },
  section: { paddingHorizontal: 24, marginBottom: 28 },
  sectionLast: { marginBottom: 12 },
  sectionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  sectionTitle: {
    color: Colors.textTertiary,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 2,
    marginBottom: 14,
  },
  sectionLink: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 14,
  },
  quickStartRow: { flexDirection: "row", gap: 12 },
  quickBtnWrap: { flex: 1 },
  quickStartBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 18,
    paddingVertical: 22,
    paddingHorizontal: 16,
    alignItems: "center",
    shadowColor: Colors.primary,
    shadowOpacity: 0.45,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 5 },
    elevation: 8,
  },
  quickStartBtnAlt: {
    backgroundColor: Colors.surface,
    shadowOpacity: 0,
    elevation: 0,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  quickStartIconText: {
    fontSize: 26,
    color: "#fff",
    fontWeight: "300",
    marginBottom: 8,
  },
  quickStartIconAlt: { color: Colors.textPrimary },
  quickStartLabel: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1.5,
    textAlign: "center",
    lineHeight: 17,
  },
  quickStartLabelAlt: { color: Colors.textSecondary },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  statCard: {
    width: (width - 48 - 10) / 2,
    backgroundColor: Colors.surface,
    borderRadius: 18,
    paddingVertical: 18,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statCardHighlighted: {
    backgroundColor: Colors.primary + "18",
    borderColor: Colors.primary + "40",
  },
  statIcon: { fontSize: 20, marginBottom: 8 },
  statValue: {
    fontSize: 30,
    fontWeight: "900",
    color: Colors.textPrimary,
    lineHeight: 34,
  },
  statValueHighlighted: { color: Colors.primary },
  statLabel: {
    color: Colors.textTertiary,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginTop: 4,
  },
  statSub: {
    color: Colors.textSecondary,
    fontSize: 11,
    fontWeight: "400",
    marginTop: 2,
  },
  templateScroll: { gap: 12, paddingRight: 24 },
  templateCard: {
    width: 148,
    backgroundColor: Colors.surface,
    borderRadius: 18,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  templateAccentBar: { height: 4, width: "100%", marginBottom: 14 },
  templateIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: Colors.elevatedSurface,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 14,
    marginBottom: 10,
  },
  templateEmoji: { fontSize: 24 },
  templateName: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontWeight: "800",
    marginBottom: 3,
    paddingHorizontal: 14,
  },
  templateMeta: {
    color: Colors.textTertiary,
    fontSize: 11,
    fontWeight: "500",
    marginBottom: 12,
    paddingHorizontal: 14,
  },
  templateDurationBadge: {
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: "flex-start",
    marginHorizontal: 14,
    marginBottom: 14,
    borderWidth: 1,
  },
  templateDuration: { fontSize: 11, fontWeight: "700", letterSpacing: 0.5 },
  activityList: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
  },
  activityItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  activityDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: 16,
  },
  activityIconWrap: {
    width: 46,
    height: 46,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
  },
  activityEmoji: { fontSize: 22 },
  activityInfo: { flex: 1 },
  activityName: {
    color: Colors.textPrimary,
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 4,
  },
  activityMetaRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  activityDateChip: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: "500",
  },
  activityDot: { color: Colors.textTertiary, fontSize: 12 },
  activityDuration: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: "500",
  },
  activityStats: { alignItems: "flex-end", gap: 4 },
  activityVolume: { fontSize: 13, fontWeight: "800" },
  activitySetsBadge: {
    backgroundColor: Colors.elevatedSurface,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  activitySets: { color: Colors.textTertiary, fontSize: 11, fontWeight: "600" },
  tabBar: {
    flexDirection: "row",
    backgroundColor: Colors.elevatedSurface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingBottom: Platform.OS === "ios" ? 24 : 14,
    paddingTop: 10,
    paddingHorizontal: 8,
  },
  tabItem: { flex: 1, alignItems: "center", gap: 3 },
  tabIconWrap: {
    width: 44,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  tabIconActive: { backgroundColor: Colors.primary + "28" },
  tabIcon: { fontSize: 18 },
  tabIconBig: { fontSize: 20 },
  tabActiveDot: {
    position: "absolute",
    bottom: 1,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.primary,
  },
  tabLabel: {
    color: Colors.textTertiary,
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 0.3,
  },
  tabLabelActive: { color: Colors.primary, fontWeight: "800" },
});