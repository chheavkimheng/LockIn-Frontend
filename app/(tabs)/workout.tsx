import { useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Colors } from "../../constants/theme";

// ─── Types ────────────────────────────────────────────────────────────────────
interface Exercise {
  id: string;
  name: string;
  muscle: string;
  category: string;
  icon: string;
  color: string;
  custom: boolean;
}

interface Template {
  id: string;
  name: string;
  icon: string;
  exercises: string[];
  color: string;
  duration: string;
  favorite: boolean;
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

interface ExerciseRowProps {
  item: Exercise;
  onPress?: (item: Exercise) => void;
}

interface TemplateCardProps {
  item: Template;
  onPress?: (item: Template) => void;
  onDelete?: (item: Template) => void;
}

interface NewExerciseData {
  name: string;
  muscle: string;
  category: string;
}

interface CreateExerciseSheetProps {
  visible: boolean;
  onClose: () => void;
  onSave: (data: NewExerciseData) => void;
  existingNames: string[];
}

// ─── Mock Data ────────────────────────────────────────────────────────────────
const MUSCLE_GROUPS: string[] = [
  "All",
  "Chest",
  "Back",
  "Legs",
  "Shoulders",
  "Arms",
  "Core",
];

const EXERCISES: Exercise[] = [
  // Barbell
  {
    id: "e1",
    name: "Barbell Squat",
    muscle: "Legs",
    category: "Compound",
    icon: "🏋️",
    color: "#FF9F4D",
    custom: false,
  },
  {
    id: "e2",
    name: "Deadlift",
    muscle: "Back",
    category: "Compound",
    icon: "⚡",
    color: "#4D9FFF",
    custom: false,
  },
  {
    id: "e3",
    name: "Bench Press",
    muscle: "Chest",
    category: "Compound",
    icon: "💪",
    color: "#FF4D4D",
    custom: false,
  },
  {
    id: "e4",
    name: "Overhead Press",
    muscle: "Shoulders",
    category: "Compound",
    icon: "🔝",
    color: "#FF4D9F",
    custom: false,
  },
  {
    id: "e5",
    name: "Barbell Row",
    muscle: "Back",
    category: "Compound",
    icon: "🏋️",
    color: "#4D9FFF",
    custom: false,
  },
  // Dumbbell
  {
    id: "e6",
    name: "DB Bench Press",
    muscle: "Chest",
    category: "Compound",
    icon: "💪",
    color: "#FF4D4D",
    custom: false,
  },
  {
    id: "e7",
    name: "DB Row",
    muscle: "Back",
    category: "Compound",
    icon: "🏋️",
    color: "#4D9FFF",
    custom: false,
  },
  {
    id: "e8",
    name: "DB Shoulder Press",
    muscle: "Shoulders",
    category: "Compound",
    icon: "🔝",
    color: "#FF4D9F",
    custom: false,
  },
  {
    id: "e9",
    name: "Dumbbell Lunges",
    muscle: "Legs",
    category: "Compound",
    icon: "🦵",
    color: "#FF9F4D",
    custom: false,
  },
  // Bodyweight
  {
    id: "e10",
    name: "Pull-ups",
    muscle: "Back",
    category: "Compound",
    icon: "🤸",
    color: "#4DFFB4",
    custom: false,
  },
  {
    id: "e11",
    name: "Dips",
    muscle: "Chest",
    category: "Compound",
    icon: "💪",
    color: "#FF4D4D",
    custom: false,
  },
  {
    id: "e12",
    name: "Push-ups",
    muscle: "Chest",
    category: "Accessory",
    icon: "🔥",
    color: "#FF4D4D",
    custom: false,
  },
  // Accessories
  {
    id: "e13",
    name: "Bicep Curl",
    muscle: "Arms",
    category: "Accessory",
    icon: "💪",
    color: "#FF9F4D",
    custom: false,
  },
  {
    id: "e14",
    name: "Tricep Extension",
    muscle: "Arms",
    category: "Accessory",
    icon: "💥",
    color: "#FF4D9F",
    custom: false,
  },
  {
    id: "e15",
    name: "Lateral Raise",
    muscle: "Shoulders",
    category: "Accessory",
    icon: "🔝",
    color: "#4D9FFF",
    custom: false,
  },
  {
    id: "e16",
    name: "Leg Press",
    muscle: "Legs",
    category: "Compound",
    icon: "🦵",
    color: "#FF9F4D",
    custom: false,
  },
  {
    id: "e17",
    name: "Romanian Deadlift",
    muscle: "Legs",
    category: "Compound",
    icon: "⚡",
    color: "#4DFFB4",
    custom: false,
  },
  {
    id: "e18",
    name: "Cable Fly",
    muscle: "Chest",
    category: "Accessory",
    icon: "🔥",
    color: "#FF4D4D",
    custom: false,
  },
  {
    id: "e19",
    name: "Face Pull",
    muscle: "Shoulders",
    category: "Accessory",
    icon: "🔝",
    color: "#FF4D9F",
    custom: false,
  },
  {
    id: "e20",
    name: "Plank",
    muscle: "Core",
    category: "Accessory",
    icon: "🔥",
    color: "#4DFFB4",
    custom: false,
  },
  {
    id: "e21",
    name: "Ab Wheel Rollout",
    muscle: "Core",
    category: "Accessory",
    icon: "⚡",
    color: "#4DFFB4",
    custom: false,
  },
  {
    id: "e22",
    name: "Hanging Leg Raise",
    muscle: "Core",
    category: "Accessory",
    icon: "🤸",
    color: "#4DFFB4",
    custom: false,
  },
];

const TEMPLATES: Template[] = [
  {
    id: "t1",
    name: "Push Day A",
    icon: "💪",
    exercises: [
      "Bench Press",
      "Overhead Press",
      "DB Bench Press",
      "Lateral Raise",
      "Tricep Extension",
      "Cable Fly",
    ],
    color: "#FF4D4D",
    duration: "45 min",
    favorite: true,
  },
  {
    id: "t2",
    name: "Pull Day A",
    icon: "🏋️",
    exercises: ["Deadlift", "Barbell Row", "Pull-ups", "DB Row", "Bicep Curl"],
    color: "#4D9FFF",
    duration: "40 min",
    favorite: true,
  },
  {
    id: "t3",
    name: "Leg Day A",
    icon: "🦵",
    exercises: [
      "Barbell Squat",
      "Leg Press",
      "Romanian Deadlift",
      "Dumbbell Lunges",
      "Hanging Leg Raise",
    ],
    color: "#FF9F4D",
    duration: "55 min",
    favorite: true,
  },
  {
    id: "t4",
    name: "Core Blast",
    icon: "🔥",
    exercises: ["Plank", "Ab Wheel Rollout", "Hanging Leg Raise", "Push-ups"],
    color: "#FF4D9F",
    duration: "25 min",
    favorite: true,
  },
  {
    id: "t5",
    name: "Full Body",
    icon: "⚡",
    exercises: [
      "Barbell Squat",
      "Bench Press",
      "Deadlift",
      "Overhead Press",
      "Pull-ups",
      "Plank",
      "Bicep Curl",
      "Lateral Raise",
    ],
    color: "#4DFFB4",
    duration: "60 min",
    favorite: true,
  },
  {
    id: "t6",
    name: "Upper Hyper",
    icon: "🔥",
    exercises: [
      "DB Bench Press",
      "DB Row",
      "DB Shoulder Press",
      "Bicep Curl",
      "Tricep Extension",
      "Face Pull",
    ],
    color: "#FF9F4D",
    duration: "50 min",
    favorite: false,
  },
];

// ─── Tab Bar (same as home) ───────────────────────────────────────────────────
function TabBar({ activeTab, onTabPress }: TabBarProps) {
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

// ─── Exercise Row ─────────────────────────────────────────────────────────────
function ExerciseRow({ item, onPress }: ExerciseRowProps) {
  const scale = useRef(new Animated.Value(1)).current;
  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        style={styles.exerciseRow}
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
        onPress={() => onPress && onPress(item)}
      >
        <View
          style={[
            styles.exerciseIconWrap,
            {
              backgroundColor: item.color + "18",
              borderColor: item.color + "40",
            },
          ]}
        >
          <Text style={styles.exerciseEmoji}>{item.icon}</Text>
        </View>
        <View style={styles.exerciseInfo}>
          <View style={styles.exerciseNameRow}>
            <Text style={styles.exerciseName}>{item.name}</Text>
            {item.custom && (
              <View style={styles.customBadge}>
                <Text style={styles.customBadgeText}>CUSTOM</Text>
              </View>
            )}
          </View>
          <Text style={styles.exerciseMuscle}>{item.muscle}</Text>
        </View>
        <View
          style={[
            styles.categoryBadge,
            item.category === "Compound"
              ? styles.categoryCompound
              : styles.categoryAccessory,
          ]}
        >
          <Text
            style={[
              styles.categoryText,
              item.category === "Compound"
                ? styles.categoryTextCompound
                : styles.categoryTextAccessory,
            ]}
          >
            {item.category}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

// ─── Template Card (vertical full-width) ─────────────────────────────────────
function TemplateCard({ item, onPress, onDelete }: TemplateCardProps) {
  const scale = useRef(new Animated.Value(1)).current;
  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        style={styles.templateCard}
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
        onPress={() => onPress && onPress(item)}
      >
        <View
          style={[styles.templateAccentBar, { backgroundColor: item.color }]}
        />
        <View style={styles.templateCardInner}>
          <View style={styles.templateCardLeft}>
            <View
              style={[
                styles.templateIconWrap,
                {
                  backgroundColor: item.color + "20",
                  borderColor: item.color + "40",
                },
              ]}
            >
              <Text style={styles.templateEmoji}>{item.icon}</Text>
            </View>
            <View style={styles.templateInfo}>
              <View style={styles.templateNameRow}>
                <Text style={styles.templateName}>{item.name}</Text>
                {item.favorite && <Text style={styles.favoriteIcon}>⭐</Text>}
              </View>
              <Text style={styles.templateMeta}>
                {item.exercises.length} exercises · {item.duration}
              </Text>
              <Text style={styles.templateExerciseList} numberOfLines={1}>
                {item.exercises.slice(0, 3).join(" · ")}
                {item.exercises.length > 3
                  ? ` +${item.exercises.length - 3}`
                  : ""}
              </Text>
            </View>
          </View>
          <View style={styles.templateActions}>
            <Pressable
              style={[styles.templateStartBtn, { backgroundColor: item.color }]}
              onPress={() => onPress && onPress(item)}
            >
              <Text style={styles.templateStartText}>START</Text>
            </Pressable>
            <Pressable
              style={styles.templateMoreBtn}
              onPress={() => onDelete && onDelete(item)}
            >
              <Text style={styles.templateMoreText}>···</Text>
            </Pressable>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

// ─── Create Exercise Modal ────────────────────────────────────────────────────
function CreateExerciseSheet({ visible, onClose, onSave, existingNames }: CreateExerciseSheetProps) {
  const slideY = useRef(new Animated.Value(400)).current;
  const [name, setName] = useState<string>("");
  const [muscle, setMuscle] = useState<string>("Chest");
  const [category, setCategory] = useState<string>("Compound");
  const [nameError, setNameError] = useState<string | null>(null);

  React.useEffect(() => {
    Animated.spring(slideY, {
      toValue: visible ? 0 : 400,
      friction: 9,
      useNativeDriver: true,
    }).start();
    if (!visible) {
      setName("");
      setNameError(null);
    }
  }, [visible, slideY]);

  const handleSave = (): void => {
    if (!name.trim()) {
      setNameError("Exercise name is required.");
      return;
    }
    if (name.trim().length > 100) {
      setNameError("Name must be 100 characters or less.");
      return;
    }
    if (
      existingNames
        .map((n) => n.toLowerCase())
        .includes(name.trim().toLowerCase())
    ) {
      setNameError("An exercise with this name already exists.");
      return;
    }
    onSave({ name: name.trim(), muscle, category });
    setName("");
    setNameError(null);
  };

  if (!visible) return null;

  const muscles: string[] = ["Chest", "Back", "Legs", "Shoulders", "Arms", "Core"];
  const categories: string[] = ["Compound", "Accessory"];

  return (
    <View style={styles.sheetOverlay}>
      <Pressable style={styles.sheetBackdrop} onPress={onClose} />
      <Animated.View
        style={[styles.sheet, { transform: [{ translateY: slideY }] }]}
      >
        <View style={styles.sheetHandle} />
        <Text style={styles.sheetTitle}>Create Exercise</Text>

        <Text style={styles.sheetLabel}>EXERCISE NAME</Text>
        <View style={[styles.sheetInput, nameError && styles.sheetInputError]}>
          <TextInput
            style={styles.sheetInputText}
            placeholder="e.g. Cable Lateral Raise"
            placeholderTextColor={Colors.textTertiary}
            value={name}
            onChangeText={(v: string) => {
              setName(v);
              if (nameError) setNameError(null);
            }}
            maxLength={100}
            selectionColor={Colors.primary}
          />
        </View>
        {nameError && <Text style={styles.sheetError}>⚠ {nameError}</Text>}
        <Text style={styles.charCount}>{name.length}/100</Text>

        <Text style={styles.sheetLabel}>MUSCLE GROUP</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.pillRow}
        >
          {muscles.map((m) => (
            <Pressable
              key={m}
              style={[styles.pill, muscle === m && styles.pillActive]}
              onPress={() => setMuscle(m)}
            >
              <Text
                style={[styles.pillText, muscle === m && styles.pillTextActive]}
              >
                {m}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <Text style={styles.sheetLabel}>CATEGORY</Text>
        <View style={styles.categoryToggleRow}>
          {categories.map((c) => (
            <Pressable
              key={c}
              style={[
                styles.categoryToggle,
                category === c && styles.categoryToggleActive,
              ]}
              onPress={() => setCategory(c)}
            >
              <Text
                style={[
                  styles.categoryToggleText,
                  category === c && styles.categoryToggleTextActive,
                ]}
              >
                {c}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.sheetBtnRow}>
          <Pressable style={styles.sheetCancelBtn} onPress={onClose}>
            <Text style={styles.sheetCancelText}>Cancel</Text>
          </Pressable>
          <Pressable style={styles.sheetSaveBtn} onPress={handleSave}>
            <Text style={styles.sheetSaveText}>SAVE EXERCISE</Text>
          </Pressable>
        </View>
      </Animated.View>
    </View>
  );
}

// ─── Workout Screen ───────────────────────────────────────────────────────────
export default function WorkoutScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<string>("workout");
  const [activeSegment, setActiveSegment] = useState<"templates" | "exercises">("templates");
  const [selectedMuscle, setSelectedMuscle] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [exercises, setExercises] = useState<Exercise[]>(EXERCISES);
  const [showCreateSheet, setShowCreateSheet] = useState<boolean>(false);

  const headerOpacity = useRef(new Animated.Value(0)).current;
  const headerY = useRef(new Animated.Value(-20)).current;
  const contentOpacity = useRef(new Animated.Value(0)).current;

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
      Animated.timing(contentOpacity, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }).start();
    }, 150);
  }, [headerOpacity, headerY, contentOpacity]);

  const handleTabPress = (tabId: string): void => {
    if (tabId === "workout") return;
    setActiveTab(tabId);
    if (tabId === "home") router.navigate("/(tabs)/home");
    if (tabId === "history") router.navigate("/(tabs)/history");
    if (tabId === "profile") router.navigate("/(tabs)/profile");
  };

  const handleCreateExercise = ({ name, muscle, category }: NewExerciseData): void => {
    const icons: Record<string, string> = {
      Chest: "💪",
      Back: "🏋️",
      Legs: "🦵",
      Shoulders: "🔝",
      Arms: "💥",
      Core: "🔥",
    };
    const colors: Record<string, string> = {
      Chest: "#FF4D4D",
      Back: "#4D9FFF",
      Legs: "#FF9F4D",
      Shoulders: "#FF4D9F",
      Arms: "#FF9F4D",
      Core: "#4DFFB4",
    };
    const newEx: Exercise = {
      id: `custom_${Date.now()}`,
      name,
      muscle,
      category,
      icon: icons[muscle] || "⚡",
      color: colors[muscle] || Colors.primary,
      custom: true,
    };
    setExercises((prev) => [newEx, ...prev]);
    setShowCreateSheet(false);
  };

  // Filter exercises
  const filteredExercises = exercises.filter((ex) => {
    const matchesMuscle =
      selectedMuscle === "All" || ex.muscle === selectedMuscle;
    const matchesSearch = ex.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    return matchesMuscle && matchesSearch;
  });

  // Group exercises by muscle
  const groupedExercises = filteredExercises.reduce<Record<string, Exercise[]>>((acc, ex) => {
    if (!acc[ex.muscle]) acc[ex.muscle] = [];
    acc[ex.muscle].push(ex);
    return acc;
  }, {});

  const favoriteTemplates = TEMPLATES.filter((t) => t.favorite);
  const otherTemplates = TEMPLATES.filter((t) => !t.favorite);

  // Shared header + segment block rendered inside each ScrollView
  const renderHeaderAndSegment = () => (
    <>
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
          <Text style={styles.pageTitle}>Workout</Text>
          <Text style={styles.pageSubtitle}>Templates & Exercise Library</Text>
        </View>
        <Pressable
          style={styles.addBtn}
          onPress={() => {
            if (activeSegment === "exercises") setShowCreateSheet(true);
            else console.log("Create template");
          }}
        >
          <Text style={styles.addBtnText}>＋</Text>
        </Pressable>
      </Animated.View>

      {/* ── Segment Control ── */}
      <Animated.View style={[styles.segmentWrap, { opacity: headerOpacity }]}>
        <View style={styles.segmentControl}>
          <Pressable
            style={[
              styles.segmentBtn,
              activeSegment === "templates" && styles.segmentBtnActive,
            ]}
            onPress={() => setActiveSegment("templates")}
          >
            <Text
              style={[
                styles.segmentText,
                activeSegment === "templates" && styles.segmentTextActive,
              ]}
            >
              📋 Templates
            </Text>
          </Pressable>
          <Pressable
            style={[
              styles.segmentBtn,
              activeSegment === "exercises" && styles.segmentBtnActive,
            ]}
            onPress={() => setActiveSegment("exercises")}
          >
            <Text
              style={[
                styles.segmentText,
                activeSegment === "exercises" && styles.segmentTextActive,
              ]}
            >
              🏋️ Exercises
            </Text>
          </Pressable>
        </View>
      </Animated.View>
    </>
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />
      <View style={styles.blobTop} />
      <View style={styles.blobBottom} />

      {/* ══ TEMPLATES TAB ══ */}
      {activeSegment === "templates" && (
        <ScrollView
          style={styles.flex}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {renderHeaderAndSegment()}

          {/* Quick start strip */}
          <View style={styles.quickStrip}>
            <Pressable
              style={styles.quickStripBtn}
              onPress={() => console.log("Blank workout")}
            >
              <Text style={styles.quickStripIcon}>＋</Text>
              <Text style={styles.quickStripLabel}>BLANK</Text>
            </Pressable>
            <Pressable
              style={[styles.quickStripBtn, styles.quickStripBtnAlt]}
              onPress={() => console.log("Repeat last")}
            >
              <Text style={[styles.quickStripIcon, styles.quickStripIconAlt]}>
                ↩
              </Text>
              <Text style={[styles.quickStripLabel, styles.quickStripLabelAlt]}>
                REPEAT
              </Text>
            </Pressable>
          </View>

          {/* Favourites */}
          {favoriteTemplates.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionRow}>
                <Text style={styles.sectionTitle}>⭐ FAVOURITES</Text>
                <Text style={styles.sectionHint}>
                  {favoriteTemplates.length}/5
                </Text>
              </View>
              {favoriteTemplates.map((t) => (
                <TemplateCard
                  key={t.id}
                  item={t}
                  onPress={(item) => console.log("Start:", item.name)}
                  onDelete={(item) => console.log("Options for:", item.name)}
                />
              ))}
            </View>
          )}

          {/* Other templates */}
          {otherTemplates.length > 0 && (
            <View style={[styles.section, styles.sectionLast]}>
              <Text style={styles.sectionTitle}>ALL TEMPLATES</Text>
              {otherTemplates.map((t) => (
                <TemplateCard
                  key={t.id}
                  item={t}
                  onPress={(item) => console.log("Start:", item.name)}
                  onDelete={(item) => console.log("Options for:", item.name)}
                />
              ))}
            </View>
          )}
        </ScrollView>
      )}

      {/* ══ EXERCISES TAB ══ */}
      {activeSegment === "exercises" && (
        <ScrollView
          style={styles.flex}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {renderHeaderAndSegment()}

          {/* Search bar */}
          <View style={styles.searchWrap}>
            <View style={styles.searchBox}>
              <Text style={styles.searchIcon}>🔍</Text>
              <TextInput
                style={styles.searchInput}
                placeholder="Search exercises..."
                placeholderTextColor={Colors.textTertiary}
                value={searchQuery}
                onChangeText={setSearchQuery}
                selectionColor={Colors.primary}
              />
              {searchQuery.length > 0 && (
                <Pressable onPress={() => setSearchQuery("")}>
                  <Text style={styles.searchClear}>✕</Text>
                </Pressable>
              )}
            </View>
          </View>

          {/* Muscle filter pills */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.filterScroll}
            contentContainerStyle={styles.filterContent}
          >
            {MUSCLE_GROUPS.map((m) => (
              <Pressable
                key={m}
                style={[
                  styles.filterPill,
                  selectedMuscle === m && styles.filterPillActive,
                ]}
                onPress={() => setSelectedMuscle(m)}
              >
                <Text
                  style={[
                    styles.filterPillText,
                    selectedMuscle === m && styles.filterPillTextActive,
                  ]}
                >
                  {m}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          {/* Exercise list */}
          <View style={styles.exerciseContent}>
            {filteredExercises.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyIcon}>🔍</Text>
                <Text style={styles.emptyTitle}>No exercises found</Text>
                <Text style={styles.emptySubtitle}>
                  Try a different search or filter
                </Text>
                <Pressable
                  style={styles.emptyCreateBtn}
                  onPress={() => setShowCreateSheet(true)}
                >
                  <Text style={styles.emptyCreateBtnText}>
                    ＋ CREATE CUSTOM
                  </Text>
                </Pressable>
              </View>
            ) : selectedMuscle === "All" ? (
              Object.entries(groupedExercises).map(([muscle, exs]) => (
                <View key={muscle} style={styles.exerciseGroup}>
                  <Text style={styles.exerciseGroupLabel}>
                    {muscle.toUpperCase()}
                  </Text>
                  <View style={styles.exerciseList}>
                    {exs.map((ex, idx) => (
                      <React.Fragment key={ex.id}>
                        <ExerciseRow
                          item={ex}
                          onPress={(e) => console.log("Exercise:", e.name)}
                        />
                        {idx < exs.length - 1 && (
                          <View style={styles.exerciseDivider} />
                        )}
                      </React.Fragment>
                    ))}
                  </View>
                </View>
              ))
            ) : (
              <View style={styles.exerciseGroup}>
                <Text style={styles.exerciseGroupLabel}>
                  {selectedMuscle.toUpperCase()} · {filteredExercises.length}{" "}
                  EXERCISES
                </Text>
                <View style={styles.exerciseList}>
                  {filteredExercises.map((ex, idx) => (
                    <React.Fragment key={ex.id}>
                      <ExerciseRow
                        item={ex}
                        onPress={(e) => console.log("Exercise:", e.name)}
                      />
                      {idx < filteredExercises.length - 1 && (
                        <View style={styles.exerciseDivider} />
                      )}
                    </React.Fragment>
                  ))}
                </View>
              </View>
            )}

            {/* Create custom CTA */}
            {filteredExercises.length > 0 && (
              <Pressable
                style={styles.createExerciseCta}
                onPress={() => setShowCreateSheet(true)}
              >
                <Text style={styles.createExerciseCtaIcon}>＋</Text>
                <Text style={styles.createExerciseCtaText}>
                  CREATE CUSTOM EXERCISE
                </Text>
              </Pressable>
            )}
          </View>
        </ScrollView>
      )}

      <TabBar activeTab={activeTab} onTabPress={handleTabPress} />

      {/* ── Create Exercise Sheet ── */}
      <CreateExerciseSheet
        visible={showCreateSheet}
        onClose={() => setShowCreateSheet(false)}
        onSave={handleCreateExercise}
        existingNames={exercises.map((e) => e.name)}
      />
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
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

  // Header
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
  pageTitle: {
    fontSize: 36,
    fontWeight: "900",
    color: Colors.textPrimary,
    letterSpacing: 0.3,
    marginBottom: 2,
  },
  pageSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: "400",
  },
  addBtn: {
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
  addBtnText: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "300",
    lineHeight: 26,
  },

  // Segment
  segmentWrap: { paddingHorizontal: 24, marginBottom: 4 },
  segmentControl: {
    flexDirection: "row",
    backgroundColor: Colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 4,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 11,
  },
  segmentBtnActive: { backgroundColor: Colors.primary },
  segmentText: { color: Colors.textTertiary, fontSize: 13, fontWeight: "700" },
  segmentTextActive: { color: Colors.textPrimary, fontWeight: "800" },

  // Scroll
  scrollContent: { paddingHorizontal: 24, paddingBottom: 24 },
  exerciseContent: { marginTop: 12 },

  // Quick strip
  quickStrip: { flexDirection: "row", gap: 12, marginBottom: 28 },
  quickStripBtn: {
    flex: 1,
    backgroundColor: Colors.primary,
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    shadowColor: Colors.primary,
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  quickStripBtnAlt: {
    backgroundColor: Colors.surface,
    shadowOpacity: 0,
    elevation: 0,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  quickStripIcon: { fontSize: 20, color: "#fff", fontWeight: "300" },
  quickStripIconAlt: { color: Colors.textPrimary },
  quickStripLabel: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 2,
  },
  quickStripLabelAlt: { color: Colors.textSecondary },

  // Sections
  section: { marginBottom: 28 },
  sectionLast: { marginBottom: 8 },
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
  sectionHint: {
    color: Colors.textTertiary,
    fontSize: 11,
    fontWeight: "600",
    marginBottom: 14,
  },

  // Template card
  templateCard: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
    marginBottom: 12,
  },
  templateAccentBar: { height: 3, width: "100%" },
  templateCardInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
    gap: 12,
  },
  templateCardLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  templateIconWrap: {
    width: 50,
    height: 50,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
  },
  templateEmoji: { fontSize: 24 },
  templateInfo: { flex: 1 },
  templateNameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 3,
  },
  templateName: { color: Colors.textPrimary, fontSize: 15, fontWeight: "800" },
  favoriteIcon: { fontSize: 12 },
  templateMeta: {
    color: Colors.textTertiary,
    fontSize: 11,
    fontWeight: "500",
    marginBottom: 4,
  },
  templateExerciseList: {
    color: Colors.textSecondary,
    fontSize: 11,
    fontWeight: "400",
  },
  templateActions: { alignItems: "flex-end", gap: 8 },
  templateStartBtn: {
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  templateStartText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1.5,
  },
  templateMoreBtn: { padding: 4 },
  templateMoreText: {
    color: Colors.textTertiary,
    fontSize: 16,
    letterSpacing: 1,
  },

  // Search
  searchWrap: { marginBottom: 8 },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === "ios" ? 13 : 6,
    gap: 10,
  },
  searchIcon: { fontSize: 15 },
  searchInput: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: 15,
    fontWeight: "500",
  },
  searchClear: { color: Colors.textTertiary, fontSize: 14, paddingLeft: 4 },

  // Filter pills
  filterScroll: { maxHeight: 48, marginHorizontal: -24 },
  filterContent: {
    paddingHorizontal: 24,
    gap: 8,
    alignItems: "center",
    paddingVertical: 6,
  },
  filterPill: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  filterPillActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterPillText: {
    color: Colors.textTertiary,
    fontSize: 12,
    fontWeight: "700",
  },
  filterPillTextActive: { color: Colors.textPrimary },

  // Exercise rows
  exerciseGroup: { marginBottom: 24 },
  exerciseGroupLabel: {
    color: Colors.textTertiary,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
    marginBottom: 10,
  },
  exerciseList: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
  },
  exerciseRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 13,
    gap: 12,
  },
  exerciseDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: 16,
  },
  exerciseIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
  },
  exerciseEmoji: { fontSize: 20 },
  exerciseInfo: { flex: 1 },
  exerciseNameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 2,
  },
  exerciseName: { color: Colors.textPrimary, fontSize: 14, fontWeight: "700" },
  customBadge: {
    backgroundColor: Colors.primary + "25",
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  customBadgeText: {
    color: Colors.primary,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
  },
  exerciseMuscle: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: "500",
  },
  categoryBadge: { borderRadius: 8, paddingHorizontal: 9, paddingVertical: 4 },
  categoryCompound: { backgroundColor: Colors.primary + "20" },
  categoryAccessory: { backgroundColor: Colors.elevatedSurface },
  categoryText: { fontSize: 10, fontWeight: "700", letterSpacing: 0.5 },
  categoryTextCompound: { color: Colors.primary },
  categoryTextAccessory: { color: Colors.textTertiary },

  // Empty state
  emptyState: { alignItems: "center", paddingVertical: 60 },
  emptyIcon: { fontSize: 40, marginBottom: 12 },
  emptyTitle: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 6,
  },
  emptySubtitle: {
    color: Colors.textSecondary,
    fontSize: 13,
    marginBottom: 24,
  },
  emptyCreateBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 14,
    paddingHorizontal: 24,
    paddingVertical: 14,
  },
  emptyCreateBtnText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "900",
    letterSpacing: 1.5,
  },

  // Create CTA
  createExerciseCta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 16,
    borderStyle: "dashed",
    paddingVertical: 16,
    marginTop: 8,
  },
  createExerciseCtaIcon: { fontSize: 16, color: Colors.primary },
  createExerciseCtaText: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1.5,
  },

  // Create Sheet
  sheetOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "flex-end",
    zIndex: 100,
  },
  sheetBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  sheet: {
    backgroundColor: Colors.elevatedSurface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingBottom: Platform.OS === "ios" ? 40 : 28,
    paddingTop: 16,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
    alignSelf: "center",
    marginBottom: 20,
  },
  sheetTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: Colors.textPrimary,
    marginBottom: 24,
  },
  sheetLabel: {
    color: Colors.textTertiary,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 2,
    marginBottom: 8,
    marginTop: 16,
  },
  sheetInput: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === "ios" ? 14 : 8,
  },
  sheetInputError: { borderColor: "#FF5A5A", backgroundColor: "#FF5A5A10" },
  sheetInputText: {
    color: Colors.textPrimary,
    fontSize: 15,
    fontWeight: "500",
  },
  sheetError: {
    color: "#FF5A5A",
    fontSize: 12,
    fontWeight: "500",
    marginTop: 6,
  },
  charCount: {
    color: Colors.textTertiary,
    fontSize: 11,
    marginTop: 4,
    alignSelf: "flex-end",
  },
  pillRow: { marginBottom: 4 },
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
    marginRight: 8,
  },
  pillActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  pillText: { color: Colors.textTertiary, fontSize: 13, fontWeight: "700" },
  pillTextActive: { color: Colors.textPrimary },
  categoryToggleRow: { flexDirection: "row", gap: 12, marginBottom: 4 },
  categoryToggle: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: "center",
  },
  categoryToggleActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  categoryToggleText: {
    color: Colors.textTertiary,
    fontSize: 13,
    fontWeight: "700",
  },
  categoryToggleTextActive: { color: Colors.textPrimary, fontWeight: "800" },
  sheetBtnRow: { flexDirection: "row", gap: 12, marginTop: 28 },
  sheetCancelBtn: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: "center",
  },
  sheetCancelText: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontWeight: "700",
  },
  sheetSaveBtn: {
    flex: 2,
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    alignItems: "center",
    shadowColor: Colors.primary,
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  sheetSaveText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "900",
    letterSpacing: 1.5,
  },

  // Tab Bar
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