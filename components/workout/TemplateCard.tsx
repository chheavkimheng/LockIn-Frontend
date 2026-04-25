import { Ionicons } from "@expo/vector-icons";
import React, { memo, useEffect, useRef, useState } from "react";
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
import { Exercise, WorkoutTemplate } from "../../types/workout";

interface Props {
  template: WorkoutTemplate;
  exercises: Exercise[];
  onPress: () => void;
  onFavorite: () => void;
  onEdit?: () => void; // only passed for custom templates
  onDelete?: () => void; // only passed for custom templates
}

// ─── Dropdown menu ────────────────────────────────────────────────────────────
interface MenuProps {
  visible: boolean;
  anchorRef: React.RefObject<View | null>;
  isFavorite: boolean;
  hasEdit: boolean;
  hasDelete: boolean;
  onFavorite: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onClose: () => void;
}

// ─── Animated menu item ───────────────────────────────────────────────────────
function MenuItem({
  delay,
  onPress,
  children,
}: {
  delay: number;
  onPress: () => void;
  children: React.ReactNode;
}) {
  const translateY = useRef(new Animated.Value(6)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const itemScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 180,
        delay,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 200,
        delay,
        easing: Easing.out(Easing.back(1.5)),
        useNativeDriver: true,
      }),
    ]).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Animated.View
      style={{ opacity, transform: [{ translateY }, { scale: itemScale }] }}
    >
      <Pressable
        style={({ pressed }) => [
          styles.menuItem,
          pressed && styles.menuItemPressed,
        ]}
        onPressIn={() =>
          Animated.spring(itemScale, {
            toValue: 0.95,
            useNativeDriver: true,
          }).start()
        }
        onPressOut={() =>
          Animated.spring(itemScale, {
            toValue: 1,
            friction: 4,
            useNativeDriver: true,
          }).start()
        }
        onPress={onPress}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}

