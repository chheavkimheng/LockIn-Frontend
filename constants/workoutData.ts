import { Exercise, MuscleGroup, WorkoutTemplate } from "../types/workout";

// ─── Category card colors (icon color = card color for exercises in that group) ─
export const MUSCLE_COLORS: Record<MuscleGroup, string> = {
  Chest: "#27AE60", // green
  Back: "#D35400", // dark orange
  Arms: "#C0392B", // dark red
  Shoulders: "#16A085", // teal
  Abs: "#2471A3", // blue
  Legs: "#7D3C98", // purple
};

// ─── 6 Workout Category Cards ─────────────────────────────────────────────────
// imageName → place your image at: assets/images/workout/categories/{imageName}.jpg
// Uncomment the require() in ExerciseCategoryCard.tsx once the image is added.
export interface WorkoutCategory {
  id: string;
  name: string;
  subtitle: string;
  color: string;
  imageName: string; // filename without extension
  muscle: MuscleGroup; // used to filter exercises
}

export const WORKOUT_CATEGORIES: WorkoutCategory[] = [
  {
    id: "chest",
    name: "CHEST WORKOUT",
    subtitle: "Classic Gym Workout",
    color: "#27AE60",
    imageName: "chest",
    muscle: "Chest",
  },
  {
    id: "back",
    name: "BACK WORKOUT",
    subtitle: "Classic Gym Workout",
    color: "#D35400",
    imageName: "back",
    muscle: "Back",
  },
  {
    id: "arms",
    name: "ARM WORKOUT",
    subtitle: "Classic Gym Workout",
    color: "#C0392B",
    imageName: "arms",
    muscle: "Arms",
  },
  {
    id: "shoulders",
    name: "SHOULDERS WORKOUT",
    subtitle: "Classic Gym Workout",
    color: "#16A085",
    imageName: "shoulders",
    muscle: "Shoulders",
  },
  {
    id: "abs",
    name: "ABS WORKOUT",
    subtitle: "Classic Gym Workout",
    color: "#2471A3",
    imageName: "abs",
    muscle: "Abs",
  },
  {
    id: "legs",
    name: "LEGS WORKOUT",
    subtitle: "Classic Gym Workout",
    color: "#7D3C98",
    imageName: "legs",
    muscle: "Legs",
  },
];

// ─── Helper ──────────────────────────────────────────────────────────────────
const ch = (
  id: string,
  name: string,
  cat: "Compound" | "Accessory",
): Exercise => ({
  id,
  name,
  muscle: "Chest",
  category: cat,
  color: "#27AE60",
  custom: false,
});
const bk = (
  id: string,
  name: string,
  cat: "Compound" | "Accessory",
): Exercise => ({
  id,
  name,
  muscle: "Back",
  category: cat,
  color: "#D35400",
  custom: false,
});
const ar = (
  id: string,
  name: string,
  cat: "Compound" | "Accessory",
): Exercise => ({
  id,
  name,
  muscle: "Arms",
  category: cat,
  color: "#C0392B",
  custom: false,
});
const sh = (
  id: string,
  name: string,
  cat: "Compound" | "Accessory",
): Exercise => ({
  id,
  name,
  muscle: "Shoulders",
  category: cat,
  color: "#16A085",
  custom: false,
});
const ab = (
  id: string,
  name: string,
  cat: "Compound" | "Accessory",
): Exercise => ({
  id,
  name,
  muscle: "Abs",
  category: cat,
  color: "#2471A3",
  custom: false,
});
const lg = (
  id: string,
  name: string,
  cat: "Compound" | "Accessory",
): Exercise => ({
  id,
  name,
  muscle: "Legs",
  category: cat,
  color: "#7D3C98",
  custom: false,
});

// ─── Full Exercise Library ────────────────────────────────────────────────────
// IDs starting with 'e' (e1–e22) are referenced by DEFAULT_TEMPLATES — do not remove them.

