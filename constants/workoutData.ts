import { Exercise, MuscleGroup, WorkoutTemplate } from "../types/workout";

export const MUSCLE_GROUPS: string[] = [
  "All",
  "Chest",
  "Back",
  "Legs",
  "Shoulders",
  "Arms",
  "Core",
];

export const MUSCLE_COLORS: Record<MuscleGroup, string> = {
  Chest: "#FF6B6B",
  Back: "#4ECDC4",
  Legs: "#FFD93D",
  Shoulders: "#C77DFF",
  Arms: "#FF9F1C",
  Core: "#74C69D",
};

// MaterialCommunityIcons icon names per muscle group
export const MUSCLE_ICONS: Record<MuscleGroup, string> = {
  Chest: "arm-flex",
  Back: "weight-lifter",
  Legs: "run-fast",
  Shoulders: "human",
  Arms: "dumbbell",
  Core: "human-handsup",
};

export const DEFAULT_EXERCISES: Exercise[] = [
  // Compound - Legs
  {
    id: "e1",
    name: "Barbell Squat",
    muscle: "Legs",
    category: "Compound",
    color: "#FFD93D",
    custom: false,
  },
  {
    id: "e16",
    name: "Leg Press",
    muscle: "Legs",
    category: "Compound",
    color: "#FFD93D",
    custom: false,
  },
  {
    id: "e17",
    name: "Romanian Deadlift",
    muscle: "Legs",
    category: "Compound",
    color: "#FFD93D",
    custom: false,
  },
  {
    id: "e9",
    name: "Dumbbell Lunges",
    muscle: "Legs",
    category: "Compound",
    color: "#FFD93D",
    custom: false,
  },
  // Compound - Back
  {
    id: "e2",
    name: "Deadlift",
    muscle: "Back",
    category: "Compound",
    color: "#4ECDC4",
    custom: false,
  },
  {
    id: "e5",
    name: "Barbell Row",
    muscle: "Back",
    category: "Compound",
    color: "#4ECDC4",
    custom: false,
  },
  {
    id: "e7",
    name: "Dumbbell Row",
    muscle: "Back",
    category: "Compound",
    color: "#4ECDC4",
    custom: false,
  },
  {
    id: "e10",
    name: "Pull-ups",
    muscle: "Back",
    category: "Compound",
    color: "#4ECDC4",
    custom: false,
  },
  // Compound - Chest
  {
    id: "e3",
    name: "Bench Press",
    muscle: "Chest",
    category: "Compound",
    color: "#FF6B6B",
    custom: false,
  },
  {
    id: "e6",
    name: "DB Bench Press",
    muscle: "Chest",
    category: "Compound",
    color: "#FF6B6B",
    custom: false,
  },
  {
    id: "e11",
    name: "Dips",
    muscle: "Chest",
    category: "Compound",
    color: "#FF6B6B",
    custom: false,
  },
  // Compound - Shoulders
  {
    id: "e4",
    name: "Overhead Press",
    muscle: "Shoulders",
    category: "Compound",
    color: "#C77DFF",
    custom: false,
  },
  {
    id: "e8",
    name: "DB Shoulder Press",
    muscle: "Shoulders",
    category: "Compound",
    color: "#C77DFF",
    custom: false,
  },
  // Accessory - Chest
  {
    id: "e12",
    name: "Push-ups",
    muscle: "Chest",
    category: "Accessory",
    color: "#FF6B6B",
    custom: false,
  },
  {
    id: "e18",
    name: "Cable Fly",
    muscle: "Chest",
    category: "Accessory",
    color: "#FF6B6B",
    custom: false,
  },
  // Accessory - Arms
  {
    id: "e13",
    name: "Bicep Curl",
    muscle: "Arms",
    category: "Accessory",
    color: "#FF9F1C",
    custom: false,
  },
  {
    id: "e14",
    name: "Tricep Extension",
    muscle: "Arms",
    category: "Accessory",
    color: "#FF9F1C",
    custom: false,
  },
  // Accessory - Shoulders
  {
    id: "e15",
    name: "Lateral Raise",
    muscle: "Shoulders",
    category: "Accessory",
    color: "#C77DFF",
    custom: false,
  },
  {
    id: "e19",
    name: "Face Pull",
    muscle: "Shoulders",
    category: "Accessory",
    color: "#C77DFF",
    custom: false,
  },
  // Accessory - Core
  {
    id: "e20",
    name: "Plank",
    muscle: "Core",
    category: "Accessory",
    color: "#74C69D",
    custom: false,
  },
  {
    id: "e21",
    name: "Ab Wheel Rollout",
    muscle: "Core",
    category: "Accessory",
    color: "#74C69D",
    custom: false,
  },
  {
    id: "e22",
    name: "Hanging Leg Raise",
    muscle: "Core",
    category: "Accessory",
    color: "#74C69D",
    custom: false,
  },
];

export const DEFAULT_TEMPLATES: WorkoutTemplate[] = [
  {
    id: "t1",
    name: "Push Day A",
    exerciseIds: ["e3", "e4", "e6", "e15", "e14", "e18"],
    color: "#FF6B6B",
    estimatedDuration: "45 min",
    favorite: true,
    createdAt: Date.now(),
  },
  {
    id: "t2",
    name: "Pull Day A",
    exerciseIds: ["e2", "e5", "e10", "e7", "e13"],
    color: "#4ECDC4",
    estimatedDuration: "40 min",
    favorite: true,
    createdAt: Date.now(),
  },
  {
    id: "t3",
    name: "Leg Day A",
    exerciseIds: ["e1", "e16", "e17", "e9", "e22"],
    color: "#FFD93D",
    estimatedDuration: "55 min",
    favorite: true,
    createdAt: Date.now(),
  },
  {
    id: "t4",
    name: "Core Blast",
    exerciseIds: ["e20", "e21", "e22", "e12"],
    color: "#74C69D",
    estimatedDuration: "25 min",
    favorite: true,
    createdAt: Date.now(),
  },
  {
    id: "t5",
    name: "Full Body",
    exerciseIds: ["e1", "e3", "e2", "e4", "e10", "e20", "e13", "e15"],
    color: "#C77DFF",
    estimatedDuration: "60 min",
    favorite: true,
    createdAt: Date.now(),
  },
  {
    id: "t6",
    name: "Upper Hyper",
    exerciseIds: ["e6", "e7", "e8", "e13", "e14", "e19"],
    color: "#FF9F1C",
    estimatedDuration: "50 min",
    favorite: false,
    createdAt: Date.now(),
  },
];

export const DEFAULT_REST_SECONDS = 90;