function TemplateMenu({
  visible,
  anchorRef,
  isFavorite,
  hasEdit,
  hasDelete,
  onFavorite,
  onEdit,
  onDelete,
  onClose,
}: MenuProps) {
  const [mounted, setMounted] = useState(false);
  const [menuPos, setMenuPos] = useState({ x: 0, y: 0 });

  const scaleAnim = useRef(new Animated.Value(0.82)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;

  const measure = () => {
    anchorRef.current?.measureInWindow((x, y, width, height) => {
      setMenuPos({ x: x + width - 168, y: y + height + 6 });
    });
  };

  const animateIn = () => {
    scaleAnim.setValue(0.82);
    opacityAnim.setValue(0);
    backdropOpacity.setValue(0);
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 7,
        tension: 120,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 160,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(backdropOpacity, {
        toValue: 1,
        duration: 160,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const animateOut = (cb?: () => void) => {
    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: 0.88,
        duration: 130,
        easing: Easing.in(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 130,
        useNativeDriver: true,
      }),
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: 130,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setMounted(false);
      cb?.();
      onClose();
    });
  };

  useEffect(() => {
    if (visible) {
      measure();
      setMounted(true);
      requestAnimationFrame(animateIn);
    } else if (mounted) {
      animateOut();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  if (!mounted) return null;

  return (
    <Modal transparent animationType="none" visible={mounted}>
      {/* Soft dimmed backdrop */}
      <Animated.View
        style={[styles.backdrop, { opacity: backdropOpacity }]}
        pointerEvents="none"
      />
      <Pressable style={StyleSheet.absoluteFill} onPress={() => animateOut()} />

      {/* Animated menu card */}
      <Animated.View
        style={[
          styles.menu,
          {
            top: menuPos.y,
            left: menuPos.x,
            opacity: opacityAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        {/* Favourite */}
        <MenuItem delay={0} onPress={() => animateOut(onFavorite)}>
          <View style={[styles.menuIcon, isFavorite && styles.menuIconActive]}>
            <Ionicons
              name={isFavorite ? "heart" : "heart-outline"}
              size={14}
              color={isFavorite ? "#FF4D6D" : Colors.textSecondary}
            />
          </View>
          <Text style={[styles.menuLabel, isFavorite && { color: "#FF4D6D" }]}>
            {isFavorite ? "Unfavourite" : "Favourite"}
          </Text>
        </MenuItem>

        {/* Edit — custom only */}
        {hasEdit && (
          <>
            <View style={styles.menuDivider} />
            <MenuItem delay={40} onPress={() => animateOut(onEdit)}>
              <View style={styles.menuIcon}>
                <Ionicons
                  name="pencil-outline"
                  size={14}
                  color={Colors.textSecondary}
                />
              </View>
              <Text style={styles.menuLabel}>Edit</Text>
            </MenuItem>
          </>
        )}

        {/* Delete — custom only */}
        {hasDelete && (
          <>
            <View style={styles.menuDivider} />
            <MenuItem
              delay={hasEdit ? 80 : 40}
              onPress={() => animateOut(onDelete)}
            >
              <View style={[styles.menuIcon, styles.menuIconDanger]}>
                <Ionicons name="trash-outline" size={14} color="#FF6B6B" />
              </View>
              <Text style={[styles.menuLabel, styles.menuLabelDanger]}>
                Delete
              </Text>
            </MenuItem>
          </>
        )}
      </Animated.View>
    </Modal>
  );
}

// ─── Card ─────────────────────────────────────────────────────────────────────
const TemplateCard = memo(function TemplateCard({
  template,
  exercises,
  onPress,
  onFavorite,
  onEdit,
  onDelete,
}: Props) {
  const scale = useRef(new Animated.Value(1)).current;
  const dotsScale = useRef(new Animated.Value(1)).current;
  const dotsOpacity = useRef(new Animated.Value(1)).current;
  const [menuOpen, setMenuOpen] = useState(false);
  const dotsRef = useRef<View>(null);

  const templateExercises = template.exerciseIds
    .map((id) => exercises.find((e) => e.id === id))
    .filter((e): e is Exercise => !!e);

  const muscleSet = [...new Set(templateExercises.map((e) => e.muscle))].slice(
    0,
    2,
  );

  const pressIn = () =>
    Animated.spring(scale, { toValue: 0.96, useNativeDriver: true }).start();

  const pressOut = () =>
    Animated.spring(scale, {
      toValue: 1,
      friction: 5,
      useNativeDriver: true,
    }).start();

  const handleDotsPress = (e: any) => {
    e.stopPropagation?.();
    Animated.sequence([
      Animated.parallel([
        Animated.spring(dotsScale, {
          toValue: 0.78,
          friction: 6,
          useNativeDriver: true,
        }),
        Animated.timing(dotsOpacity, {
          toValue: 0.55,
          duration: 80,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.spring(dotsScale, {
          toValue: 1,
          friction: 5,
          useNativeDriver: true,
        }),
        Animated.timing(dotsOpacity, {
          toValue: 1,
          duration: 120,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
    setMenuOpen(true);
  };

  return (
    <>
      <Animated.View
        style={[
          styles.card,
          { transform: [{ scale }], borderColor: template.color + "50" },
        ]}
      >
        <View style={[styles.accentBar, { backgroundColor: template.color }]} />

        <Pressable
          style={styles.inner}
          onPressIn={pressIn}
          onPressOut={pressOut}
          onPress={onPress}
        >
          {/* Top row: icon + 3-dot button */}
          <View style={styles.topRow}>
            <View
              style={[
                styles.iconWrap,
                { backgroundColor: template.color + "22" },
              ]}
            >
              <Text style={[styles.iconInitial, { color: template.color }]}>
                {template.name.charAt(0).toUpperCase()}
              </Text>
            </View>

            {/* 3-dot menu trigger */}
            <View ref={dotsRef} collapsable={false}>
              <Animated.View
                style={{
                  transform: [{ scale: dotsScale }],
                  opacity: dotsOpacity,
                }}
              >
                <Pressable
                  style={[styles.dotsBtn, menuOpen && styles.dotsBtnActive]}
                  hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
                  onPress={handleDotsPress}
                >
                  <Ionicons
                    name="ellipsis-vertical"
                    size={16}
                    color={menuOpen ? Colors.text : Colors.textSecondary}
                  />
                </Pressable>
              </Animated.View>
            </View>
          </View>

          {/* Name + custom badge */}
          <View style={styles.nameRow}>
            <Text style={styles.name} numberOfLines={2}>
              {template.name}
            </Text>
            {template.custom && (
              <View style={styles.customBadge}>
                <Text
                  style={[styles.customBadgeText, { color: template.color }]}
                >
                  CUSTOM
                </Text>
              </View>
            )}
          </View>

          {/* Meta */}
          <View style={styles.metaRow}>
            <Ionicons
              name="barbell-outline"
              size={10}
              color={Colors.textTertiary}
            />
            <Text style={styles.metaText}>
              {template.exerciseIds.length} ex
            </Text>
            <Text style={styles.metaDot}>·</Text>
            <Ionicons
              name="time-outline"
              size={10}
              color={Colors.textTertiary}
            />
            <Text style={styles.metaText}>{template.estimatedDuration}</Text>
          </View>

          {/* Muscle tags */}
          <View style={styles.tagsRow}>
            {muscleSet.map((m) => {
              const ex = templateExercises.find((e) => e.muscle === m);
              const color = ex?.color ?? Colors.primary;
              return (
                <View
                  key={m}
                  style={[styles.tag, { backgroundColor: color + "22" }]}
                >
                  <Text style={[styles.tagText, { color }]}>{m}</Text>
                </View>
              );
            })}
          </View>

          {/* Start hint */}
          <View
            style={[styles.startHint, { borderColor: template.color + "55" }]}
          >
            <Ionicons name="play" size={9} color={template.color} />
            <Text style={[styles.startHintText, { color: template.color }]}>
              TAP TO START
            </Text>
          </View>
        </Pressable>
      </Animated.View>

      {/* Dropdown menu rendered in a Modal to escape card clipping */}
      <TemplateMenu
        visible={menuOpen}
        anchorRef={dotsRef}
        isFavorite={!!template.favorite}
        hasEdit={!!onEdit}
        hasDelete={!!onDelete}
        onFavorite={onFavorite}
        onEdit={onEdit ?? (() => {})}
        onDelete={onDelete ?? (() => {})}
        onClose={() => setMenuOpen(false)}
      />
    </>
  );
});

export default TemplateCard;

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
  },
  accentBar: { height: 3 },
  inner: { padding: 12, gap: 7 },
  topRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  iconWrap: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  iconInitial: { fontSize: 22, fontWeight: "900" },

  // ── 3-dot button ──
  dotsBtn: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  dotsBtnActive: {
    backgroundColor: Colors.surface,
    borderColor: Colors.primary + "50",
  },

  // ── Dropdown backdrop ──
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.18)",
  },

  // ── Dropdown menu ──
  menu: {
    position: "absolute",
    width: 160,
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: "#000",
    shadowOpacity: 0.35,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 14,
    overflow: "hidden",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  menuItemPressed: {
    backgroundColor: Colors.surface,
  },
  menuIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  menuIconActive: {
    backgroundColor: "#FF4D6D18",
    borderColor: "#FF4D6D40",
  },
  menuIconDanger: {
    backgroundColor: "#FF6B6B18",
    borderColor: "transparent",
  },
  menuLabel: {
    color: Colors.text,
    fontSize: 13,
    fontWeight: "600",
  },
  menuLabelDanger: { color: "#FF6B6B" },
  menuDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: 12,
  },

  nameRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 4,
    marginTop: 4,
  },
  name: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: "800",
    flexShrink: 1,
    lineHeight: 18,
  },
  customBadge: {
    borderRadius: 4,
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  customBadgeText: { fontSize: 8, fontWeight: "900", letterSpacing: 0.8 },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    flexWrap: "wrap",
  },
  metaText: { color: Colors.textTertiary, fontSize: 10, fontWeight: "500" },
  metaDot: { color: Colors.textTertiary, fontSize: 10 },
  tagsRow: { flexDirection: "row", gap: 4, flexWrap: "wrap" },
  tag: { borderRadius: 5, paddingHorizontal: 6, paddingVertical: 2 },
  tagText: { fontSize: 9, fontWeight: "700" },
  startHint: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 3,
    alignSelf: "flex-start",
    marginTop: 2,
  },
  startHintText: { fontSize: 9, fontWeight: "900", letterSpacing: 0.8 },
});
