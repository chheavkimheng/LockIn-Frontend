import { Dimensions, StyleSheet } from "react-native";
import { Colors } from "./theme";

export const SCREEN_WIDTH = Dimensions.get("window").width;
export const CARD_HALF = (SCREEN_WIDTH - 50) / 2;

// ─── Shared layout styles ─────────────────────────────────────────────────────

export const layout = StyleSheet.create({
  tabContent: {
    paddingHorizontal: 20,
    paddingBottom: 110,
    paddingTop: 12,
  },
  sectionLabel: {
    color: Colors.textTertiary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 2,
    marginBottom: 10,
  },
  sectionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
    marginTop: 20,
  },
  sectionLink: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: "700",
  },
});

// ─── Empty state styles ───────────────────────────────────────────────────────

export const emptyStateSt = StyleSheet.create({
  box: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
    paddingVertical: 36,
    paddingHorizontal: 24,
    gap: 8,
  },
  iconWrap: {
    width: 54,
    height: 54,
    borderRadius: 16,
    backgroundColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  title: {
    color: Colors.text,
    fontSize: 15,
    fontWeight: "700",
  },
  sub: {
    color: Colors.textTertiary,
    fontSize: 13,
    textAlign: "center",
    lineHeight: 18,
  },
});

// ─── Session row styles (used in Overview + History) ──────────────────────────

export const sessionRowSt = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 12,
  },
  accentBar: { width: 3, height: 40, borderRadius: 2 },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  name: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 2,
  },
  meta: {
    color: Colors.textTertiary,
    fontSize: 11,
    marginBottom: 2,
  },
  exercises: { color: Colors.textTertiary, fontSize: 10 },
  vol: { fontSize: 12, fontWeight: "800" },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginLeft: 69,
  },
});