export const DEFAULT_EXERCISES: Exercise[] = [
  // ──────────── CHEST ────────────
  // Compound
  ch("e3", "Bench Press", "Compound"),
  ch("e6", "DB Bench Press", "Compound"),
  ch("c_inc_bb", "Incline Barbell Bench Press", "Compound"),
  ch("c_inc_db", "Incline DB Bench Press", "Compound"),
  ch("c_dec_bench", "Decline Bench Press", "Compound"),
  ch("c_mach_press", "Machine Chest Press", "Compound"),
  ch("c_smith", "Smith Machine Bench Press", "Compound"),
  ch("c_w_dips", "Weighted Dips", "Compound"),
  ch("e12", "Push-ups", "Compound"),
  ch("c_inc_push", "Incline Push-ups", "Compound"),
  ch("c_dec_push", "Decline Push-ups", "Compound"),
  // Accessory
  ch("c_db_fly", "Dumbbell Fly", "Accessory"),
  ch("e18", "Cable Fly", "Accessory"),
  ch("c_low_fly", "Low-to-High Cable Fly", "Accessory"),
  ch("c_high_fly", "High-to-Low Cable Fly", "Accessory"),
  ch("c_pec_deck", "Pec Deck", "Accessory"),
  ch("c_sa_fly", "Single-arm Cable Fly", "Accessory"),
  ch("c_squeeze", "Squeeze Press", "Accessory"),
  ch("c_hex", "Hex Press", "Accessory"),
  ch("c_band_fly", "Band Chest Fly", "Accessory"),
  ch("c_pullover", "Chest Pullover", "Accessory"),
  // Dips also shows in chest
  ch("e11", "Dips", "Compound"),

  // ──────────── BACK ────────────
  // Compound
  bk("e2", "Deadlift", "Compound"),
  bk("b_rdl", "Romanian Deadlift", "Compound"),
  bk("b_rack", "Rack Pull", "Compound"),
  bk("e10", "Pull-ups", "Compound"),
  bk("b_chinup", "Chin-up", "Compound"),
  bk("b_lat_pd", "Lat Pulldown", "Compound"),
  bk("e5", "Barbell Row", "Compound"),
  bk("b_pendlay", "Pendlay Row", "Compound"),
  bk("e7", "Dumbbell Row", "Compound"),
  bk("b_tbar", "T-bar Row", "Compound"),
  bk("b_cable_row", "Seated Cable Row", "Compound"),
  bk("b_chest_row", "Chest-supported Row", "Compound"),
  bk("b_mach_row", "Machine Row", "Compound"),
  bk("b_inv_row", "Inverted Row", "Compound"),
  bk("b_str_pd", "Straight-arm Pulldown", "Compound"),
  bk("b_gm", "Good Morning", "Compound"),
  // Accessory
  bk("e19", "Face Pull", "Accessory"),
  bk("b_rd_fly", "Rear Delt Cable Fly", "Accessory"),
  bk("b_cpull", "Cable Pullover", "Accessory"),
  bk("b_sa_lat", "Single-arm Lat Pulldown", "Accessory"),
  bk("b_lat_pray", "Lat Prayer Pulldown", "Accessory"),
  bk("b_str_cpd", "Straight-arm Cable Pulldown", "Accessory"),
  bk("b_rev_pec", "Reverse Pec Deck", "Accessory"),
  bk("b_back_ext", "Back Extension", "Accessory"),
  bk("b_hyper", "Hyperextension", "Accessory"),
  bk("b_bird_dog", "Bird Dog", "Accessory"),
  bk("b_superman", "Superman Hold", "Accessory"),

  // ──────────── ARMS (Biceps + Triceps + Forearms) ────────────
  // Biceps Compound
  ar("a_chinup", "Chin-up", "Compound"),
  ar("a_pullup", "Pull-up", "Compound"),
  ar("a_ub_row", "Underhand Barbell Row", "Compound"),
  ar("a_cg_row", "Close-grip Underhand Row", "Compound"),
  ar("a_cg_lat", "Close-grip Lat Pulldown", "Compound"),
  // Biceps Accessory
  ar("e13", "Bicep Curl", "Accessory"),
  ar("a_bb_curl", "Barbell Curl", "Accessory"),
  ar("a_ez_curl", "EZ-bar Curl", "Accessory"),
  ar("a_alt_curl", "Alternating DB Curl", "Accessory"),
  ar("a_hammer", "Hammer Curl", "Accessory"),
  ar("a_inc_curl", "Incline Dumbbell Curl", "Accessory"),
  ar("a_conc", "Concentration Curl", "Accessory"),
  ar("a_preacher", "Preacher Curl", "Accessory"),
  ar("a_cable_curl", "Cable Curl", "Accessory"),
  ar("a_spider", "Spider Curl", "Accessory"),
  ar("a_drag", "Drag Curl", "Accessory"),
  ar("a_rev_curl", "Reverse Curl", "Accessory"),
  // Triceps Compound
  ar("a_cg_bench", "Close-grip Bench Press", "Compound"),
  ar("a_tri_dips", "Dips (Triceps)", "Compound"),
  ar("a_dia_push", "Diamond Push-ups", "Compound"),
  ar("a_floor_pr", "Floor Press", "Compound"),
  // Triceps Accessory
  ar("e14", "Tricep Extension", "Accessory"),
  ar("a_tri_pd", "Triceps Pushdown", "Accessory"),
  ar("a_rope_pd", "Rope Pushdown", "Accessory"),
  ar("a_cable_oh", "Cable Overhead Extension", "Accessory"),
  ar("a_db_oh", "DB Overhead Extension", "Accessory"),
  ar("a_skull", "Skull Crushers", "Accessory"),
  ar("a_lying_tri", "Lying Triceps Extension", "Accessory"),
  ar("a_sa_cable", "Single-arm Cable Extension", "Accessory"),
  ar("a_kick", "Kickbacks", "Accessory"),
  ar("a_mach_tri", "Machine Triceps Extension", "Accessory"),
  ar("a_tate", "Tate Press", "Accessory"),
  // Forearms Accessory
  ar("a_wrist_c", "Wrist Curl", "Accessory"),
  ar("a_rev_wrist", "Reverse Wrist Curl", "Accessory"),
  ar("a_plate_p", "Plate Pinch", "Accessory"),
  ar("a_wrist_r", "Wrist Roller", "Accessory"),
  ar("a_dead_hang", "Dead Hang", "Accessory"),
  ar("a_towel_h", "Towel Hang", "Accessory"),

  // ──────────── SHOULDERS ────────────
  // Compound
  sh("e4", "Overhead Press", "Compound"),
  sh("e8", "DB Shoulder Press", "Compound"),
  sh("s_bb_press", "Barbell Shoulder Press", "Compound"),
  sh("s_arnold", "Arnold Press", "Compound"),
  sh("s_push_pr", "Push Press", "Compound"),
  sh("s_landmine", "Landmine Press", "Compound"),
  sh("s_hs_push", "Handstand Push-up", "Compound"),
  sh("s_pike", "Pike Push-up", "Compound"),
  // Accessory
  sh("e15", "Lateral Raise", "Accessory"),
  sh("s_front_r", "Dumbbell Front Raise", "Accessory"),
  sh("s_rd_fly", "Rear Delt Fly", "Accessory"),
  sh("s_cab_lat", "Cable Lateral Raise", "Accessory"),
  sh("s_cab_fr", "Cable Front Raise", "Accessory"),
  sh("s_cab_rd", "Cable Rear Delt Fly", "Accessory"),
  sh("s_mach_lat", "Machine Lateral Raise", "Accessory"),
  sh("s_rev_pec", "Reverse Pec Deck", "Accessory"),
  sh("s_upright", "Upright Row", "Accessory"),
  sh("s_cuban", "Cuban Press", "Accessory"),
  sh("s_face_pull", "Face Pull", "Accessory"),
  sh("s_scaption", "Scaption Raise", "Accessory"),

  // ──────────── ABS / CORE ────────────
  // Core (compound-style)
  ab("e22", "Hanging Leg Raise", "Compound"),
  ab("ab_hang_knee", "Hanging Knee Raise", "Compound"),
  ab("ab_toes_bar", "Toes-to-bar", "Compound"),
  ab("e21", "Ab Wheel Rollout", "Compound"),
  ab("ab_ball_roll", "Stability Ball Rollout", "Compound"),
  ab("e20", "Plank", "Compound"),
  ab("ab_side_pl", "Side Plank", "Compound"),
  ab("ab_dead_bug", "Dead Bug", "Compound"),
  ab("ab_mtn_cl", "Mountain Climber", "Compound"),
  ab("ab_v_up", "V-up", "Compound"),
  ab("ab_l_sit", "L-sit", "Compound"),
  ab("ab_cap_ch", "Captain's Chair Raise", "Compound"),
  // Accessory / isolation
  ab("ab_crunch", "Crunch", "Accessory"),
  ab("ab_cab_cr", "Cable Crunch", "Accessory"),
  ab("ab_mach_cr", "Machine Crunch", "Accessory"),
  ab("ab_rev_cr", "Reverse Crunch", "Accessory"),
  ab("ab_bic_cr", "Bicycle Crunch", "Accessory"),
  ab("ab_rus_tw", "Russian Twist", "Accessory"),
  ab("ab_heel_t", "Heel Touch", "Accessory"),
  ab("ab_leg_r", "Leg Raise on Floor", "Accessory"),
  ab("ab_flutter", "Flutter Kicks", "Accessory"),
  ab("ab_scissor", "Scissor Kicks", "Accessory"),
  ab("ab_hollow_h", "Hollow Hold", "Accessory"),
  ab("ab_hollow_r", "Hollow Rock", "Accessory"),
  ab("ab_bird_d", "Bird Dog", "Accessory"),
  ab("ab_pallof", "Pallof Press", "Accessory"),
  ab("ab_wood", "Woodchopper", "Accessory"),
  ab("ab_side_b", "Side Bend", "Accessory"),

  // ──────────── LEGS ────────────
  // Quads — Compound
  lg("e1", "Barbell Squat", "Compound"),
  lg("l_front_sq", "Front Squat", "Compound"),
  lg("l_gob_sq", "Goblet Squat", "Compound"),
  lg("l_hack_sq", "Hack Squat", "Compound"),
  lg("e16", "Leg Press", "Compound"),
  lg("l_split_sq", "Split Squat", "Compound"),
  lg("l_bul_sq", "Bulgarian Split Squat", "Compound"),
  lg("l_walk_lunge", "Walking Lunge", "Compound"),
  lg("e9", "Dumbbell Lunges", "Compound"),
  lg("l_rev_lunge", "Reverse Lunge", "Compound"),
  lg("l_step_up", "Step-up", "Compound"),
  lg("l_bb_lunge", "Barbell Lunge", "Compound"),
  // Quads — Accessory
  lg("l_leg_ext", "Leg Extension", "Accessory"),
  lg("l_sissy", "Sissy Squat", "Accessory"),
  lg("l_spanish", "Spanish Squat", "Accessory"),
  lg("l_tke", "Terminal Knee Extension", "Accessory"),
  lg("l_wall_sit", "Wall Sit", "Accessory"),
  // Hamstrings — Compound
  lg("e17", "Romanian Deadlift", "Compound"),
  lg("l_stiff_dl", "Stiff-leg Deadlift", "Compound"),
  lg("l_ghf", "Glute-ham Raise", "Compound"),
  lg("l_nordic", "Nordic Curl", "Compound"),
  lg("l_sl_rdl", "Single-leg RDL", "Compound"),
  // Hamstrings — Accessory
  lg("l_leg_curl", "Leg Curl", "Accessory"),
  lg("l_seat_curl", "Seated Leg Curl", "Accessory"),
  lg("l_lying_curl", "Lying Leg Curl", "Accessory"),
  lg("l_swb_curl", "Swiss Ball Ham Curl", "Accessory"),
  lg("l_slide_curl", "Slider Leg Curl", "Accessory"),
  lg("l_cable_curl", "Cable Leg Curl", "Accessory"),
  // Glutes — Compound
  lg("l_hip_thr", "Hip Thrust", "Compound"),
  lg("l_glute_br", "Glute Bridge", "Compound"),
  lg("l_sumo_dl", "Sumo Deadlift", "Compound"),
  // Glutes — Accessory
  lg("l_cab_kick", "Cable Kickback", "Accessory"),
  lg("l_gl_abd", "Glute Abduction Machine", "Accessory"),
  lg("l_frog_p", "Frog Pumps", "Accessory"),
  lg("l_clam", "Clamshell", "Accessory"),
  lg("l_donkey_k", "Donkey Kick", "Accessory"),
  // Calves — Accessory
  lg("l_stand_cr", "Standing Calf Raise", "Accessory"),
  lg("l_seat_cr", "Seated Calf Raise", "Accessory"),
  lg("l_sl_cr", "Single-leg Calf Raise", "Accessory"),
  lg("l_smith_cr", "Smith Machine Calf Raise", "Accessory"),
  lg("l_lp_cr", "Leg Press Calf Raise", "Accessory"),
  // Adductors / Abductors — Accessory
  lg("l_adm", "Adductor Machine", "Accessory"),
  lg("l_abm", "Abductor Machine", "Accessory"),
  lg("l_sumo_sq", "Sumo Squat", "Compound"),
  lg("l_side_lunge", "Side Lunge", "Compound"),
  lg("l_curtsy", "Curtsy Lunge", "Compound"),
  lg("l_band_walk", "Banded Lateral Walk", "Accessory"),
  lg("l_cop_plank", "Copenhagen Plank", "Accessory"),
];

