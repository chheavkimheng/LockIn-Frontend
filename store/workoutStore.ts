/**
 * workoutStore.ts — updated to inject progressive overload data
 *
 * Changes from original:
 *  - makeSessionExercise now accepts optional lastPerformance + suggestion
 *  - startTemplateSession and startRepeatSession look up SAMPLE data
 *    (replace with API data from WorkoutExerciseResponse when backend is ready)
 *  - SetRow now accepts defaultWeight/defaultReps props (pre-fill from suggestion)
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  DEFAULT_EXERCISES,
  DEFAULT_TEMPLATES,
  MUSCLE_COLORS,
} from "../constants/workoutData";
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

// ─── Merge helpers ────────────────────────────────────────────────────────────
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

// ─── Store interface ──────────────────────────────────────────────────────────
interface WorkoutStore {
  exercises: Exercise[];
  templates: WorkoutTemplate[];
  activeSession: ActiveSession | null;
  completedWorkouts: CompletedWorkout[];

  addCustomExercise: (data: {
    name: string;
    muscle: MuscleGroup;
    category: "Compound" | "Isolation" | "Bodyweight" | "Cardio" | "Mobility";
    equipment: Equipment;
    notes?: string;
    imageUri?: string;
  }) => Exercise;
  deleteCustomExercise: (id: string) => void;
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

      addCustomExercise: (data) => {
        const newEx: Exercise = {
          id: `custom_${makeId()}`,
          name: data.name,
          muscle: data.muscle,
          category: data.category,
          equipment: data.equipment,
          color: MUSCLE_COLORS[data.muscle],
          custom: true,
          notes: data.notes,
          imageUri: data.imageUri,
        };
        set((s) => ({ exercises: [newEx, ...s.exercises] }));
        return newEx;
      },

      deleteCustomExercise: (id) =>
        set((s) => ({ exercises: s.exercises.filter((e) => e.id !== id) })),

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

      // ── startTemplateSession: injects lastPerformance + suggestion ──────────
      // When backend is ready, replace getSuggestion/getLastPerformance calls
      // with data from POST /api/workouts/from-template/{id} response.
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

      // ── startRepeatSession: also injects overload data ────────────────────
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
