/**
 * workoutStore.ts
 *
 * Phase 3 change: exercises are now loaded from GET /exercises/user and merged
 * with the static EXERCISE_INSTRUCTIONS from workoutData.ts.
 *
 * Key design decisions:
 *  - DEFAULT_EXERCISES stays as an offline/first-load fallback.
 *  - loadExercises() fetches from the API, transforms, and replaces the
 *    exercises slice atomically. Call it on app boot and after any mutation.
 *  - System exercise frontend IDs remain ch1–fb10 so EXERCISE_INSTRUCTIONS
 *    lookups in exercise-detail.tsx continue to work unchanged.
 *  - Custom exercises created locally (addCustomExercise) now also POST to the
 *    API so they get a real DB ID, then a loadExercises() refresh syncs state.
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  DEFAULT_EXERCISES,
  DEFAULT_TEMPLATES,
  MUSCLE_COLORS,
} from "../constants/workoutData";
import { api } from "../services/api";
import { mergeExercisesWithInstructions } from "../services/exerciseService";
import { getLastPerformance, getSuggestion } from "../services/sampleData";
import {
  ActiveSession,
  CompletedWorkout,
  Equipment,
  Exercise,
  LastPerformance,
  MuscleGroup,
  ProgressionSuggestion,
  SessionExercise,
  SetEntry,
  WorkoutTemplate,
} from "../types/workout";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const makeId = () => `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

const makeSet = (): SetEntry => ({
  id: makeId(),
  weight: "",
  reps: "",
  rir: "",
  logged: false,
});

const makeSessionExercise = (
  exercise: Exercise,
  lastPerformance?: LastPerformance,
  suggestion?: ProgressionSuggestion,
): SessionExercise => ({
  exerciseId: exercise.id,
  exercise,
  sets: [makeSet(), makeSet(), makeSet()],
  collapsed: false,
  notes: "",
  lastPerformance,
  suggestion,
});

const calcVolume = (exercises: SessionExercise[]) =>
  exercises.reduce(
    (t, ex) =>
      t +
      ex.sets.reduce((s, set) => {
        if (!set.logged) return s;
        return s + (parseFloat(set.weight) || 0) * (parseFloat(set.reps) || 0);
      }, 0),
    0,
  );

const calcTotalSets = (exercises: SessionExercise[]) =>
  exercises.reduce((t, ex) => t + ex.sets.filter((s) => s.logged).length, 0);

// ─── Merge helpers (for zustand persist rehydration) ──────────────────────────
const mergeExercises = (persisted: Exercise[]): Exercise[] => {
  const customExercises = persisted.filter((e) => e.custom === true);
  const defaultIds = new Set(DEFAULT_EXERCISES.map((e) => e.id));
  const safeCustom = customExercises.filter((e) => !defaultIds.has(e.id));
  return [...safeCustom, ...DEFAULT_EXERCISES];
};

const mergeTemplates = (persisted: WorkoutTemplate[]): WorkoutTemplate[] => {
  const customTemplates = persisted.filter((t) => t.custom === true);
  const persistedMap = new Map(persisted.map((t) => [t.id, t]));
  const mergedDefaults = DEFAULT_TEMPLATES.map((t) => ({
    ...t,
    favorite: persistedMap.get(t.id)?.favorite ?? t.favorite,
  }));
  return [...mergedDefaults, ...customTemplates];
};

// ─── Uppercase enum → API payload helpers ────────────────────────────────────
const toApiMuscle = (muscle: MuscleGroup): string =>
  muscle.toUpperCase().replace(" ", "_");

const toApiCategory = (
  category: "Compound" | "Isolation" | "Bodyweight" | "Cardio" | "Mobility",
): string => category.toUpperCase();

const toApiEquipment = (equipment: Equipment): string =>
  equipment.toUpperCase();

// ─── Store interface ──────────────────────────────────────────────────────────
interface WorkoutStore {
  exercises: Exercise[];
  templates: WorkoutTemplate[];
  activeSession: ActiveSession | null;
  completedWorkouts: CompletedWorkout[];

  // ── Phase 3: load exercises from API ──────────────────────────────────────
  // Fetches GET /exercises/user and merges backend data with static
  // EXERCISE_INSTRUCTIONS. Falls back silently to DEFAULT_EXERCISES on error.
  loadExercises: () => Promise<void>;

  addCustomExercise: (data: {
    name: string;
    muscle: MuscleGroup;
    category: "Compound" | "Isolation" | "Bodyweight" | "Cardio" | "Mobility";
    equipment: Equipment;
    notes?: string;
    imageUri?: string;
  }) => Promise<Exercise>;

  deleteCustomExercise: (id: string) => Promise<void>;

  addTemplate: (
    name: string,
    exerciseIds: string[],
    color: string,
    estimatedDuration?: string,
  ) => void;
  updateTemplate: (
    id: string,
    name: string,
    exerciseIds: string[],
    color: string,
    estimatedDuration: string,
  ) => void;
  deleteTemplate: (id: string) => void;
  toggleTemplateFavorite: (id: string) => void;
  updateTemplateLastUsed: (id: string) => void;

  startBlankSession: () => void;
  startTemplateSession: (templateId: string) => void;
  startRepeatSession: () => void;
  discardSession: () => void;
  finishSession: () => CompletedWorkout | null;
  addExerciseToSession: (exerciseId: string) => void;
  removeExerciseFromSession: (exIndex: number) => void;
  toggleExerciseCollapsed: (exIndex: number) => void;
  updateExerciseNotes: (exIndex: number, notes: string) => void;
  addSet: (exIndex: number) => void;
  deleteSet: (exIndex: number, setId: string) => void;
  updateSet: (
    exIndex: number,
    setId: string,
    field: "weight" | "reps" | "rir",
    value: string,
  ) => void;
  logSet: (exIndex: number, setId: string) => void;
  unlogSet: (exIndex: number, setId: string) => void;
}

// ─── Store ────────────────────────────────────────────────────────────────────
export const useWorkoutStore = create<WorkoutStore>()(
  persist(
    (set, get) => ({
      exercises: DEFAULT_EXERCISES,
      templates: DEFAULT_TEMPLATES,
      activeSession: null,
      completedWorkouts: [],

      // ── Phase 3: loadExercises ──────────────────────────────────────────────
      loadExercises: async () => {
        try {
          const raw = await api.getUserExercises();
          const merged = mergeExercisesWithInstructions(raw);

          // Preserve locally-created custom exercises that haven't synced yet
          // (ids starting with "custom_" and not present in the API response).
          const apiIds = new Set(merged.map((e) => e.id));
          const { exercises: current } = get();
          const localOnly = current.filter(
            (e) => e.custom && !apiIds.has(e.id),
          );

          set({ exercises: [...localOnly, ...merged] });
        } catch (err) {
          // Network unavailable or auth expired — keep whatever is in store.
          console.warn("[workoutStore] loadExercises failed:", err);
        }
      },

      // ── addCustomExercise: POST to API then refresh ──────────────────────────
      addCustomExercise: async (data) => {
        // Optimistic local entry while the API request is in-flight
        const tempId = `custom_${makeId()}`;
        const optimistic: Exercise = {
          id: tempId,
          name: data.name,
          muscle: data.muscle,
          category: data.category,
          equipment: data.equipment,
          color: MUSCLE_COLORS[data.muscle],
          custom: true,
          notes: data.notes,
          imageUri: data.imageUri,
        };
        set((s) => ({ exercises: [optimistic, ...s.exercises] }));

        try {
          await api.createCustomExercise({
            name: data.name,
            muscleGroup: toApiMuscle(data.muscle),
            category: toApiCategory(data.category),
            equipment: toApiEquipment(data.equipment),
            imageUri: data.imageUri,
          });
          // Remove the optimistic entry before reloading so it doesn't appear twice
          set((s) => ({
            exercises: s.exercises.filter((e) => e.id !== tempId),
          }));
          // Refresh to get the real DB-backed entry
          await get().loadExercises();
          // Return the real exercise (now in store with stable id)
          const updated = get().exercises.find(
            (e) => e.custom && e.name === data.name,
          );
          return updated ?? optimistic;
        } catch (err) {
          // API failed — keep the optimistic entry so the user isn't blocked
          console.warn("[workoutStore] createCustomExercise failed:", err);
          return optimistic;
        }
      },

      // ── deleteCustomExercise: DELETE from API then refresh ───────────────────
      deleteCustomExercise: async (id) => {
        // Optimistic removal
        set((s) => ({ exercises: s.exercises.filter((e) => e.id !== id) }));

        // Only hit the API if this is a synced exercise (has a numeric DB id)
        const numericId = id.startsWith("custom_")
          ? parseInt(id.replace("custom_", ""), 10)
          : NaN;

        if (!isNaN(numericId)) {
          try {
            await api.deleteCustomExercise(numericId);
          } catch (err) {
            console.warn("[workoutStore] deleteCustomExercise failed:", err);
            // Re-sync to restore the exercise if the delete failed
            await get().loadExercises();
          }
        }
      },

      addTemplate: (name, exerciseIds, color, estimatedDuration) => {
        const t: WorkoutTemplate = {
          id: `tmpl_${makeId()}`,
          name,
          exerciseIds,
          color,
          estimatedDuration:
            estimatedDuration ?? `${exerciseIds.length * 8} min`,
          favorite: false,
          custom: true,
          createdAt: Date.now(),
        };
        set((s) => ({ templates: [t, ...s.templates] }));
      },

      updateTemplate: (id, name, exerciseIds, color, estimatedDuration) =>
        set((s) => ({
          templates: s.templates.map((t) =>
            t.id === id
              ? { ...t, name, exerciseIds, color, estimatedDuration }
              : t,
          ),
        })),

      deleteTemplate: (id) =>
        set((s) => ({ templates: s.templates.filter((t) => t.id !== id) })),

      toggleTemplateFavorite: (id) =>
        set((s) => ({
          templates: s.templates.map((t) =>
            t.id === id ? { ...t, favorite: !t.favorite } : t,
          ),
        })),

      updateTemplateLastUsed: (id) =>
        set((s) => ({
          templates: s.templates.map((t) =>
            t.id === id ? { ...t, lastUsed: Date.now() } : t,
          ),
        })),

      startBlankSession: () =>
        set({
          activeSession: {
            id: makeId(),
            name: "Workout",
            startedAt: Date.now(),
            exercises: [],
          },
        }),

      startTemplateSession: (templateId) => {
        const { templates, exercises } = get();
        const template = templates.find((t) => t.id === templateId);
        if (!template) return;
        const sessionExs = template.exerciseIds
          .map((eid) => exercises.find((e) => e.id === eid))
          .filter((e): e is Exercise => !!e)
          .map((ex) =>
            makeSessionExercise(
              ex,
              getLastPerformance(ex.name),
              getSuggestion(ex.name),
            ),
          );
        set({
          activeSession: {
            id: makeId(),
            templateId,
            name: template.name,
            startedAt: Date.now(),
            exercises: sessionExs,
          },
        });
        get().updateTemplateLastUsed(templateId);
      },

      startRepeatSession: () => {
        const { completedWorkouts, exercises } = get();
        if (!completedWorkouts.length) return;
        const last = completedWorkouts[completedWorkouts.length - 1];
        const sessionExs = last.exercises
          .map((se) => exercises.find((e) => e.id === se.exerciseId))
          .filter((e): e is Exercise => !!e)
          .map((ex) =>
            makeSessionExercise(
              ex,
              getLastPerformance(ex.name),
              getSuggestion(ex.name),
            ),
          );
        set({
          activeSession: {
            id: makeId(),
            templateId: last.templateId,
            name: last.name,
            startedAt: Date.now(),
            exercises: sessionExs,
          },
        });
      },

      discardSession: () => set({ activeSession: null }),

      finishSession: () => {
        const { activeSession, completedWorkouts } = get();
        if (!activeSession) return null;
        const now = Date.now();
        const completed: CompletedWorkout = {
          id: makeId(),
          templateId: activeSession.templateId,
          name: activeSession.name,
          startedAt: activeSession.startedAt,
          finishedAt: now,
          durationSeconds: Math.floor((now - activeSession.startedAt) / 1000),
          exercises: activeSession.exercises,
          totalVolume: calcVolume(activeSession.exercises),
          totalSets: calcTotalSets(activeSession.exercises),
        };
        set({
          activeSession: null,
          completedWorkouts: [...completedWorkouts, completed],
        });
        return completed;
      },

      addExerciseToSession: (exerciseId) => {
        const { activeSession, exercises } = get();
        if (!activeSession) return;
        const exercise = exercises.find((e) => e.id === exerciseId);
        if (!exercise) return;
        set({
          activeSession: {
            ...activeSession,
            exercises: [
              ...activeSession.exercises,
              makeSessionExercise(
                exercise,
                getLastPerformance(exercise.name),
                getSuggestion(exercise.name),
              ),
            ],
          },
        });
      },

      removeExerciseFromSession: (exIndex) => {
        const { activeSession } = get();
        if (!activeSession) return;
        set({
          activeSession: {
            ...activeSession,
            exercises: activeSession.exercises.filter((_, i) => i !== exIndex),
          },
        });
      },

      toggleExerciseCollapsed: (exIndex) => {
        const { activeSession } = get();
        if (!activeSession) return;
        set({
          activeSession: {
            ...activeSession,
            exercises: activeSession.exercises.map((ex, i) =>
              i === exIndex ? { ...ex, collapsed: !ex.collapsed } : ex,
            ),
          },
        });
      },

      updateExerciseNotes: (exIndex, notes) => {
        const { activeSession } = get();
        if (!activeSession) return;
        set({
          activeSession: {
            ...activeSession,
            exercises: activeSession.exercises.map((ex, i) =>
              i === exIndex ? { ...ex, notes } : ex,
            ),
          },
        });
      },

      addSet: (exIndex) => {
        const { activeSession } = get();
        if (!activeSession) return;
        set({
          activeSession: {
            ...activeSession,
            exercises: activeSession.exercises.map((ex, i) =>
              i === exIndex ? { ...ex, sets: [...ex.sets, makeSet()] } : ex,
            ),
          },
        });
      },

      deleteSet: (exIndex, setId) => {
        const { activeSession } = get();
        if (!activeSession) return;
        set({
          activeSession: {
            ...activeSession,
            exercises: activeSession.exercises.map((ex, i) =>
              i === exIndex
                ? { ...ex, sets: ex.sets.filter((s) => s.id !== setId) }
                : ex,
            ),
          },
        });
      },

      updateSet: (exIndex, setId, field, value) => {
        const { activeSession } = get();
        if (!activeSession) return;
        set({
          activeSession: {
            ...activeSession,
            exercises: activeSession.exercises.map((ex, i) =>
              i === exIndex
                ? {
                    ...ex,
                    sets: ex.sets.map((s) =>
                      s.id === setId ? { ...s, [field]: value } : s,
                    ),
                  }
                : ex,
            ),
          },
        });
      },

      logSet: (exIndex, setId) => {
        const { activeSession } = get();
        if (!activeSession) return;
        set({
          activeSession: {
            ...activeSession,
            exercises: activeSession.exercises.map((ex, i) =>
              i === exIndex
                ? {
                    ...ex,
                    sets: ex.sets.map((s) =>
                      s.id === setId
                        ? { ...s, logged: true, loggedAt: Date.now() }
                        : s,
                    ),
                  }
                : ex,
            ),
          },
        });
      },

      unlogSet: (exIndex, setId) => {
        const { activeSession } = get();
        if (!activeSession) return;
        set({
          activeSession: {
            ...activeSession,
            exercises: activeSession.exercises.map((ex, i) =>
              i === exIndex
                ? {
                    ...ex,
                    sets: ex.sets.map((s) =>
                      s.id === setId
                        ? { ...s, logged: false, loggedAt: undefined }
                        : s,
                    ),
                  }
                : ex,
            ),
          },
        });
      },
    }),
    {
      name: "workout-store",
      storage: createJSONStorage(() => AsyncStorage),
      merge: (persisted, current) => {
        const persistedState = persisted as Partial<WorkoutStore>;
        return {
          ...current,
          ...persistedState,
          exercises: mergeExercises(persistedState.exercises ?? []),
          templates: mergeTemplates(persistedState.templates ?? []),
        };
      },
    },
  ),
);
