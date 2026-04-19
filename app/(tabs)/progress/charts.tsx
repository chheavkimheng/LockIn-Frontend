import { Ionicons } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { emptyStateSt, layout } from "../../../constants/sharedStyles";
import { Colors } from "../../../constants/theme";
import {
  SAMPLE_EXERCISES,
  accentFor,
  fmtShortDate,
  fmtVolume,
  getChartData,
  iconFor,
} from "../../../services/sampleData";
import { useWorkoutStore } from "../../../store/workoutStore";
import type { ChartMetric, ExerciseOption } from "../../../types/progress";

const PAGE_SIZE = 10;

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

// ─── Bar chart ────────────────────────────────────────────────────────────────

function BarChart({
  data,
  color,
}: {
  data: { date: string; value: number }[];
  color: string;
}) {
  const vals = data.map((d) => d.value);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const range = max - min || 1;

  return (
    <View>
      <View
        style={{
          height: 130,
          flexDirection: "row",
          alignItems: "flex-end",
          gap: 4,
        }}
      >
        {data.map((d, i) => {
          const pct = (d.value - min) / range;
          const isLast = i === data.length - 1;
          return (
            <View
              key={i}
              style={{
                flex: 1,
                height: `${Math.max(pct * 100, 6)}%` as any,
                backgroundColor: isLast ? color : color + "55",
                borderRadius: 4,
              }}
            />
          );
        })}
      </View>
      <View style={styles.xRow}>
        <Text style={styles.xLabel}>{fmtShortDate(data[0].date)}</Text>
        <Text style={styles.xLabel}>
          {fmtShortDate(data[data.length - 1].date)}
        </Text>
      </View>
    </View>
  );
}

// ─── Search bar ───────────────────────────────────────────────────────────────

function SearchBar({
  value,
  onChange,
  onClear,
}: {
  value: string;
  onChange: (t: string) => void;
  onClear: () => void;
}) {
  return (
    <View style={styles.searchBox}>
      <Ionicons name="search-outline" size={16} color={Colors.textTertiary} />
      <TextInput
        style={styles.searchInput}
        value={value}
        onChangeText={onChange}
        placeholder="Search exercises…"
        placeholderTextColor={Colors.textTertiary}
        returnKeyType="search"
        clearButtonMode="never"
        autoCorrect={false}
        autoCapitalize="none"
      />
      {value.length > 0 && (
        <Pressable onPress={onClear} hitSlop={8}>
          <Ionicons name="close-circle" size={16} color={Colors.textTertiary} />
        </Pressable>
      )}
    </View>
  );
}

// ─── Pagination bar ───────────────────────────────────────────────────────────

function Pagination({
  page,
  total,
  onPrev,
  onNext,
}: {
  page: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
}) {
  if (total <= 1) return null;
  return (
    <View style={styles.paginationWrapper}>
      <View style={styles.paginationRow}>
        <Pressable
          style={[styles.pageBtn, page === 0 && styles.pageBtnDisabled]}
          onPress={onPrev}
          disabled={page === 0}
        >
          <Ionicons
            name="chevron-back"
            size={14}
            color={page === 0 ? Colors.textTertiary : Colors.text}
          />
        </Pressable>

        <View style={styles.pageIndicators}>
          {Array.from({ length: total }).map((_, i) => (
            <View
              key={i}
              style={[styles.pageDot, i === page && styles.pageDotActive]}
            />
          ))}
        </View>

        <Pressable
          style={[styles.pageBtn, page === total - 1 && styles.pageBtnDisabled]}
          onPress={onNext}
          disabled={page === total - 1}
        >
          <Ionicons
            name="chevron-forward"
            size={14}
            color={page === total - 1 ? Colors.textTertiary : Colors.text}
          />
        </Pressable>
      </View>

      <Text style={styles.pageLabel}>
        {page + 1} / {total}
      </Text>
    </View>
  );
}

// ─── Charts screen ────────────────────────────────────────────────────────────

