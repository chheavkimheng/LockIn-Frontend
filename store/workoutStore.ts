import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
    DEFAULT_EXERCISES,
    DEFAULT_TEMPLATES,
    MUSCLE_COLORS,
} from "../constants/workoutData";
import {
    ActiveSession,
    CompletedWorkout,
    Exercise,
    MuscleGroup,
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

const makeSessionExercise = (exercise: Exercise): SessionExercise => ({
  exerciseId: exercise.id,
  exercise,
  sets: [makeSet(), makeSet(), makeSet()],
  collapsed: false,
  notes: "",
});

const calcVolume = (exercises: SessionExercise[]): number =>
  exercises.reduce(
    (total, ex) =>
      total +
      ex.sets.reduce((s, set) => {
        if (!set.logged) return s;
        const w = parseFloat(set.weight) || 0;
        const r = parseFloat(set.reps) || 0;
        return s + w * r;
      }, 0),
    0,
  );

const calcTotalSets = (exercises: SessionExercise[]): number =>
  exercises.reduce((t, ex) => t + ex.sets.filter((s) => s.logged).length, 0);

// ─── Store Types ──────────────────────────────────────────────────────────────
interface WorkoutStore {
  // Library
  exercises: Exercise[];
  templates: WorkoutTemplate[];

  // Session
  activeSession: ActiveSession | null;

  // History
  completedWorkouts: CompletedWorkout[];

  // ── Library Actions ──────────────────────────────────────────────────────
  addCustomExercise: (data: {
    name: string;
    muscle: MuscleGroup;
    category: "Compound" | "Accessory";
  }) => Exercise;

  deleteCustomExercise: (id: string) => void;

  addTemplate: (name: string, exerciseIds: string[], color: string) => void;
  deleteTemplate: (id: string) => void;
  toggleTemplateFavorite: (id: string) => void;
  updateTemplateLastUsed: (id: string) => void;

  // ── Session Actions ──────────────────────────────────────────────────────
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

      // ── Library ────────────────────────────────────────────────────────
      addCustomExercise: (data) => {
        const newEx: Exercise = {
          id: `custom_${makeId()}`,
          name: data.name,
          muscle: data.muscle,
          category: data.category,
          color: MUSCLE_COLORS[data.muscle],
          custom: true,
        };
        set((s) => ({ exercises: [newEx, ...s.exercises] }));
        return newEx;
      },

      deleteCustomExercise: (id) =>
        set((s) => ({ exercises: s.exercises.filter((e) => e.id !== id) })),

      addTemplate: (name, exerciseIds, color) => {
        const t: WorkoutTemplate = {
          id: `tmpl_${makeId()}`,
          name,
          exerciseIds,
          color,
          estimatedDuration: `${exerciseIds.length * 8} min`,
          favorite: false,
          createdAt: Date.now(),
        };
        set((s) => ({ templates: [t, ...s.templates] }));
      },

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

      // ── Session ────────────────────────────────────────────────────────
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
        const sessionExercises = template.exerciseIds
          .map((eid) => exercises.find((e) => e.id === eid))
          .filter((e): e is Exercise => !!e)
          .map(makeSessionExercise);
        set({
          activeSession: {
            id: makeId(),
            templateId,
            name: template.name,
            startedAt: Date.now(),
            exercises: sessionExercises,
          },
        });
        get().updateTemplateLastUsed(templateId);
      },

      startRepeatSession: () => {
        const { completedWorkouts, exercises } = get();
        if (!completedWorkouts.length) return;
        const last = completedWorkouts[completedWorkouts.length - 1];
        const sessionExercises = last.exercises
          .map((se) => {
            const ex = exercises.find((e) => e.id === se.exerciseId);
            return ex ? makeSessionExercise(ex) : null;
          })
          .filter((e): e is SessionExercise => !!e);
        set({
          activeSession: {
            id: makeId(),
            templateId: last.templateId,
            name: last.name,
            startedAt: Date.now(),
            exercises: sessionExercises,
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
              makeSessionExercise(exercise),
            ],
          },
        });
      },

      removeExerciseFromSession: (exIndex) => {
        const { activeSession } = get();
        if (!activeSession) return;
        const updated = activeSession.exercises.filter((_, i) => i !== exIndex);
        set({ activeSession: { ...activeSession, exercises: updated } });
      },

      toggleExerciseCollapsed: (exIndex) => {
        const { activeSession } = get();
        if (!activeSession) return;
        const updated = activeSession.exercises.map((ex, i) =>
          i === exIndex ? { ...ex, collapsed: !ex.collapsed } : ex,
        );
        set({ activeSession: { ...activeSession, exercises: updated } });
      },

      updateExerciseNotes: (exIndex, notes) => {
        const { activeSession } = get();
        if (!activeSession) return;
        const updated = activeSession.exercises.map((ex, i) =>
          i === exIndex ? { ...ex, notes } : ex,
        );
        set({ activeSession: { ...activeSession, exercises: updated } });
      },

      addSet: (exIndex) => {
        const { activeSession } = get();
        if (!activeSession) return;
        const updated = activeSession.exercises.map((ex, i) =>
          i === exIndex ? { ...ex, sets: [...ex.sets, makeSet()] } : ex,
        );
        set({ activeSession: { ...activeSession, exercises: updated } });
      },

      deleteSet: (exIndex, setId) => {
        const { activeSession } = get();
        if (!activeSession) return;
        const updated = activeSession.exercises.map((ex, i) =>
          i === exIndex
            ? { ...ex, sets: ex.sets.filter((s) => s.id !== setId) }
            : ex,
        );
        set({ activeSession: { ...activeSession, exercises: updated } });
      },

      updateSet: (exIndex, setId, field, value) => {
        const { activeSession } = get();
        if (!activeSession) return;
        const updated = activeSession.exercises.map((ex, i) =>
          i === exIndex
            ? {
                ...ex,
                sets: ex.sets.map((s) =>
                  s.id === setId ? { ...s, [field]: value } : s,
                ),
              }
            : ex,
        );
        set({ activeSession: { ...activeSession, exercises: updated } });
      },

      logSet: (exIndex, setId) => {
        const { activeSession } = get();
        if (!activeSession) return;
        const updated = activeSession.exercises.map((ex, i) =>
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
        );
        set({ activeSession: { ...activeSession, exercises: updated } });
      },

      unlogSet: (exIndex, setId) => {
        const { activeSession } = get();
        if (!activeSession) return;
        const updated = activeSession.exercises.map((ex, i) =>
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
        );
        set({ activeSession: { ...activeSession, exercises: updated } });
      },
    }),
    {
      name: "workout-store",
      storage: createJSONStorage(() => AsyncStorage),
      // Only persist library and history, NOT activeSession
      // (session is re-stored on each action so persists naturally)
    },
  ),
);