// ─── Templates (exerciseIds must reference IDs in DEFAULT_EXERCISES) ─────────
export const DEFAULT_TEMPLATES: WorkoutTemplate[] = [
  {
    id: "t1",
    name: "Push Day A",
    exerciseIds: ["e3", "e4", "e6", "e15", "e14", "e18"],
    color: "#27AE60",
    estimatedDuration: "45 min",
    favorite: true,
    createdAt: Date.now(),
  },
  {
    id: "t2",
    name: "Pull Day A",
    exerciseIds: ["e2", "e5", "e10", "e7", "e13"],
    color: "#D35400",
    estimatedDuration: "40 min",
    favorite: true,
    createdAt: Date.now(),
  },
  {
    id: "t3",
    name: "Leg Day A",
    exerciseIds: ["e1", "e16", "e17", "e9", "e22"],
    color: "#7D3C98",
    estimatedDuration: "55 min",
    favorite: true,
    createdAt: Date.now(),
  },
  {
    id: "t4",
    name: "Core Blast",
    exerciseIds: ["e20", "e21", "e22", "e12"],
    color: "#2471A3",
    estimatedDuration: "25 min",
    favorite: true,
    createdAt: Date.now(),
  },
  {
    id: "t5",
    name: "Full Body",
    exerciseIds: ["e1", "e3", "e2", "e4", "e10", "e20", "e13", "e15"],
    color: "#16A085",
    estimatedDuration: "60 min",
    favorite: true,
    createdAt: Date.now(),
  },
  {
    id: "t6",
    name: "Upper Hyper",
    exerciseIds: ["e6", "e7", "e8", "e13", "e14", "e19"],
    color: "#C0392B",
    estimatedDuration: "50 min",
    favorite: false,
    createdAt: Date.now(),
  },
];

export const DEFAULT_REST_SECONDS = 90;
