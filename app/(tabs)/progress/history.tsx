/* eslint-disable react-hooks/exhaustive-deps */
/**
 * history.tsx — History Tab
 *
 * ─── API wiring (when backend is ready) ──────────────────────────────────────
 * Replace the "SAMPLE ONLY" section with:
 *
 *   const params: HistoryFilters = {
 *     page: currentPage,
 *     exerciseId:  selectedExercise?.id,
 *     templateId:  selectedTemplate?.id,
 *     startDate:   startDate ?? undefined,
 *     endDate:     endDate   ?? undefined,
 *   };
 *   getWorkoutHistory(params).then(page => {
 *     setSessions(page.data);
 *     setTotalPages(page.totalPages);
 *   });
 *
 * All filter state already matches the API param names exactly.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { Ionicons } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import SessionDetailSheet from "../../../components/progress/SessionDetailSheet";
import {
  emptyStateSt,
  layout,
  sessionRowSt,
} from "../../../constants/sharedStyles";
import { Colors } from "../../../constants/theme";
import {
  SAMPLE_DETAIL,
  SAMPLE_SESSIONS,
  accentFor,
  fmtRelativeDate,
  fmtVolume,
  iconFor,
} from "../../../services/sampleData";
import { useWorkoutStore } from "../../../store/workoutStore";
import type { WorkoutDetail, WorkoutSession } from "../../../types/progress";
import type { Exercise, WorkoutTemplate } from "../../../types/workout";

// ─── Constants ────────────────────────────────────────────────────────────────

const PAGE_SIZE = 10;

// ─── Types ────────────────────────────────────────────────────────────────────

interface ActiveFilters {
  exerciseId?: string; // FIX: was `number` — store Exercise IDs are strings
  templateId?: string;
  startDate?: string; // "YYYY-MM-DD"
  endDate?: string; // "YYYY-MM-DD"
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmtDisplayDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// ─── Empty state ──────────────────────────────────────────────────────────────

function EmptyState({
  icon,
  title,
  sub,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  sub: string;
}) {
  return (
    <View style={emptyStateSt.box}>
      <View style={emptyStateSt.iconWrap}>
        <Ionicons name={icon} size={26} color={Colors.textTertiary} />
      </View>
      <Text style={emptyStateSt.title}>{title}</Text>
      <Text style={emptyStateSt.sub}>{sub}</Text>
    </View>
  );
}

// ─── Session row ──────────────────────────────────────────────────────────────

function SessionRow({
  session,
  isLast,
  onPress,
}: {
  session: WorkoutSession;
  isLast: boolean;
  onPress: () => void;
}) {
  const color = accentFor(session.name);
  const icon = iconFor(session.name);
  return (
    <>
      <Pressable style={sessionRowSt.row} onPress={onPress}>
        <View style={[sessionRowSt.accentBar, { backgroundColor: color }]} />
        <View style={[sessionRowSt.iconBox, { backgroundColor: color + "20" }]}>
          <Ionicons name={icon} size={18} color={color} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={sessionRowSt.name} numberOfLines={1}>
            {session.name}
          </Text>
          <Text style={sessionRowSt.meta}>
            {fmtRelativeDate(session.date)} · {session.durationMinutes} min ·{" "}
            {session.totalSets} sets
          </Text>
          <Text style={sessionRowSt.exercises} numberOfLines={1}>
            {session.exercises.join("  ·  ")}
          </Text>
        </View>
        <View style={{ alignItems: "flex-end", gap: 3 }}>
          <Text style={[sessionRowSt.vol, { color }]}>
            {fmtVolume(session.totalVolumeKg)} kg
          </Text>
          <Ionicons
            name="chevron-forward"
            size={14}
            color={Colors.textTertiary}
          />
        </View>
      </Pressable>
      {!isLast && <View style={sessionRowSt.divider} />}
    </>
  );
}

// ─── Filter picker modal ──────────────────────────────────────────────────────

function FilterModal({
  visible,
  onClose,
  filters,
  onApply,
  exercises,
  templates,
}: {
  visible: boolean;
  onClose: () => void;
  filters: ActiveFilters;
  onApply: (f: ActiveFilters) => void;
  exercises: Exercise[];
  templates: WorkoutTemplate[];
}) {
  const [draft, setDraft] = useState<ActiveFilters>(filters);
  const [exSearch, setExSearch] = useState("");
  const [tmSearch, setTmSearch] = useState("");
  const [section, setSection] = useState<
    "exercise" | "template" | "date" | null
  >(null);

  // Reset draft whenever modal opens fresh
  React.useEffect(() => {
    if (visible) {
      setDraft(filters);
      setSection(null);
      setExSearch("");
      setTmSearch("");
    }
  }, [visible]);

  const filteredExercises = useMemo(
    () =>
      exercises.filter((e) =>
        e.name.toLowerCase().includes(exSearch.toLowerCase()),
      ),
    [exercises, exSearch],
  );

  const filteredTemplates = useMemo(
    () =>
      templates.filter((t) =>
        t.name.toLowerCase().includes(tmSearch.toLowerCase()),
      ),
    [templates, tmSearch],
  );

  const activeCount = [
    draft.exerciseId,
    draft.templateId,
    draft.startDate || draft.endDate,
  ].filter(Boolean).length;

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onClose}
    >
      <View style={modal.overlay}>
        <View style={modal.sheet}>
          <View style={modal.handle} />

          {/* Header */}
          <View style={modal.header}>
            <Text style={modal.title}>Filters</Text>
            <View style={modal.headerRight}>
              {activeCount > 0 && (
                <Pressable onPress={() => setDraft({})}>
                  <Text style={modal.clearAll}>Clear all</Text>
                </Pressable>
              )}
              <Pressable style={modal.closeBtn} onPress={onClose}>
                <Ionicons name="close" size={18} color={Colors.textSecondary} />
              </Pressable>
            </View>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* ── Exercise filter ── */}
            <Pressable
              style={modal.filterRow}
              onPress={() =>
                setSection(section === "exercise" ? null : "exercise")
              }
            >
              <View style={modal.filterIconWrap}>
                <Ionicons
                  name="barbell-outline"
                  size={16}
                  color={Colors.primary}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={modal.filterLabel}>Exercise</Text>
                {/* FIX: draft.exerciseId is now a string — direct comparison, no String() cast */}
                {draft.exerciseId != null ? (
                  <Text style={modal.filterValue} numberOfLines={1}>
                    {exercises.find((e) => e.id === draft.exerciseId)?.name ??
                      "Selected"}
                  </Text>
                ) : (
                  <Text style={modal.filterPlaceholder}>All exercises</Text>
                )}
              </View>
              <View style={modal.filterRight}>
                {/* FIX: use != null guard so a falsy-but-set id never renders as bare text */}
                {draft.exerciseId != null && (
                  <Pressable
                    onPress={() =>
                      setDraft((d) => ({ ...d, exerciseId: undefined }))
                    }
                  >
                    <Ionicons
                      name="close-circle"
                      size={16}
                      color={Colors.textTertiary}
                    />
                  </Pressable>
                )}
                <Ionicons
                  name={section === "exercise" ? "chevron-up" : "chevron-down"}
                  size={16}
                  color={Colors.textTertiary}
                />
              </View>
            </Pressable>

            {section === "exercise" && (
              <View style={modal.pickerBox}>
                <View style={modal.pickerSearch}>
                  <Ionicons
                    name="search-outline"
                    size={14}
                    color={Colors.textTertiary}
                  />
                  <TextInput
                    style={modal.pickerSearchInput}
                    placeholder="Search exercises..."
                    placeholderTextColor={Colors.textTertiary}
                    value={exSearch}
                    onChangeText={setExSearch}
                  />
                </View>
                <ScrollView style={{ maxHeight: 200 }} nestedScrollEnabled>
                  {filteredExercises.map((ex) => (
                    <Pressable
                      key={ex.id}
                      style={[
                        modal.pickerItem,
                        // FIX: direct string comparison — no String() cast needed
                        draft.exerciseId === ex.id && modal.pickerItemActive,
                      ]}
                      onPress={() => {
                        // FIX: store id as-is (string) — was Number(ex.id) which
                        // produced NaN for non-numeric ids like "ch1", "bk2", etc.
                        // NaN in a `{NaN && <View/>}` expression renders the literal
                        // value NaN as a text node in a View → crash.
                        setDraft((d) => ({ ...d, exerciseId: ex.id }));
                        setSection(null);
                      }}
                    >
                      <View
                        style={[modal.pickerDot, { backgroundColor: ex.color }]}
                      />
                      <Text
                        style={[
                          modal.pickerItemText,
                          // FIX: direct string comparison
                          draft.exerciseId === ex.id && {
                            color: Colors.primary,
                          },
                        ]}
                      >
                        {ex.name}
                      </Text>
                      <Text style={modal.pickerItemSub}>{ex.category}</Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>
            )}

            {/* ── Template filter ── */}
            <Pressable
              style={modal.filterRow}
              onPress={() =>
                setSection(section === "template" ? null : "template")
              }
            >
              <View style={modal.filterIconWrap}>
                <Ionicons
                  name="copy-outline"
                  size={16}
                  color={Colors.primary}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={modal.filterLabel}>Template</Text>
                {draft.templateId ? (
                  <Text style={modal.filterValue} numberOfLines={1}>
                    {templates.find((t) => t.id === draft.templateId)?.name ??
                      "Selected"}
                  </Text>
                ) : (
                  <Text style={modal.filterPlaceholder}>All templates</Text>
                )}
              </View>
              <View style={modal.filterRight}>
                {draft.templateId && (
                  <Pressable
                    onPress={() =>
                      setDraft((d) => ({ ...d, templateId: undefined }))
                    }
                  >
                    <Ionicons
                      name="close-circle"
                      size={16}
                      color={Colors.textTertiary}
                    />
                  </Pressable>
                )}
                <Ionicons
                  name={section === "template" ? "chevron-up" : "chevron-down"}
                  size={16}
                  color={Colors.textTertiary}
                />
              </View>
            </Pressable>

            {section === "template" && (
              <View style={modal.pickerBox}>
                <View style={modal.pickerSearch}>
                  <Ionicons
                    name="search-outline"
                    size={14}
                    color={Colors.textTertiary}
                  />
                  <TextInput
                    style={modal.pickerSearchInput}
                    placeholder="Search templates..."
                    placeholderTextColor={Colors.textTertiary}
                    value={tmSearch}
                    onChangeText={setTmSearch}
                  />
                </View>
                <ScrollView style={{ maxHeight: 180 }} nestedScrollEnabled>
                  {filteredTemplates.map((t) => (
                    <Pressable
                      key={t.id}
                      style={[
                        modal.pickerItem,
                        draft.templateId === t.id && modal.pickerItemActive,
                      ]}
                      onPress={() => {
                        setDraft((d) => ({ ...d, templateId: t.id }));
                        setSection(null);
                      }}
                    >
                      <View
                        style={[modal.pickerDot, { backgroundColor: t.color }]}
                      />
                      <Text
                        style={[
                          modal.pickerItemText,
                          draft.templateId === t.id && {
                            color: Colors.primary,
                          },
                        ]}
                      >
                        {t.name}
                      </Text>
                      <Text style={modal.pickerItemSub}>
                        {t.estimatedDuration}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>
            )}

            {/* ── Date range filter ── */}
            <Pressable
              style={modal.filterRow}
              onPress={() => setSection(section === "date" ? null : "date")}
            >
              <View style={modal.filterIconWrap}>
                <Ionicons
                  name="calendar-outline"
                  size={16}
                  color={Colors.primary}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={modal.filterLabel}>Date Range</Text>
                {draft.startDate || draft.endDate ? (
                  <Text style={modal.filterValue}>
                    {draft.startDate ? fmtDisplayDate(draft.startDate) : "Any"}{" "}
                    → {draft.endDate ? fmtDisplayDate(draft.endDate) : "Any"}
                  </Text>
                ) : (
                  <Text style={modal.filterPlaceholder}>All dates</Text>
                )}
              </View>
              <View style={modal.filterRight}>
                {(draft.startDate || draft.endDate) && (
                  <Pressable
                    onPress={() =>
                      setDraft((d) => ({
                        ...d,
                        startDate: undefined,
                        endDate: undefined,
                      }))
                    }
                  >
                    <Ionicons
                      name="close-circle"
                      size={16}
                      color={Colors.textTertiary}
                    />
                  </Pressable>
                )}
                <Ionicons
                  name={section === "date" ? "chevron-up" : "chevron-down"}
                  size={16}
                  color={Colors.textTertiary}
                />
              </View>
            </Pressable>

            {section === "date" && (
              <View style={modal.pickerBox}>
                <Text style={modal.dateHint}>Quick ranges</Text>
                <View style={modal.dateChipRow}>
                  {[
                    { label: "Last 7 days", days: 7 },
                    { label: "Last 30 days", days: 30 },
                    { label: "Last 90 days", days: 90 },
                    { label: "This year", days: 365 },
                  ].map(({ label, days }) => {
                    const end = new Date();
                    const start = new Date();
                    start.setDate(start.getDate() - days);
                    const startStr = start.toISOString().slice(0, 10);
                    const endStr = end.toISOString().slice(0, 10);
                    const isActive =
                      draft.startDate === startStr && draft.endDate === endStr;
                    return (
                      <Pressable
                        key={label}
                        style={[
                          modal.dateChip,
                          isActive && modal.dateChipActive,
                        ]}
                        onPress={() =>
                          setDraft((d) => ({
                            ...d,
                            startDate: startStr,
                            endDate: endStr,
                          }))
                        }
                      >
                        <Text
                          style={[
                            modal.dateChipText,
                            isActive && modal.dateChipTextActive,
                          ]}
                        >
                          {label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            )}
          </ScrollView>

          {/* Apply button */}
          <Pressable
            style={modal.applyBtn}
            onPress={() => {
              onApply(draft);
              onClose();
            }}
          >
            <Text style={modal.applyBtnText}>
              Apply
              {activeCount > 0
                ? ` (${activeCount} filter${activeCount > 1 ? "s" : ""})`
                : ""}
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

// ─── Pagination controls ──────────────────────────────────────────────────────

function PaginationBar({
  page,
  totalPages,
  onPrev,
  onNext,
}: {
  page: number;
  totalPages: number;
  onPrev: () => void;
  onNext: () => void;
}) {
  if (totalPages <= 1) return null;
  return (
    <View style={pg.wrapper}>
      <View style={pg.bar}>
        <Pressable
          style={[pg.btn, page === 1 && pg.btnDisabled]}
          onPress={onPrev}
          disabled={page === 1}
        >
          <Ionicons
            name="chevron-back"
            size={14}
            color={page === 1 ? Colors.textTertiary : Colors.text}
          />
        </Pressable>

        <View style={pg.dotsRow}>
          {Array.from({ length: totalPages }).map((_, i) => (
            <View key={i} style={[pg.dot, i + 1 === page && pg.dotActive]} />
          ))}
        </View>

        <Pressable
          style={[pg.btn, page === totalPages && pg.btnDisabled]}
          onPress={onNext}
          disabled={page === totalPages}
        >
          <Ionicons
            name="chevron-forward"
            size={14}
            color={page === totalPages ? Colors.textTertiary : Colors.text}
          />
        </Pressable>
      </View>

      <Text style={pg.pageLabel}>
        {page} / {totalPages}
      </Text>
    </View>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function HistoryScreen() {
  const { exercises, templates } = useWorkoutStore();
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<ActiveFilters>({});
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [detail, setDetail] = useState<WorkoutDetail | null>(null);

  // ── SAMPLE ONLY — replace entire block with API call when ready ────────────
  // When API is ready:
  //   useEffect(() => {
  //     setLoading(true);
  //     getWorkoutHistory({ page: currentPage, ...filters })
  //       .then(page => { setSessions(page.data); setTotalPages(page.totalPages); })
  //       .finally(() => setLoading(false));
  //   }, [currentPage, filters]);
  const allSessions = SAMPLE_SESSIONS;

  const clientFiltered = useMemo(() => {
    return allSessions.filter((s) => {
      // text search
      const q = search.trim().toLowerCase();
      const matchSearch =
        q === "" ||
        s.name.toLowerCase().includes(q) ||
        s.exercises.some((e) => e.toLowerCase().includes(q));

      // exercise filter — check if session includes an exercise whose name
      // matches the selected exercise from the library
      const matchExercise =
        !filters.exerciseId ||
        (() => {
          // FIX: direct string comparison — no String() cast needed
          const ex = exercises.find((e) => e.id === filters.exerciseId);
          return ex
            ? s.exercises.some((name) =>
                name.toLowerCase().includes(ex.name.toLowerCase()),
              )
            : true;
        })();

      // template filter — match session name to template name
      const matchTemplate =
        !filters.templateId ||
        (() => {
          const tmpl = templates.find((t) => t.id === filters.templateId);
          return tmpl
            ? s.name.toLowerCase().includes(tmpl.name.toLowerCase())
            : true;
        })();

      // date range filter
      const sessionDate = new Date(s.date);
      const matchStart =
        !filters.startDate || sessionDate >= new Date(filters.startDate);
      const matchEnd =
        !filters.endDate || sessionDate <= new Date(filters.endDate);

      return (
        matchSearch && matchExercise && matchTemplate && matchStart && matchEnd
      );
    });
  }, [allSessions, search, filters, exercises, templates]);

  const totalPages = Math.max(1, Math.ceil(clientFiltered.length / PAGE_SIZE));
  const pagedSessions = clientFiltered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  // Reset to page 1 when filters/search change
  const applyFilters = (f: ActiveFilters) => {
    setFilters(f);
    setCurrentPage(1);
  };

  const handleSearch = (text: string) => {
    setSearch(text);
    setCurrentPage(1);
  };

  const activeFilterCount = [
    filters.exerciseId,
    filters.templateId,
    filters.startDate || filters.endDate,
  ].filter(Boolean).length;

  return (
    <>
      <ScrollView
        contentContainerStyle={layout.tabContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── Search + Filter bar ── */}
        <View style={styles.topRow}>
          <View style={styles.searchBox}>
            <Ionicons
              name="search-outline"
              size={15}
              color={Colors.textTertiary}
            />
            <TextInput
              style={styles.searchInput}
              placeholder="Search workouts or exercises..."
              placeholderTextColor={Colors.textTertiary}
              value={search}
              onChangeText={handleSearch}
            />
            {search.length > 0 && (
              <Pressable onPress={() => handleSearch("")}>
                <Ionicons
                  name="close-circle"
                  size={15}
                  color={Colors.textTertiary}
                />
              </Pressable>
            )}
          </View>

          <Pressable
            style={[
              styles.filterBtn,
              activeFilterCount > 0 && styles.filterBtnActive,
            ]}
            onPress={() => setShowFilters(true)}
          >
            <Ionicons
              name="options-outline"
              size={18}
              color={
                activeFilterCount > 0 ? Colors.primary : Colors.textSecondary
              }
            />
            {activeFilterCount > 0 && (
              <View style={styles.filterBadge}>
                <Text style={styles.filterBadgeText}>{activeFilterCount}</Text>
              </View>
            )}
          </Pressable>
        </View>

        {/* ── Active filter chips ── */}
        {activeFilterCount > 0 && (
          <View style={styles.activeChipRow}>
            {filters.exerciseId != null && (
              <View style={styles.activeChip}>
                <Text style={styles.activeChipText} numberOfLines={1}>
                  {/* FIX: direct string comparison — no String() cast needed */}
                  {exercises.find((e) => e.id === filters.exerciseId)?.name}
                </Text>
                <Pressable
                  onPress={() =>
                    applyFilters({ ...filters, exerciseId: undefined })
                  }
                >
                  <Ionicons name="close" size={12} color={Colors.primary} />
                </Pressable>
              </View>
            )}
            {filters.templateId && (
              <View style={styles.activeChip}>
                <Text style={styles.activeChipText} numberOfLines={1}>
                  {templates.find((t) => t.id === filters.templateId)?.name}
                </Text>
                <Pressable
                  onPress={() =>
                    applyFilters({ ...filters, templateId: undefined })
                  }
                >
                  <Ionicons name="close" size={12} color={Colors.primary} />
                </Pressable>
              </View>
            )}
            {(filters.startDate || filters.endDate) && (
              <View style={styles.activeChip}>
                <Ionicons
                  name="calendar-outline"
                  size={11}
                  color={Colors.primary}
                />
                <Text style={styles.activeChipText}>
                  {filters.startDate
                    ? fmtDisplayDate(filters.startDate)
                    : "Any"}{" "}
                  → {filters.endDate ? fmtDisplayDate(filters.endDate) : "Any"}
                </Text>
                <Pressable
                  onPress={() =>
                    applyFilters({
                      ...filters,
                      startDate: undefined,
                      endDate: undefined,
                    })
                  }
                >
                  <Ionicons name="close" size={12} color={Colors.primary} />
                </Pressable>
              </View>
            )}
            <Pressable onPress={() => applyFilters({})}>
              <Text style={styles.clearAllText}>Clear all</Text>
            </Pressable>
          </View>
        )}

        {/* ── Result count ── */}
        <Text style={styles.count}>
          {clientFiltered.length} session
          {clientFiltered.length !== 1 ? "s" : ""}
          {totalPages > 1 ? ` · page ${currentPage} of ${totalPages}` : ""}
        </Text>

        {/* ── Session list ── */}
        {pagedSessions.length > 0 ? (
          <View style={sessionRowSt.card}>
            {pagedSessions.map((s, i) => (
              <SessionRow
                key={s.id}
                session={s}
                isLast={i === pagedSessions.length - 1}
                onPress={() =>
                  setDetail({ ...SAMPLE_DETAIL, id: s.id, name: s.name })
                }
              />
            ))}
          </View>
        ) : (
          <EmptyState
            icon="search-outline"
            title="No sessions found"
            sub="Try adjusting your search or filters"
          />
        )}

        {/* ── Pagination ── */}
        <PaginationBar
          page={currentPage}
          totalPages={totalPages}
          onPrev={() => setCurrentPage((p) => Math.max(1, p - 1))}
          onNext={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
        />
      </ScrollView>

      {/* ── Detail sheet ── */}
      {detail && (
        <SessionDetailSheet detail={detail} onClose={() => setDetail(null)} />
      )}

      {/* ── Filter modal ── */}
      <FilterModal
        visible={showFilters}
        onClose={() => setShowFilters(false)}
        filters={filters}
        onApply={applyFilters}
        exercises={exercises}
        templates={templates}
      />
    </>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  topRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 10,
  },
  searchBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  searchInput: { flex: 1, color: Colors.text, fontSize: 14 },
  filterBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  filterBtnActive: {
    borderColor: Colors.primary + "60",
    backgroundColor: Colors.primary + "12",
  },
  filterBadge: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  filterBadgeText: { color: "#fff", fontSize: 9, fontWeight: "800" },
  activeChipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 10,
    alignItems: "center",
  },
  activeChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: Colors.primary + "18",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.primary + "50",
    paddingHorizontal: 10,
    paddingVertical: 5,
    maxWidth: 180,
  },
  activeChipText: {
    color: Colors.primary,
    fontSize: 11,
    fontWeight: "600",
    flexShrink: 1,
  },
  clearAllText: {
    color: Colors.textTertiary,
    fontSize: 11,
    fontWeight: "600",
    textDecorationLine: "underline",
  },
  count: {
    color: Colors.textTertiary,
    fontSize: 11,
    fontWeight: "600",
    marginBottom: 10,
  },
});

const pg = StyleSheet.create({
  wrapper: {
    alignItems: "center",
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    gap: 10,
  },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  btn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  btnDisabled: { opacity: 0.35 },
  dotsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.border,
  },
  dotActive: {
    width: 18,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.primary,
  },
  pageLabel: {
    color: Colors.textTertiary,
    fontSize: 12,
    fontWeight: "700",
  },
  // keep these so nothing else breaks if referenced
  btnText: { color: Colors.text, fontSize: 13, fontWeight: "600" },
  btnTextDisabled: { color: Colors.textTertiary },
  pageText: { color: Colors.textTertiary, fontSize: 12 },
  pageNum: { color: Colors.text, fontWeight: "700" },
});

const modal = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  sheet: {
    width: "100%",
    maxWidth: 480,
    maxHeight: "82%",
    backgroundColor: Colors.background,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 20,
    paddingBottom: 24,
    shadowColor: "#000",
    shadowOpacity: 0.4,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    elevation: 16,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
    alignSelf: "center",
    marginTop: 12,
    marginBottom: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  title: { color: Colors.text, fontSize: 18, fontWeight: "800" },
  headerRight: { flexDirection: "row", alignItems: "center", gap: 12 },
  clearAll: { color: Colors.primary, fontSize: 13, fontWeight: "700" },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Colors.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  filterIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: Colors.primary + "18",
    alignItems: "center",
    justifyContent: "center",
  },
  filterLabel: {
    color: Colors.textTertiary,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 2,
  },
  filterValue: { color: Colors.text, fontSize: 13, fontWeight: "600" },
  filterPlaceholder: { color: Colors.textTertiary, fontSize: 13 },
  filterRight: { flexDirection: "row", alignItems: "center", gap: 6 },
  pickerBox: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 12,
    overflow: "hidden",
  },
  pickerSearch: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  pickerSearchInput: { flex: 1, color: Colors.text, fontSize: 13 },
  pickerItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  pickerItemActive: { backgroundColor: Colors.primary + "12" },
  pickerDot: { width: 8, height: 8, borderRadius: 4 },
  pickerItemText: {
    flex: 1,
    color: Colors.text,
    fontSize: 13,
    fontWeight: "500",
  },
  pickerItemSub: { color: Colors.textTertiary, fontSize: 11 },
  dateHint: {
    color: Colors.textTertiary,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingTop: 10,
  },
  dateChipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
  dateChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  dateChipActive: {
    backgroundColor: Colors.primary + "20",
    borderColor: Colors.primary + "60",
  },
  dateChipText: { color: Colors.textTertiary, fontSize: 12, fontWeight: "600" },
  dateChipTextActive: { color: Colors.primary, fontWeight: "700" },
  applyBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 16,
  },
  applyBtnText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
});