export default function ChartsScreen() {
  // Pull custom exercises from the workout store so newly created exercises
  // appear in the picker and 1RM table immediately after creation.
  const storeExercises = useWorkoutStore((s) => s.exercises);

  // Merge: default sample exercises + any custom exercises added by the user.
  // Custom exercises have no historical data yet, so currentOneRepMax is null,
  // which correctly shows the "No data" empty state when selected.
  const allExercises = useMemo<ExerciseOption[]>(() => {
    const customOptions: ExerciseOption[] = storeExercises
      .filter((e) => e.custom)
      .map((e, i) => ({
        id: 10000 + i, // offset well above sample IDs to avoid collisions
        name: e.name,
        currentOneRepMax: null,
      }));
    return [...SAMPLE_EXERCISES, ...customOptions];
  }, [storeExercises]);

  const [selectedEx, setSelectedEx] = useState<ExerciseOption>(allExercises[0]);
  const [metric, setMetric] = useState<ChartMetric>("ONE_RM");
  const [showPicker, setShowPicker] = useState(false);

  // Search state (used both in picker dropdown and the 1RM table)
  const [pickerSearch, setPickerSearch] = useState("");
  const [tableSearch, setTableSearch] = useState("");
  const [tablePage, setTablePage] = useState(0);

  // ── chart data for selected exercise ──
  const chartData = useMemo(
    () => getChartData(selectedEx.id, metric),
    [selectedEx.id, metric],
  );

  const hasData = chartData.length > 0;
  const latest = chartData[chartData.length - 1]?.value ?? 0;
  const first = chartData[0]?.value ?? 0;
  const delta = latest - first;
  const positive = delta >= 0;
  const chartColor = metric === "ONE_RM" ? Colors.primary : "#4D9FFF";

  // ── picker dropdown filtered list ──
  const pickerFiltered = useMemo(() => {
    const q = pickerSearch.trim().toLowerCase();
    return q
      ? allExercises.filter((e) => e.name.toLowerCase().includes(q))
      : allExercises;
  }, [pickerSearch, allExercises]);

  // ── 1RM table filtered + paginated ──
  const tableExercises = useMemo(() => {
    const q = tableSearch.trim().toLowerCase();
    return q
      ? allExercises.filter(
          (e) => e.currentOneRepMax != null && e.name.toLowerCase().includes(q),
        )
      : allExercises.filter((e) => e.currentOneRepMax != null);
  }, [tableSearch, allExercises]);

  const totalPages = Math.ceil(tableExercises.length / PAGE_SIZE);
  const pageExercises = tableExercises.slice(
    tablePage * PAGE_SIZE,
    tablePage * PAGE_SIZE + PAGE_SIZE,
  );

  const maxOrm = useMemo(
    () =>
      Math.max(
        ...allExercises
          .filter((e) => e.currentOneRepMax != null)
          .map((e) => e.currentOneRepMax!),
      ),
    [allExercises],
  );

  const handleTableSearch = (text: string) => {
    setTableSearch(text);
    setTablePage(0); // reset to first page on new search
  };

  return (
    <ScrollView
      contentContainerStyle={layout.tabContent}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {/* ── Exercise selector ── */}
      <Text style={layout.sectionLabel}>EXERCISE</Text>

      <Pressable
        style={styles.picker}
        onPress={() => {
          setShowPicker(!showPicker);
          if (!showPicker) setPickerSearch("");
        }}
      >
        <View
          style={[
            styles.pickerIcon,
            { backgroundColor: accentFor(selectedEx.name) + "20" },
          ]}
        >
          <Ionicons
            name={iconFor(selectedEx.name)}
            size={16}
            color={accentFor(selectedEx.name)}
          />
        </View>
        <Text style={styles.pickerText} numberOfLines={1}>
          {selectedEx.name}
        </Text>
        {selectedEx.currentOneRepMax != null && (
          <View style={styles.ormPill}>
            <Text style={styles.ormPillText}>
              {selectedEx.currentOneRepMax.toFixed(1)} kg
            </Text>
          </View>
        )}
        <Ionicons
          name={showPicker ? "chevron-up" : "chevron-down"}
          size={16}
          color={Colors.textTertiary}
        />
      </Pressable>

      {/* ── Dropdown with inline search ── */}
      {showPicker && (
        <View style={styles.dropdown}>
          {/* Sticky search inside dropdown */}
          <View style={styles.dropdownSearch}>
            <Ionicons
              name="search-outline"
              size={14}
              color={Colors.textTertiary}
            />
            <TextInput
              style={styles.dropdownSearchInput}
              value={pickerSearch}
              onChangeText={setPickerSearch}
              placeholder="Search…"
              placeholderTextColor={Colors.textTertiary}
              autoCorrect={false}
              autoCapitalize="none"
              returnKeyType="search"
            />
            {pickerSearch.length > 0 && (
              <Pressable onPress={() => setPickerSearch("")} hitSlop={8}>
                <Ionicons
                  name="close-circle"
                  size={13}
                  color={Colors.textTertiary}
                />
              </Pressable>
            )}
          </View>

          <ScrollView
            style={{ maxHeight: 280 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {pickerFiltered.length === 0 ? (
              <View style={styles.dropdownEmpty}>
                <Text style={styles.dropdownEmptyText}>No results</Text>
              </View>
            ) : (
              pickerFiltered.map((ex) => (
                <Pressable
                  key={ex.id}
                  style={[
                    styles.dropdownItem,
                    selectedEx.id === ex.id && styles.dropdownItemActive,
                  ]}
                  onPress={() => {
                    setSelectedEx(ex);
                    setShowPicker(false);
                    setPickerSearch("");
                  }}
                >
                  <View style={styles.dropdownLeft}>
                    <View
                      style={[
                        styles.dropdownDot,
                        { backgroundColor: accentFor(ex.name) },
                      ]}
                    />
                    <Text
                      style={[
                        styles.dropdownText,
                        selectedEx.id === ex.id && {
                          color: Colors.primary,
                        },
                      ]}
                    >
                      {ex.name}
                    </Text>
                  </View>
                  {ex.currentOneRepMax != null ? (
                    <Text style={styles.dropdownSub}>
                      {ex.currentOneRepMax.toFixed(1)} kg
                    </Text>
                  ) : (
                    <Text style={styles.dropdownNoData}>No data</Text>
                  )}
                </Pressable>
              ))
            )}
          </ScrollView>

          <View style={styles.dropdownFooter}>
            <Text style={styles.dropdownFooterText}>
              {pickerFiltered.length} of {allExercises.length} exercises
            </Text>
          </View>
        </View>
      )}

      {/* ── Metric toggle ── */}
      <View style={styles.toggle}>
        {(["ONE_RM", "VOLUME"] as ChartMetric[]).map((m) => (
          <Pressable
            key={m}
            style={[styles.toggleBtn, metric === m && styles.toggleBtnActive]}
            onPress={() => setMetric(m)}
          >
            <Ionicons
              name={m === "ONE_RM" ? "trophy-outline" : "trending-up-outline"}
              size={13}
              color={metric === m ? Colors.primary : Colors.textTertiary}
            />
            <Text
              style={[
                styles.toggleText,
                metric === m && styles.toggleTextActive,
              ]}
            >
              {m === "ONE_RM" ? "Est. 1RM" : "Volume"}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* ── Chart ── */}
      {!hasData ? (
        <EmptyState
          icon="analytics-outline"
          title="No data yet"
          sub="Complete a session with this exercise to see your progress chart"
        />
      ) : (
        <View style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.chartTitle}>
                {metric === "ONE_RM" ? "Estimated 1RM" : "Session Volume"}
              </Text>
              <Text style={styles.chartValue}>
                {metric === "ONE_RM"
                  ? `${latest.toFixed(1)} kg`
                  : `${fmtVolume(latest)} kg`}
              </Text>
            </View>
            <View
              style={[
                styles.deltaBadge,
                { backgroundColor: positive ? "#4DFFB420" : "#FF4D4D20" },
              ]}
            >
              <Ionicons
                name={positive ? "arrow-up" : "arrow-down"}
                size={11}
                color={positive ? "#4DFFB4" : "#FF4D4D"}
              />
              <Text
                style={[
                  styles.deltaText,
                  { color: positive ? "#4DFFB4" : "#FF4D4D" },
                ]}
              >
                {metric === "ONE_RM"
                  ? `${Math.abs(delta).toFixed(1)} kg`
                  : `${fmtVolume(Math.abs(delta))} kg`}
              </Text>
            </View>
          </View>
          <BarChart data={chartData} color={chartColor} />
          <Text style={styles.rangeText}>
            {chartData.length} sessions · {fmtShortDate(chartData[0].date)} –{" "}
            {fmtShortDate(chartData[chartData.length - 1].date)}
          </Text>
        </View>
      )}

      {/* ── All exercises — est. 1RM ranking ── */}
      <View style={[styles.tableSectionRow, { marginTop: 24 }]}>
        <Text style={layout.sectionLabel}>ALL EXERCISES — EST. 1RM</Text>
        <Text style={styles.tableCount}>{tableExercises.length} exercises</Text>
      </View>

      {/* Search bar for table */}
      <SearchBar
        value={tableSearch}
        onChange={handleTableSearch}
        onClear={() => handleTableSearch("")}
      />

      {pageExercises.length === 0 ? (
        <EmptyState
          icon="search-outline"
          title="No exercises found"
          sub={`No exercises match "${tableSearch}"`}
        />
      ) : (
        <View style={styles.ormList}>
          {pageExercises.map((ex) => {
            const color = accentFor(ex.name);
            const pct = (ex.currentOneRepMax ?? 0) / maxOrm;
            return (
              <Pressable
                key={ex.id}
                style={styles.ormRow}
                onPress={() => {
                  setSelectedEx(ex);
                  setMetric("ONE_RM");
                  setShowPicker(false);
                }}
              >
                <View style={styles.ormRowHeader}>
                  <View style={styles.ormRowLeft}>
                    <View style={[styles.ormDot, { backgroundColor: color }]} />
                    <Text style={styles.ormLabel} numberOfLines={1}>
                      {ex.name}
                    </Text>
                  </View>
                  <Text style={[styles.ormValue, { color }]}>
                    {ex.currentOneRepMax?.toFixed(1)} kg
                  </Text>
                </View>
                <View style={styles.ormTrack}>
                  <View
                    style={[
                      styles.ormBar,
                      {
                        width: `${pct * 100}%` as any,
                        backgroundColor: color,
                      },
                    ]}
                  />
                </View>
              </Pressable>
            );
          })}
        </View>
      )}

      {/* ── Pagination ── */}
      <Pagination
        page={tablePage}
        total={totalPages}
        onPrev={() => setTablePage((p) => Math.max(0, p - 1))}
        onNext={() => setTablePage((p) => Math.min(totalPages - 1, p + 1))}
      />

      {/* Bottom spacer so last row isn't clipped */}
      <View style={{ height: 16 }} />
    </ScrollView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  // ── Picker ──
  picker: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: Colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 14,
    marginBottom: 10,
  },
  pickerIcon: {
    width: 32,
    height: 32,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  pickerText: {
    color: Colors.text,
    fontSize: 15,
    fontWeight: "700",
    flex: 1,
  },
  ormPill: {
    backgroundColor: Colors.primary + "20",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  ormPillText: { color: Colors.primary, fontSize: 11, fontWeight: "700" },

  // ── Dropdown ──
  dropdown: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 10,
    overflow: "hidden",
  },
  dropdownSearch: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.background,
  },
  dropdownSearchInput: {
    flex: 1,
    color: Colors.text,
    fontSize: 13,
    paddingVertical: 0,
  },
  dropdownItem: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  dropdownItemActive: { backgroundColor: Colors.primary + "12" },
  dropdownLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  dropdownDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  dropdownText: { color: Colors.text, fontSize: 14, fontWeight: "600" },
  dropdownSub: { color: Colors.textTertiary, fontSize: 12, marginLeft: 8 },
  dropdownNoData: {
    color: Colors.textTertiary,
    fontSize: 11,
    fontStyle: "italic",
    marginLeft: 8,
  },
  dropdownEmpty: {
    paddingVertical: 20,
    alignItems: "center",
  },
  dropdownEmptyText: { color: Colors.textTertiary, fontSize: 13 },
  dropdownFooter: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.background,
  },
  dropdownFooterText: {
    color: Colors.textTertiary,
    fontSize: 11,
    textAlign: "center",
  },

  // ── Metric toggle ──
  toggle: { flexDirection: "row", gap: 8, marginBottom: 14 },
  toggleBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: 10,
  },
  toggleBtnActive: {
    backgroundColor: Colors.primary + "18",
    borderColor: Colors.primary + "50",
  },
  toggleText: { color: Colors.textTertiary, fontSize: 13, fontWeight: "600" },
  toggleTextActive: { color: Colors.primary, fontWeight: "700" },

  // ── Chart card ──
  chartCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 16,
    marginBottom: 8,
  },
  chartHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  chartTitle: {
    color: Colors.textTertiary,
    fontSize: 11,
    fontWeight: "600",
    marginBottom: 4,
  },
  chartValue: {
    color: Colors.text,
    fontSize: 24,
    fontWeight: "900",
    letterSpacing: -0.5,
  },
  deltaBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 10,
  },
  deltaText: { fontSize: 12, fontWeight: "700" },
  xRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  xLabel: { color: Colors.textTertiary, fontSize: 10, fontWeight: "600" },
  rangeText: {
    color: Colors.textTertiary,
    fontSize: 11,
    marginTop: 6,
    textAlign: "center",
  },

  // ── Search bar ──
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    color: Colors.text,
    fontSize: 14,
    paddingVertical: 0,
  },

  // ── Table section header ──
  tableSectionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  tableCount: {
    color: Colors.textTertiary,
    fontSize: 11,
    fontWeight: "600",
  },

  // ── 1RM list ──
  ormList: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 14,
    gap: 14,
  },
  ormRow: { gap: 7 },
  ormRowHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  ormRowLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  ormDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  ormLabel: {
    color: Colors.text,
    fontSize: 13,
    fontWeight: "600",
    flex: 1,
  },
  ormTrack: {
    height: 5,
    backgroundColor: Colors.border,
    borderRadius: 3,
    overflow: "hidden",
  },
  ormBar: { height: "100%", borderRadius: 3 },
  ormValue: { fontSize: 12, fontWeight: "800" },

  // ── Pagination ──
  paginationWrapper: {
    alignItems: "center",
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    gap: 10,
  },
  paginationRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  pageBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  pageBtnDisabled: { opacity: 0.35 },
  pageIndicators: {
    flexDirection: "row",
    gap: 5,
    alignItems: "center",
  },
  pageDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.border,
  },
  pageDotActive: {
    width: 18,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.primary,
  },
  pageLabel: {
    color: Colors.textTertiary,
    fontSize: 12,
    fontWeight: "700",
    textAlign: "center",
  },
});
