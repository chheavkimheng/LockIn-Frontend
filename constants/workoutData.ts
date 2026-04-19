import {
  Equipment,
  Exercise,
  ExerciseCategory,
  MuscleGroup,
  WorkoutTemplate,
} from "../types/workout";

// ─── Muscle group card colors ─────────────────────────────────────────────────
export const MUSCLE_COLORS: Record<MuscleGroup, string> = {
  Chest: "#27AE60",
  Back: "#D35400",
  Arms: "#C0392B",
  Shoulders: "#16A085",
  Core: "#2471A3",
  Legs: "#7D3C98",
  "Full Body": "#B7950B",
};

// ─── Muscle Group Card (renamed from WorkoutCategory) ─────────────────────────
export interface MuscleGroupCard {
  id: string;
  name: string;
  subtitle: string;
  color: string;
  imageName: string;
  muscle: MuscleGroup;
}

export const MUSCLE_GROUPS: MuscleGroupCard[] = [
  {
    id: "chest",
    name: "CHEST",
    subtitle: "Push · Pecs · Front Delts",
    color: "#27AE60",
    imageName: "chest",
    muscle: "Chest",
  },
  {
    id: "back",
    name: "BACK",
    subtitle: "Pull · Lats · Rhomboids",
    color: "#D35400",
    imageName: "back",
    muscle: "Back",
  },
  {
    id: "arms",
    name: "ARMS",
    subtitle: "Biceps · Triceps · Forearms",
    color: "#C0392B",
    imageName: "arms",
    muscle: "Arms",
  },
  {
    id: "shoulders",
    name: "SHOULDERS",
    subtitle: "Delts · Traps · Rotators",
    color: "#16A085",
    imageName: "shoulders",
    muscle: "Shoulders",
  },
  {
    id: "core",
    name: "CORE",
    subtitle: "Abs · Obliques · Stability",
    color: "#2471A3",
    imageName: "core",
    muscle: "Core",
  },
  {
    id: "legs",
    name: "LEGS",
    subtitle: "Quads · Hams · Glutes",
    color: "#7D3C98",
    imageName: "legs",
    muscle: "Legs",
  },
  {
    id: "fullbody",
    name: "FULL BODY",
    subtitle: "Compound · Multi-joint",
    color: "#B7950B",
    imageName: "fullbody",
    muscle: "Full Body",
  },
];

// ─── Exercise detail data ─────────────────────────────────────────────────────
export interface ExerciseDetail {
  steps: string[];
  tips: string[];
  primaryMuscles?: string[];
  secondaryMuscles?: string[];
}

export const EXERCISE_INSTRUCTIONS: Record<string, ExerciseDetail> = {
  // ══════════════════════════════════════════════════════════════
  // CHEST
  // ══════════════════════════════════════════════════════════════
  ch1: {
    steps: [
      "Lie flat on the bench, feet firm on the floor. Grip the bar slightly wider than shoulder-width.",
      "Unrack and hold the bar directly over your chest with arms fully extended.",
      "Lower the bar in a controlled arc to your mid-chest, elbows at 45–75° from your torso.",
      "Touch lightly without bouncing, then press back to the start and lock out.",
    ],
    tips: [
      "Keep shoulder blades pinched together and pressed into the bench throughout.",
      "Maintain a natural arch in your lower back — avoid excessive bridging.",
      "Drive your feet into the floor to create full-body tightness.",
    ],
    primaryMuscles: ["Pectoralis Major"],
    secondaryMuscles: ["Anterior Deltoid", "Triceps"],
  },
  ch2: {
    steps: [
      "Sit on a bench holding a dumbbell in each hand on your thighs. Lie back and press them overhead.",
      "Lower both dumbbells in a controlled arc until your upper arms are parallel to the floor.",
      "Press back up, bringing dumbbells close together at the top without touching.",
      "Squeeze your chest hard at the peak of each rep.",
    ],
    tips: [
      "Keep a slight bend in your elbows — never fully lock them out aggressively.",
      "Dumbbells allow a greater range of motion; use it for a deeper stretch.",
      "Control the lowering phase — 2–3 seconds down is ideal.",
    ],
    primaryMuscles: ["Pectoralis Major"],
    secondaryMuscles: ["Anterior Deltoid", "Triceps"],
  },
  ch3: {
    steps: [
      "Set the bench to a 30–45° incline. Grip the bar slightly wider than shoulder-width.",
      "Unrack and hold the bar above your upper chest with arms extended.",
      "Lower the bar slowly to your upper chest (clavicle area), keeping elbows at roughly 60°.",
      "Press the bar back up, focusing on squeezing the upper chest.",
    ],
    tips: [
      "A lower incline (30°) hits more chest; steeper (45°) shifts load to front delts.",
      "Keep your wrists stacked over your elbows to protect the joint.",
      "Retract your shoulder blades firmly before you unrack.",
    ],
    primaryMuscles: ["Upper Pectoralis Major"],
    secondaryMuscles: ["Anterior Deltoid", "Triceps"],
  },
  ch4: {
    steps: [
      "Set the bench to a 15–30° decline. Secure your legs under the foot pads.",
      "Grip the bar slightly wider than shoulder-width and unrack it over your lower chest.",
      "Lower the bar to the lower portion of your chest in a controlled manner.",
      "Press back up focusing on squeezing the lower pecs.",
    ],
    tips: [
      "Decline benching reduces shoulder strain — keep the angle moderate.",
      "Your elbows should track slightly closer to your torso than on flat bench.",
      "Keep your core braced and glutes on the pad throughout.",
    ],
    primaryMuscles: ["Lower Pectoralis Major"],
    secondaryMuscles: ["Triceps", "Anterior Deltoid"],
  },
  ch5: {
    steps: [
      "Start in a high plank — hands directly under shoulders, body in a straight line.",
      "Lower your chest toward the floor by bending your elbows at roughly 45° from your torso.",
      "Stop when your chest nearly touches the floor or your upper arm is parallel to the ground.",
      "Push through your palms to return to the start position, fully extending your arms.",
    ],
    tips: [
      "Keep your core tight and hips level — don't let them sag or pike up.",
      "Wide hands hit more chest; closer hands emphasize triceps.",
      "Elevating your feet increases upper-chest activation.",
    ],
    primaryMuscles: ["Pectoralis Major"],
    secondaryMuscles: ["Triceps", "Anterior Deltoid", "Core"],
  },
  ch6: {
    steps: [
      "Grip parallel bars with arms fully extended, torso leaning forward 15–30°.",
      "Lower your body by bending your elbows until you feel a good chest stretch.",
      "Stop when your upper arms are parallel to the floor or slightly below.",
      "Press back up to the starting position, squeezing your chest at the top.",
    ],
    tips: [
      "Leaning forward is key — upright dips shift the work to triceps.",
      "Control the descent; too fast increases injury risk at the shoulder.",
      "Add weight with a dip belt once bodyweight becomes easy.",
    ],
    primaryMuscles: ["Pectoralis Major", "Lower Chest"],
    secondaryMuscles: ["Triceps", "Anterior Deltoid"],
  },
  ch7: {
    steps: [
      "Lie flat, dumbbells held above your chest with a slight elbow bend, palms facing each other.",
      "Lower the dumbbells out to the sides in a wide arc, feeling a stretch across your chest.",
      "Stop when your upper arms are roughly parallel to the floor.",
      "Reverse the arc, squeezing your chest to bring the dumbbells back to the top.",
    ],
    tips: [
      "Think of hugging a big tree — lead with your elbows, not your hands.",
      "Never lock your elbows; the bend protects the joint under load.",
      "This is a stretch-focused move — lighter weight with full range beats heavy partials.",
    ],
    primaryMuscles: ["Pectoralis Major"],
    secondaryMuscles: ["Anterior Deltoid", "Biceps (long head)"],
  },
  ch8: {
    steps: [
      "Set both pulleys to the same height (high, mid, or low for different angles). Stand centered.",
      "Hold a handle in each hand, step forward, and lean slightly forward at the hips.",
      "Bring both handles together in front of your chest in a wide arc.",
      "Hold the contraction briefly, then return under control to the start.",
    ],
    tips: [
      "High-to-low targets lower chest; low-to-high targets upper chest; mid hits the middle.",
      "Keep your elbows slightly bent and fixed — don't change that angle during the rep.",
      "Cable tension stays constant throughout the movement unlike dumbbells.",
    ],
    primaryMuscles: ["Pectoralis Major"],
    secondaryMuscles: ["Anterior Deltoid"],
  },
  ch9: {
    steps: [
      "Adjust the seat so the handles align with the middle of your chest.",
      "Grip the handles with your elbows bent and upper arms parallel to the floor.",
      "Squeeze your chest to bring the pads or handles together in front of you.",
      "Pause at peak contraction, then slowly return to the starting position.",
    ],
    tips: [
      "Focus on squeezing the chest — avoid using momentum or jerking.",
      "Keep your back flat against the pad throughout the movement.",
      "Great finisher; the fixed path allows you to focus entirely on contraction.",
    ],
    primaryMuscles: ["Pectoralis Major"],
    secondaryMuscles: ["Anterior Deltoid"],
  },
  ch10: {
    steps: [
      "Lie flat on a bench, holding a dumbbell with both hands directly above your chest, arms extended.",
      "Lower the weight in a wide arc behind your head, keeping a slight elbow bend.",
      "Stop when you feel a deep stretch across your chest and lats.",
      "Reverse the arc, pulling the dumbbell back over your chest using chest and lat strength.",
    ],
    tips: [
      "Breathe in as you lower; exhale as you pull back up.",
      "Keep the elbow angle fixed throughout — this is an arc, not a press.",
      "Stretches both the chest and the lats simultaneously — a unique dual benefit.",
    ],
    primaryMuscles: ["Pectoralis Major", "Serratus Anterior"],
    secondaryMuscles: ["Latissimus Dorsi", "Triceps"],
  },

  // ══════════════════════════════════════════════════════════════
  // BACK
  // ══════════════════════════════════════════════════════════════
  bk1: {
    steps: [
      "Hang from a pull-up bar with an overhand grip slightly wider than shoulder-width.",
      "Depress and retract your shoulder blades before initiating the pull.",
      "Pull your chest toward the bar by driving your elbows down and back.",
      "Lower yourself under control until your arms are fully extended.",
    ],
    tips: [
      "Avoid kipping — strict pull-ups build far more back strength.",
      "Imagine bending the bar in half to engage your lats from the start.",
      "If you can't do full reps, use a band or a lat pulldown to build up.",
    ],
    primaryMuscles: ["Latissimus Dorsi"],
    secondaryMuscles: ["Biceps", "Rear Deltoid", "Rhomboids"],
  },
  bk2: {
    steps: [
      "Hang from a bar with an underhand (supinated) grip at shoulder width.",
      "Retract your shoulder blades and pull your chin up and over the bar.",
      "Focus on driving your elbows down toward your hips.",
      "Lower slowly and under control until arms are fully extended.",
    ],
    tips: [
      "Supinated grip shifts more load onto the biceps versus pull-ups.",
      "Full range of motion matters — don't cut the descent short.",
      "Squeeze your biceps and lats at the top of every rep.",
    ],
    primaryMuscles: ["Latissimus Dorsi", "Biceps Brachii"],
    secondaryMuscles: ["Rear Deltoid", "Teres Major"],
  },
  bk3: {
    steps: [
      "Sit at the cable station, knees under the pad, arms extended overhead gripping the bar.",
      "Retract your shoulder blades, then pull the bar down to your upper chest.",
      "Keep your torso upright or with a slight lean back — no more than 20°.",
      "Return the bar slowly to the top, fully extending your arms and feeling a lat stretch.",
    ],
    tips: [
      "Drive your elbows toward your hips, not just down — this maximizes lat engagement.",
      "Avoid using momentum; the bar should move at a controlled tempo.",
      "A wide grip emphasizes the outer lats; a closer underhand grip also hits biceps.",
    ],
    primaryMuscles: ["Latissimus Dorsi"],
    secondaryMuscles: ["Biceps", "Rear Deltoid", "Teres Major"],
  },
  bk4: {
    steps: [
      "Stand over a barbell with a hip-width stance, hinge at the hips and grip the bar just outside your legs.",
      "Keep your chest up, spine neutral, and pull the bar toward your lower ribs.",
      "Lead with your elbows and retract your shoulder blades at the top.",
      "Lower the bar under control back to the start with a hip hinge.",
    ],
    tips: [
      "Maintain a neutral spine throughout — rounding under load risks injury.",
      "Brace your core hard before each rep as you would in a deadlift.",
      "Overhand grip targets rhomboids; underhand shifts load to the lower lats and biceps.",
    ],
    primaryMuscles: ["Latissimus Dorsi", "Rhomboids"],
    secondaryMuscles: ["Biceps", "Rear Deltoid", "Erector Spinae"],
  },
  bk5: {
    steps: [
      "Place one knee and same-side hand on a bench. Hold a dumbbell in the opposite hand.",
      "Let the arm hang straight down, keeping your back flat and parallel to the floor.",
      "Pull the dumbbell up toward your hip, leading with your elbow.",
      "Lower the dumbbell back down with a full stretch at the bottom.",
    ],
    tips: [
      "Keep your working shoulder square — don't rotate your torso to pull more weight.",
      "Drive the elbow back past your torso for maximum lat contraction.",
      "Full stretch at the bottom is as important as the contraction at the top.",
    ],
    primaryMuscles: ["Latissimus Dorsi", "Rhomboids"],
    secondaryMuscles: ["Biceps", "Rear Deltoid"],
  },
  bk6: {
    steps: [
      "Sit at the cable row station with feet on the pads and knees slightly bent.",
      "Grip the handle, sit tall, and pull the handle toward your lower abs.",
      "Squeeze your shoulder blades together at the end of the pull.",
      "Return the handle slowly, allowing your shoulder blades to protract and lats to stretch.",
    ],
    tips: [
      "Keep your torso upright — avoid leaning back excessively to use momentum.",
      "A neutral spine and braced core protect your lower back.",
      "Pause for one second at the peak contraction to improve mind-muscle connection.",
    ],
    primaryMuscles: ["Latissimus Dorsi", "Rhomboids", "Middle Trapezius"],
    secondaryMuscles: ["Biceps", "Rear Deltoid"],
  },
  bk7: {
    steps: [
      "Load a T-bar row machine or landmine attachment. Straddle the bar and hinge forward at the hips.",
      "Grip the handles with both hands, keeping your chest up and back neutral.",
      "Row the weight toward your chest, driving your elbows back and squeezing your shoulder blades.",
      "Lower the weight under control to full arm extension.",
    ],
    tips: [
      "A closer grip targets the middle back and traps; wider grip hits the lats more.",
      "Keep your hips back and chest up — don't let your torso become vertical.",
      "Great mid-back builder; the angle puts less stress on the lower back than barbell rows.",
    ],
    primaryMuscles: ["Latissimus Dorsi", "Rhomboids", "Middle Trapezius"],
    secondaryMuscles: ["Biceps", "Rear Deltoid"],
  },
  bk8: {
    steps: [
      "Stand at a cable stack with the pulley set at the top. Use a straight bar or rope.",
      "Grip the bar with both hands and step back so your arms are fully extended overhead.",
      "Keep your arms straight and pull the bar down toward your thighs in an arc.",
      "Hold the contraction at the bottom, then slowly return to the start.",
    ],
    tips: [
      "Your arms must stay straight throughout — this is not a row.",
      "Lean slightly forward to increase the range of motion.",
      "Excellent lat isolation that doesn't fatigue the biceps.",
    ],
    primaryMuscles: ["Latissimus Dorsi", "Teres Major"],
    secondaryMuscles: ["Triceps (long head)", "Posterior Deltoid"],
  },
  bk9: {
    steps: [
      "Attach a rope to a cable pulley set at face height. Stand back and grip the rope with both hands.",
      "Pull the rope toward your face, spreading the ends apart as it reaches your ears.",
      "Squeeze your rear delts and upper back at peak contraction.",
      "Return the rope slowly with control, maintaining a slight tension.",
    ],
    tips: [
      "External rotation at the end of the pull is key — pull the ends of the rope apart.",
      "Keep your core tight and avoid leaning back to use momentum.",
      "Light weight and high reps work best; this is a corrective and health movement.",
    ],
    primaryMuscles: ["Posterior Deltoid", "Infraspinatus", "Rhomboids"],
    secondaryMuscles: ["Middle Trapezius", "External Rotators"],
  },
  bk10: {
    steps: [
      "Sit at a pec deck machine and face away from the pad (or use a rear delt setting).",
      "Grip the handles with your arms extended forward at shoulder height.",
      "Squeeze your rear delts and rhomboids to pull the handles back in a wide arc.",
      "Return slowly to the start, feeling the stretch in your rear delts.",
    ],
    tips: [
      "Keep your head neutral — don't jut your chin forward.",
      "Elbows should stay at shoulder height throughout the movement.",
      "Lighter weight with full range of motion beats heavy partials for rear delts.",
    ],
    primaryMuscles: ["Posterior Deltoid", "Rhomboids"],
    secondaryMuscles: ["Infraspinatus", "Middle Trapezius"],
  },

  // ══════════════════════════════════════════════════════════════
  // LEGS
  // ══════════════════════════════════════════════════════════════
  lg1: {
    steps: [
      "Stand with the bar across your upper traps (high bar) or rear delts (low bar), feet shoulder-width apart.",
      "Brace your core, take a big breath, and unrack the bar.",
      "Squat down by pushing your knees out and hips back, keeping your chest up.",
      "Drive through your heels to stand, extending your hips and knees together.",
    ],
    tips: [
      "Keep the bar path vertical over your mid-foot throughout the lift.",
      "Knees should track over your toes — don't let them cave inward.",
      "Depth matters: aim for at least parallel for full quad and glute development.",
    ],
    primaryMuscles: ["Quadriceps", "Gluteus Maximus"],
    secondaryMuscles: ["Hamstrings", "Adductors", "Erector Spinae"],
  },
  lg2: {
    steps: [
      "Hold the bar in a clean grip (fingertips) or cross-arm style across the front of your shoulders.",
      "Stand with feet shoulder-width, toes slightly out, core braced.",
      "Squat down keeping your torso as upright as possible.",
      "Drive through the floor to stand, keeping elbows high throughout.",
    ],
    tips: [
      "An upright torso is the goal — front squats demand ankle and thoracic mobility.",
      "If wrists are sore with a clean grip, use the cross-arm grip instead.",
      "Front squats hit the quads harder than back squats due to the upright position.",
    ],
    primaryMuscles: ["Quadriceps"],
    secondaryMuscles: ["Gluteus Maximus", "Erector Spinae", "Core"],
  },
  lg3: {
    steps: [
      "Hold a dumbbell or kettlebell vertically at chest height with both hands.",
      "Stand with feet shoulder-width and toes turned slightly out.",
      "Squat down, keeping the weight at your chest and your torso upright.",
      "Drive through your heels to return to standing.",
    ],
    tips: [
      "The counterbalance of the weight in front helps you sit deeper.",
      "Great for beginners to learn squat mechanics before loading a barbell.",
      "Keep your heels on the floor — elevating them on plates can help if needed.",
    ],
    primaryMuscles: ["Quadriceps", "Gluteus Maximus"],
    secondaryMuscles: ["Hamstrings", "Core"],
  },
  lg4: {
    steps: [
      "Sit in the leg press machine with your back and head against the pad.",
      "Place feet shoulder-width apart at a comfortable height on the platform.",
      "Release the safety handles and lower the platform by bending your knees to 90°.",
      "Push the platform away by extending your legs, stopping just short of locking out.",
    ],
    tips: [
      "Avoid locking out completely at the top — keep tension on the quads.",
      "Higher foot placement emphasizes hamstrings and glutes; lower placement hits quads more.",
      "Don't let your lower back round off the pad at the bottom of the rep.",
    ],
    primaryMuscles: ["Quadriceps", "Gluteus Maximus"],
    secondaryMuscles: ["Hamstrings", "Adductors"],
  },
  lg5: {
    steps: [
      "Stand holding a barbell at hip level with an overhand grip, feet hip-width apart.",
      "Hinge at the hips, pushing them back while lowering the bar along your thighs.",
      "Keep your back flat and the bar close to your body as you lower to mid-shin.",
      "Drive your hips forward to return to standing, squeezing your glutes at the top.",
    ],
    tips: [
      "This is a hip hinge, not a squat — your knees should have only a slight bend.",
      "Feel the hamstrings load and stretch as you lower — don't go past your flexibility.",
      "Keep the bar close to your shins and thighs throughout for better mechanics.",
    ],
    primaryMuscles: ["Hamstrings", "Gluteus Maximus"],
    secondaryMuscles: ["Adductors", "Erector Spinae"],
  },
  lg6: {
    steps: [
      "Sit in the leg extension machine with your back flat and shins against the pad.",
      "Adjust the seat so your knees align with the machine's pivot point.",
      "Extend your legs by contracting your quads until they are nearly straight.",
      "Lower the weight slowly back to the starting position.",
    ],
    tips: [
      "Don't slam the weight at the top — control the full range.",
      "Toes pointed slightly inward targets the inner quad; outward hits the outer sweep.",
      "Pause at the top for one second to maximize quad contraction.",
    ],
    primaryMuscles: ["Quadriceps"],
    secondaryMuscles: [],
  },
  lg7: {
    steps: [
      "Lie face down on a leg curl machine with the pad just above your heels.",
      "Curl your heels toward your glutes by contracting your hamstrings.",
      "Pause briefly at the top when your hamstrings are fully contracted.",
      "Lower the weight slowly under control back to the start.",
    ],
    tips: [
      "Keep your hips pressed into the pad — don't let them rise.",
      "Pointing toes slightly will target the outer hamstring more.",
      "Full range of motion is critical here — don't use partials.",
    ],
    primaryMuscles: ["Hamstrings"],
    secondaryMuscles: ["Gastrocnemius"],
  },
  lg8: {
    steps: [
      "Sit with your upper back against a bench, a barbell across your hips, feet flat on the floor.",
      "Drive through your heels and squeeze your glutes to lift your hips toward the ceiling.",
      "At the top, your torso should be parallel to the floor with a full glute squeeze.",
      "Lower your hips back down under control and repeat.",
    ],
    tips: [
      "Use a pad or towel to cushion the bar on your hips.",
      "Tuck your chin slightly to avoid hyperextending your neck.",
      "Foot position changes the emphasis — closer hits quads; farther back hits glutes more.",
    ],
    primaryMuscles: ["Gluteus Maximus"],
    secondaryMuscles: ["Hamstrings", "Adductors"],
  },
  lg9: {
    steps: [
      "Stand on the edge of a step or calf raise platform, heels hanging off the edge.",
      "Lower your heels as far as comfortable to get a full stretch in the calves.",
      "Rise up onto your toes as high as possible, squeezing your calves at the top.",
      "Lower back down slowly to the bottom stretch position.",
    ],
    tips: [
      "Full range of motion — stretch at the bottom, full contraction at the top.",
      "Slow, controlled reps beat bouncing; the calves respond well to time under tension.",
      "Single-leg variation increases difficulty and addresses imbalances.",
    ],
    primaryMuscles: ["Gastrocnemius", "Soleus"],
    secondaryMuscles: [],
  },
  lg10: {
    steps: [
      "Stand facing away from a bench, place one foot behind you on the pad.",
      "Hold dumbbells at your sides and lower your back knee toward the floor.",
      "Keep your front shin as vertical as possible and torso upright.",
      "Drive through your front heel to return to standing.",
    ],
    tips: [
      "Your front foot placement is key — too close causes knee to track over toes excessively.",
      "The rear foot is just a balance point; drive all force through the front leg.",
      "Keep the torso upright for more glute activation; lean forward for more quad.",
    ],
    primaryMuscles: ["Quadriceps", "Gluteus Maximus"],
    secondaryMuscles: ["Hamstrings", "Adductors"],
  },

  // ══════════════════════════════════════════════════════════════
  // SHOULDERS
  // ══════════════════════════════════════════════════════════════
  sh1: {
    steps: [
      "Stand or sit holding a barbell at shoulder height with an overhand grip.",
      "Brace your core and press the bar overhead in a slight backward arc around your face.",
      "Lock out at the top with the bar directly over your head and shoulders.",
      "Lower the bar back to shoulder height under control.",
    ],
    tips: [
      "Squeeze your glutes and brace your core to protect your lower back during the press.",
      "Don't flare your elbows excessively — keep them slightly in front of the bar.",
      "At the top, shrug slightly to elevate the scapula for a full range of motion.",
    ],
    primaryMuscles: ["Anterior Deltoid", "Medial Deltoid"],
    secondaryMuscles: ["Triceps", "Upper Trapezius", "Core"],
  },
  sh2: {
    steps: [
      "Sit on a bench with back support. Hold dumbbells at shoulder height, palms facing forward.",
      "Press both dumbbells overhead until your arms are fully extended.",
      "Lower them back to shoulder height in a controlled arc.",
      "Keep your core braced and avoid arching your lower back.",
    ],
    tips: [
      "Dumbbells allow a more natural pressing path versus a barbell.",
      "Don't lock out violently — maintain tension throughout the set.",
      "Keep the dumbbells slightly in front of your ears, not directly to the sides.",
    ],
    primaryMuscles: ["Anterior Deltoid", "Medial Deltoid"],
    secondaryMuscles: ["Triceps", "Upper Trapezius"],
  },
  sh3: {
    steps: [
      "Hold dumbbells at shoulder height, palms facing you (supinated start position).",
      "As you press up, rotate your wrists so that palms face forward at the top.",
      "Lower the dumbbells back to the start, rotating back to palms facing you.",
      "The rotation should be smooth and continuous through the full range.",
    ],
    tips: [
      "The rotation engages the front and lateral deltoids through a wider arc.",
      "Keep the movement smooth — don't rush the rotation.",
      "Goes great as a variation after regular DB presses to hit the shoulder from a new angle.",
    ],
    primaryMuscles: ["Anterior Deltoid", "Medial Deltoid"],
    secondaryMuscles: ["Triceps", "Rotator Cuff"],
  },
  sh4: {
    steps: [
      "Stand holding dumbbells at your sides with a slight elbow bend.",
      "Raise both arms out to the sides until they reach shoulder height.",
      "Pause at the top with your pinkies slightly higher than your thumbs.",
      "Lower the weights slowly back to your sides — don't let them drop.",
    ],
    tips: [
      "Tilt your pinky up slightly (like pouring water from a jug) to maximize medial delt activation.",
      "Keep a slight forward lean and bend in the elbow to reduce rotator cuff strain.",
      "The lowering phase is where much of the growth stimulus comes from — control it.",
    ],
    primaryMuscles: ["Medial Deltoid"],
    secondaryMuscles: ["Anterior Deltoid", "Supraspinatus"],
  },
  sh5: {
    steps: [
      "Stand holding dumbbells at your thighs, palms facing down.",
      "Raise both arms forward to shoulder height, keeping your arms nearly straight.",
      "Pause at the top and lower slowly back down.",
      "Avoid using momentum or shrugging your traps to initiate the movement.",
    ],
    tips: [
      "Keep the movement strict — front raises are easily done with momentum.",
      "Avoid going much higher than shoulder height to protect the rotator cuff.",
      "A cable version provides constant tension throughout the range of motion.",
    ],
    primaryMuscles: ["Anterior Deltoid"],
    secondaryMuscles: ["Medial Deltoid", "Clavicular Pectoralis"],
  },
  sh6: {
    steps: [
      "Sit or stand, holding dumbbells at shoulder height with palms facing each other.",
      "Hinge forward slightly at the hips so your torso is at about 45°.",
      "Raise the dumbbells out to your sides in a wide arc, squeezing your rear delts.",
      "Lower slowly back to the start.",
    ],
    tips: [
      "The forward lean is essential — upright position recruits traps instead of rear delts.",
      "Lead with your elbows rather than your hands for better rear delt engagement.",
      "Keep the movement slow and controlled; avoid swinging.",
    ],
    primaryMuscles: ["Posterior Deltoid"],
    secondaryMuscles: ["Rhomboids", "Middle Trapezius"],
  },
  sh7: {
    steps: [
      "Set a cable pulley to the lowest position. Stand side-on to the machine.",
      "Grip the handle with the far hand, arm at your side.",
      "Raise your arm out to the side to shoulder height, keeping a slight elbow bend.",
      "Lower the cable slowly back to your side.",
    ],
    tips: [
      "Cable provides resistance at the bottom of the movement where dumbbells are lightest.",
      "Keep your wrist, elbow, and shoulder aligned throughout the movement.",
      "Great for adding volume after dumbbell lateral raises.",
    ],
    primaryMuscles: ["Medial Deltoid"],
    secondaryMuscles: ["Anterior Deltoid", "Supraspinatus"],
  },
  sh8: {
    steps: [
      "Stand gripping a barbell (or dumbbells) with an overhand grip, hands close together.",
      "Pull the bar straight up along your body toward your chin, leading with your elbows.",
      "Raise until your elbows are at or slightly above shoulder height.",
      "Lower the bar slowly back to hip height.",
    ],
    tips: [
      "Controversial for shoulder health — use a wider grip and don't pull too high to reduce impingement risk.",
      "Keep the bar close to your body throughout the movement.",
      "Consider cable upright rows for a more shoulder-friendly alternative.",
    ],
    primaryMuscles: ["Medial Deltoid", "Upper Trapezius"],
    secondaryMuscles: ["Anterior Deltoid", "Biceps"],
  },
  sh9: {
    steps: [
      "Attach a rope to a cable pulley set at face height.",
      "Grip the rope with both hands, step back, and pull toward your face.",
      "As it reaches your face, spread the ends of the rope apart and externally rotate.",
      "Return slowly to the start with control.",
    ],
    tips: [
      "This exercise is as much a health movement as a strength one — prioritize form.",
      "External rotation at the end is the key part — don't skip it.",
      "Ideal at the end of a shoulder or back session to reinforce healthy shoulder mechanics.",
    ],
    primaryMuscles: ["Posterior Deltoid", "External Rotators"],
    secondaryMuscles: ["Rhomboids", "Middle Trapezius"],
  },
  sh10: {
    steps: [
      "Hold a barbell at shoulder height. Dip slightly at the knees.",
      "Use the leg drive to initiate the press, then push the bar overhead.",
      "Lock out the bar directly overhead with the bar over your heels.",
      "Lower the bar back to shoulders and repeat.",
    ],
    tips: [
      "The leg drive allows you to handle more weight than a strict press.",
      "Don't over-bend the knees — a small dip is enough to generate drive.",
      "Control the descent; the bar should return to shoulders, not bounce off.",
    ],
    primaryMuscles: ["Anterior Deltoid", "Medial Deltoid"],
    secondaryMuscles: ["Triceps", "Upper Trapezius", "Quadriceps"],
  },

  // ══════════════════════════════════════════════════════════════
  // ARMS
  // ══════════════════════════════════════════════════════════════
  ar1: {
    steps: [
      "Stand holding dumbbells at your sides, palms facing forward.",
      "Keeping your upper arms pinned to your sides, curl the dumbbells toward your shoulders.",
      "Squeeze your biceps hard at the top.",
      "Lower the weights slowly back down to full extension.",
    ],
    tips: [
      "Avoid swinging your torso — all movement should come from your elbows.",
      "Full extension at the bottom ensures the bicep is stretched and worked fully.",
      "Supinate (rotate palm up) as you curl for maximum bicep contraction.",
    ],
    primaryMuscles: ["Biceps Brachii"],
    secondaryMuscles: ["Brachialis", "Brachioradialis"],
  },
  ar2: {
    steps: [
      "Stand holding a barbell with an underhand grip at shoulder width.",
      "Pin your elbows to your sides and curl the bar up toward your shoulders.",
      "Squeeze at the top, then lower slowly back to full extension.",
      "Avoid leaning back or using momentum.",
    ],
    tips: [
      "The barbell allows heavier loading than dumbbells — great for progressive overload.",
      "A slightly wider grip hits the inner bicep; narrower hits the outer head.",
      "Wrist pain? Switch to an EZ-bar for a more comfortable wrist angle.",
    ],
    primaryMuscles: ["Biceps Brachii"],
    secondaryMuscles: ["Brachialis"],
  },
  ar3: {
    steps: [
      "Hold dumbbells at your sides with a neutral grip (palms facing your thighs).",
      "Curl both dumbbells up simultaneously while keeping the neutral grip.",
      "Squeeze at the top, then lower under control.",
      "Keep your elbows pinned and avoid any swinging.",
    ],
    tips: [
      "The neutral grip heavily recruits the brachialis, which pushes the bicep up visually.",
      "Also targets the brachioradialis, improving forearm thickness.",
      "Can be done alternating or simultaneously.",
    ],
    primaryMuscles: ["Brachialis", "Brachioradialis"],
    secondaryMuscles: ["Biceps Brachii"],
  },
  ar4: {
    steps: [
      "Sit at a preacher bench and rest your upper arms on the angled pad.",
      "Grip the bar with a supinated grip and curl it up toward your face.",
      "Squeeze at the top, then lower under complete control.",
      "Don't let the weight drop at the bottom — control the full stretch.",
    ],
    tips: [
      "The preacher bench removes any chance of cheating — perfect strict form.",
      "Focus on the lowering phase; the stretched position is where the most growth occurs.",
      "Don't fully lock out at the bottom as this places excessive stress on the bicep tendon.",
    ],
    primaryMuscles: ["Biceps Brachii (lower)"],
    secondaryMuscles: ["Brachialis"],
  },
  ar5: {
    steps: [
      "Stand at a cable station with a rope or bar attached to a high pulley.",
      "Grip the attachment and push it down toward your thighs by extending your elbows.",
      "Keep your upper arms pinned to your sides throughout.",
      "Return to the starting position slowly, maintaining constant cable tension.",
    ],
    tips: [
      "A rope attachment allows you to flare at the bottom for a stronger tricep contraction.",
      "Single-arm version addresses imbalances and improves mind-muscle connection.",
      "Keep your torso upright and avoid leaning forward to use body weight.",
    ],
    primaryMuscles: ["Triceps Brachii"],
    secondaryMuscles: [],
  },
  ar6: {
    steps: [
      "Lie flat on a bench holding a barbell overhead with a narrow overhand grip.",
      "Keep your upper arms vertical and lower the bar toward your forehead by bending your elbows.",
      "Stop just before the bar touches your forehead.",
      "Extend your elbows to press the bar back to the start.",
    ],
    tips: [
      "Keep your elbows pointing straight up throughout — don't let them flare.",
      "Slight angle of the bar path toward the back of your head can reduce elbow stress.",
      "An EZ-bar is more comfortable on the wrists for most people.",
    ],
    primaryMuscles: ["Triceps Brachii"],
    secondaryMuscles: [],
  },
  ar7: {
    steps: [
      "Hold a dumbbell with both hands above your head, arms fully extended.",
      "Lower the dumbbell behind your head by bending your elbows.",
      "Keep your elbows pointing straight up and close to your ears.",
      "Extend back to the starting position, squeezing your triceps at the top.",
    ],
    tips: [
      "The overhead position maximizes the stretch on the long head of the tricep.",
      "Keep your core braced to avoid arching the lower back.",
      "You can also do this seated or use a cable for constant tension.",
    ],
    primaryMuscles: ["Triceps Brachii (long head)"],
    secondaryMuscles: [],
  },
  ar8: {
    steps: [
      "Lie on a bench gripping a barbell with a narrow (6–10 inch) overhand grip.",
      "Lower the bar to your lower chest by bending your elbows.",
      "Keep your elbows tucked close to your torso as you descend.",
      "Press the bar back up by extending your elbows.",
    ],
    tips: [
      "Closer grip than a standard bench press — but not so close your wrists bend inward.",
      "Tucking your elbows is critical to keep the stress on the triceps.",
      "Your chest will assist, but the range of motion maximizes tricep activation.",
    ],
    primaryMuscles: ["Triceps Brachii"],
    secondaryMuscles: ["Pectoralis Major", "Anterior Deltoid"],
  },
  ar9: {
    steps: [
      "Grip parallel bars with arms fully extended. Keep your torso upright.",
      "Lower your body by bending your elbows until your upper arms are parallel to the floor.",
      "Keep elbows tucked close to your body throughout.",
      "Push back up to full extension, squeezing your triceps at the top.",
    ],
    tips: [
      "Keeping your torso upright (not leaning forward) keeps the focus on triceps.",
      "Don't go too deep if you have shoulder issues — just below parallel is sufficient.",
      "Add weight with a dip belt to continue making progress over time.",
    ],
    primaryMuscles: ["Triceps Brachii"],
    secondaryMuscles: ["Anterior Deltoid", "Pectoralis Major"],
  },
  ar10: {
    steps: [
      "Sit on a bench and place your elbow on the inside of your thigh for stability.",
      "Hold a dumbbell with a supinated grip and curl it up toward your shoulder.",
      "Squeeze your bicep hard at the top.",
      "Lower slowly back to full extension, resisting the weight on the way down.",
    ],
    tips: [
      "The braced position removes all cheating — pure bicep isolation.",
      "Great for finishing a bicep workout with a slow, focused pump.",
      "Don't rush; slow the rep down to 3 seconds up and 3 seconds down.",
    ],
    primaryMuscles: ["Biceps Brachii"],
    secondaryMuscles: ["Brachialis"],
  },

  // ══════════════════════════════════════════════════════════════
  // CORE
  // ══════════════════════════════════════════════════════════════
  co1: {
    steps: [
      "Start in a push-up position resting on your forearms, elbows under your shoulders.",
      "Keep your body in a straight line from head to heels.",
      "Squeeze your glutes, quads, and core simultaneously.",
      "Hold the position for the prescribed time, breathing normally.",
    ],
    tips: [
      "Don't let your hips sag or pike — the goal is a rigid, straight body.",
      "If you feel it in your lower back, your hips are too low — reset.",
      "Progress by increasing time, elevating feet, or adding weight on your back.",
    ],
    primaryMuscles: ["Rectus Abdominis", "Transverse Abdominis"],
    secondaryMuscles: ["Obliques", "Erector Spinae", "Glutes"],
  },
  co2: {
    steps: [
      "Hang from a pull-up bar with a grip wider than shoulder-width.",
      "Keeping your legs straight, raise them until your feet reach the bar or as high as possible.",
      "Control the descent — don't swing down.",
      "Initiate each rep from a dead hang to avoid momentum.",
    ],
    tips: [
      "If you can't do straight legs, start with hanging knee raises.",
      "Posterior tilt your pelvis at the top for maximum rectus abdominis contraction.",
      "The hanging position also decompresses your spine — a bonus benefit.",
    ],
    primaryMuscles: ["Rectus Abdominis", "Hip Flexors"],
    secondaryMuscles: ["Obliques", "Forearms"],
  },
  co3: {
    steps: [
      "Kneel on the floor gripping an ab wheel with both hands, arms extended down.",
      "Slowly roll the wheel forward, extending your body toward the floor.",
      "Go as far as you can while maintaining a tight core and neutral spine.",
      "Pull the wheel back by contracting your abs, returning to the start.",
    ],
    tips: [
      "Start with partial reps if you can't do the full range without lower back pain.",
      "The return phase is where most of the work occurs — don't rush it.",
      "Progress from kneeling to standing rollouts as you get stronger.",
    ],
    primaryMuscles: ["Rectus Abdominis", "Transverse Abdominis"],
    secondaryMuscles: ["Obliques", "Lats", "Serratus"],
  },
  co4: {
    steps: [
      "Sit on the floor (or a bench) with knees bent at 90° and feet off the ground.",
      "Hold a weight or medicine ball at chest level and lean back slightly.",
      "Rotate your torso to one side, then the other in a controlled motion.",
      "Keep your core engaged throughout and avoid using momentum.",
    ],
    tips: [
      "The further back you lean, the harder it is — find a challenging angle.",
      "Feet can be on the floor if needed; raise them to increase difficulty.",
      "Slow and controlled rotation beats fast swinging for oblique activation.",
    ],
    primaryMuscles: ["Obliques"],
    secondaryMuscles: ["Rectus Abdominis", "Hip Flexors"],
  },
  co5: {
    steps: [
      "Attach a rope to a high pulley. Kneel facing the cable stack.",
      "Hold the rope at the sides of your head and hinge forward at the waist.",
      "Crunch your elbows toward your knees by flexing your abs.",
      "Slowly return to the start under control.",
    ],
    tips: [
      "The cable provides constant tension throughout the crunch — better than floor crunches.",
      "The movement comes from your abs, not pulling your head down with your arms.",
      "Keep your hips fixed — all movement comes from your upper spine flexing.",
    ],
    primaryMuscles: ["Rectus Abdominis"],
    secondaryMuscles: ["Obliques"],
  },
  co6: {
    steps: [
      "Attach a handle to a cable at chest height. Stand sideways to the machine.",
      "Hold the handle with both hands extended in front of you at chest height.",
      "Press the handle away from your body, resisting the rotational pull.",
      "Hold for one second, then return slowly. Repeat all reps before switching sides.",
    ],
    tips: [
      "This is an anti-rotation exercise — the goal is NOT to rotate.",
      "Keep your feet wider than shoulder-width for stability.",
      "Extremely effective for building real-world core stability and preventing injury.",
    ],
    primaryMuscles: ["Transverse Abdominis", "Obliques"],
    secondaryMuscles: ["Rectus Abdominis", "Glutes"],
  },
  co7: {
    steps: [
      "Lie on your side propped up on one forearm, elbow below your shoulder.",
      "Stack your feet or stagger them for stability. Lift your hips off the floor.",
      "Form a straight line from head to feet, squeezing your obliques.",
      "Hold for the prescribed time, then switch sides.",
    ],
    tips: [
      "Don't let your hips sag — keep the straight body line throughout.",
      "Progress by raising your top leg or adding a hip dip variation.",
      "Side planks are one of the best anti-lateral flexion exercises available.",
    ],
    primaryMuscles: ["Obliques", "Quadratus Lumborum"],
    secondaryMuscles: ["Transverse Abdominis", "Glutes"],
  },
  co8: {
    steps: [
      "Lie on your back with arms extended overhead and legs raised to tabletop position.",
      "Brace your core to press your lower back into the floor.",
      "Extend one arm back and the opposite leg forward simultaneously, just above the floor.",
      "Return to center and repeat on the other side, keeping your lower back pressed down.",
    ],
    tips: [
      "The key is keeping your lower back flat — if it arches, don't lower the limbs as far.",
      "Move slowly and deliberately — this is a control exercise, not a speed exercise.",
      "Great for teaching core stability and anti-extension, especially for beginners.",
    ],
    primaryMuscles: ["Transverse Abdominis", "Rectus Abdominis"],
    secondaryMuscles: ["Erector Spinae", "Obliques"],
  },
  co9: {
    steps: [
      "Sit on parallel bars or hang from rings. Press down to lift your body off the ground.",
      "Raise your legs to hip height or higher, keeping them straight.",
      "Hold the position with your hips behind your hands and core tight.",
      "Hold for the prescribed time or as long as possible.",
    ],
    tips: [
      "The L-sit is an isometric hold — it requires both core strength and hip flexor endurance.",
      "Work up to it by tucking your knees first, then extending one leg at a time.",
      "Pressing the floor (or bars) down forcefully engages your triceps and lats to help hold.",
    ],
    primaryMuscles: ["Rectus Abdominis", "Hip Flexors"],
    secondaryMuscles: ["Triceps", "Shoulders", "Quadriceps"],
  },
  co10: {
    steps: [
      "Lie on your back with hands behind your head and knees bent at 90°.",
      "Lift your shoulders off the floor and bring one elbow toward the opposite knee.",
      "Simultaneously extend the other leg out straight, just off the floor.",
      "Alternate sides in a smooth, pedaling motion.",
    ],
    tips: [
      "Don't pull on your neck — your hands are just resting behind your head.",
      "The rotation is the key element — really twist through your torso.",
      "Keep your lower back slightly pressed into the floor to protect it.",
    ],
    primaryMuscles: ["Obliques", "Rectus Abdominis"],
    secondaryMuscles: ["Hip Flexors"],
  },

  // ══════════════════════════════════════════════════════════════
  // FULL BODY
  // ══════════════════════════════════════════════════════════════
  fb1: {
    steps: [
      "Stand with feet hip-width apart, bar over mid-foot. Hinge down and grip just outside your legs.",
      "Take a deep breath, brace your core and lats, and create tension before you pull.",
      "Push the floor away with your legs while keeping the bar close to your shins.",
      "Lock out by driving your hips forward and standing tall. Lower under control.",
    ],
    tips: [
      "The bar should trace a straight vertical path over your mid-foot throughout.",
      "Think 'push the floor away' not 'pull the bar up' — this cues better leg drive.",
      "Hips and shoulders should rise together — don't let hips shoot up early.",
    ],
    primaryMuscles: ["Hamstrings", "Gluteus Maximus", "Erector Spinae"],
    secondaryMuscles: ["Quadriceps", "Trapezius", "Lats"],
  },
  fb2: {
    steps: [
      "Stand with the bar across your upper traps, feet shoulder-width apart.",
      "Brace your core, take a deep breath, and unrack the bar.",
      "Squat down by pushing knees out and hips back, keeping chest up.",
      "Drive through your heels to stand, extending hips and knees simultaneously.",
    ],
    tips: [
      "Keep the bar path vertical over your mid-foot for efficient mechanics.",
      "Knees should track over toes — don't let them cave inward.",
      "Aim for at least parallel depth for full quad and glute development.",
    ],
    primaryMuscles: ["Quadriceps", "Gluteus Maximus"],
    secondaryMuscles: ["Hamstrings", "Adductors", "Erector Spinae"],
  },
  fb3: {
    steps: [
      "Hold a barbell at hip height, feet hip-width apart. Hinge at the hips.",
      "Lower the bar along your thighs, maintaining a flat back and slight knee bend.",
      "Stop at mid-shin or when you feel a strong hamstring stretch.",
      "Drive your hips forward and squeeze glutes to return to standing.",
    ],
    tips: [
      "This is a hip hinge, not a squat — minimal knee bend throughout.",
      "Keep the bar close to your body; it should almost drag your shins.",
      "Use straps if grip fails before your posterior chain is fatigued.",
    ],
    primaryMuscles: ["Hamstrings", "Gluteus Maximus"],
    secondaryMuscles: ["Erector Spinae", "Adductors"],
  },
  fb4: {
    steps: [
      "Stand with a barbell on your upper back. Feet shoulder-width apart.",
      "Hinge at the hips, pushing them back, while keeping the barbell on your back.",
      "Lower your torso until it is nearly parallel to the floor.",
      "Drive your hips forward to return to standing.",
    ],
    tips: [
      "Good mornings are a hip hinge — resist the urge to squat down.",
      "Keep the weight light and focus on the hamstring stretch and hip hinge pattern.",
      "Build up weight gradually; this puts significant stress on the lower back.",
    ],
    primaryMuscles: ["Hamstrings", "Erector Spinae"],
    secondaryMuscles: ["Gluteus Maximus", "Core"],
  },
  fb5: {
    steps: [
      "Sit with upper back against a bench, barbell across your hips with pad for comfort.",
      "Drive through your heels and squeeze glutes to bridge your hips up.",
      "At the top your torso should be parallel to the floor.",
      "Lower hips under control and repeat.",
    ],
    tips: [
      "Tuck your chin to keep your neck neutral throughout.",
      "Foot position changes emphasis — closer to hips hits quads; further back hits glutes.",
      "Pause at the top for one second to maximize glute contraction.",
    ],
    primaryMuscles: ["Gluteus Maximus"],
    secondaryMuscles: ["Hamstrings", "Adductors"],
  },
  fb6: {
    steps: [
      "Hold a barbell at shoulder height. Take a small dip at the knees.",
      "Explosively extend your legs and use that momentum to drive the bar overhead.",
      "Lock the bar out overhead with arms fully extended.",
      "Lower the bar to shoulders under control and repeat.",
    ],
    tips: [
      "The leg dip should be quick and shallow — a small drive, not a squat.",
      "The bar should travel in a straight line overhead.",
      "Push press bridges strength and power — great for athletic development.",
    ],
    primaryMuscles: ["Deltoids", "Triceps"],
    secondaryMuscles: ["Quadriceps", "Trapezius", "Core"],
  },
  fb7: {
    steps: [
      "Stand with feet wider than shoulder-width, toes pointed out at 45°.",
      "Bar is over mid-foot. Hinge down and grip the bar inside your legs.",
      "Push through the floor with a wider stance, keeping your chest up.",
      "Lock out at the top with hips forward. Lower under control.",
    ],
    tips: [
      "The wider stance engages the adductors and glutes more than conventional deadlift.",
      "Keep your chest up and torso more upright than in conventional style.",
      "Bar path is still straight vertical — grip inside the legs but bar stays over mid-foot.",
    ],
    primaryMuscles: ["Gluteus Maximus", "Adductors", "Hamstrings"],
    secondaryMuscles: ["Quadriceps", "Erector Spinae"],
  },
  fb8: {
    steps: [
      "Hold the bar in a clean grip at the front of your shoulders.",
      "Stand feet shoulder-width, toes slightly out, core braced.",
      "Squat down keeping your torso as upright as possible.",
      "Drive through the floor to stand, keeping elbows high.",
    ],
    tips: [
      "Upright torso is the primary goal — demands thoracic and ankle mobility.",
      "If wrists are sore, use the cross-arm grip.",
      "Front squats place more load on the quads due to the upright position.",
    ],
    primaryMuscles: ["Quadriceps"],
    secondaryMuscles: ["Gluteus Maximus", "Core", "Erector Spinae"],
  },
  fb9: {
    steps: [
      "Hold a barbell on your upper back or dumbbells at your sides.",
      "Step forward with one leg into a lunge position.",
      "Continue walking forward, stepping through into the next lunge on the opposite leg.",
      "Keep your torso upright and front knee aligned over your front foot.",
    ],
    tips: [
      "Step long enough so your front shin stays close to vertical.",
      "Keep your chest up throughout — don't look at the floor.",
      "Great for developing unilateral leg strength and hip flexor mobility.",
    ],
    primaryMuscles: ["Quadriceps", "Gluteus Maximus"],
    secondaryMuscles: ["Hamstrings", "Adductors", "Core"],
  },
  fb10: {
    steps: [
      "Place a barbell on your upper back. Stand with feet shoulder-width.",
      "Step forward with one foot into a long lunge stance.",
      "Lower your back knee toward the floor while keeping your front shin vertical.",
      "Push through your front heel to return to the start. Repeat each side.",
    ],
    tips: [
      "A longer step targets glutes more; shorter step hits quads more.",
      "Keep the torso upright throughout — don't lean forward.",
      "Alternate legs or do all reps on one side before switching.",
    ],
    primaryMuscles: ["Quadriceps", "Gluteus Maximus"],
    secondaryMuscles: ["Hamstrings", "Adductors"],
  },
};

// ─── Helper builders ──────────────────────────────────────────────────────────
const ex = (
  id: string,
  name: string,
  muscle: MuscleGroup,
  category: ExerciseCategory,
  equipment: Equipment,
): Exercise => ({
  id,
  name,
  muscle,
  category,
  equipment,
  color: MUSCLE_COLORS[muscle],
  custom: false,
});

// ─── 70 Default Exercises (10 per muscle group) ───────────────────────────────
export const DEFAULT_EXERCISES: Exercise[] = [
  // ──────────── CHEST ────────────
  ex("ch1", "Bench Press", "Chest", "Compound", "Barbell"),
  ex("ch2", "DB Bench Press", "Chest", "Compound", "Dumbbell"),
  ex("ch3", "Incline Barbell Bench", "Chest", "Compound", "Barbell"),
  ex("ch4", "Decline Bench Press", "Chest", "Compound", "Barbell"),
  ex("ch5", "Push-ups", "Chest", "Bodyweight", "Bodyweight"),
  ex("ch6", "Dips", "Chest", "Bodyweight", "Bodyweight"),
  ex("ch7", "Dumbbell Fly", "Chest", "Isolation", "Dumbbell"),
  ex("ch8", "Cable Fly", "Chest", "Isolation", "Cable"),
  ex("ch9", "Pec Deck", "Chest", "Isolation", "Machine"),
  ex("ch10", "Chest Pullover", "Chest", "Isolation", "Dumbbell"),

  // ──────────── BACK ────────────
  ex("bk1", "Pull-ups", "Back", "Bodyweight", "Bodyweight"),
  ex("bk2", "Chin-up", "Back", "Bodyweight", "Bodyweight"),
  ex("bk3", "Lat Pulldown", "Back", "Compound", "Cable"),
  ex("bk4", "Barbell Row", "Back", "Compound", "Barbell"),
  ex("bk5", "Dumbbell Row", "Back", "Compound", "Dumbbell"),
  ex("bk6", "Seated Cable Row", "Back", "Compound", "Cable"),
  ex("bk7", "T-bar Row", "Back", "Compound", "Other"),
  ex("bk8", "Straight-arm Pulldown", "Back", "Isolation", "Cable"),
  ex("bk9", "Face Pull", "Back", "Isolation", "Cable"),
  ex("bk10", "Reverse Pec Deck", "Back", "Isolation", "Machine"),

  // ──────────── LEGS ────────────
  ex("lg1", "Barbell Squat", "Legs", "Compound", "Barbell"),
  ex("lg2", "Front Squat", "Legs", "Compound", "Barbell"),
  ex("lg3", "Goblet Squat", "Legs", "Compound", "Dumbbell"),
  ex("lg4", "Leg Press", "Legs", "Compound", "Machine"),
  ex("lg5", "Romanian Deadlift", "Legs", "Compound", "Barbell"),
  ex("lg6", "Leg Extension", "Legs", "Isolation", "Machine"),
  ex("lg7", "Leg Curl", "Legs", "Isolation", "Machine"),
  ex("lg8", "Hip Thrust", "Legs", "Compound", "Barbell"),
  ex("lg9", "Standing Calf Raise", "Legs", "Isolation", "Machine"),
  ex("lg10", "Bulgarian Split Squat", "Legs", "Compound", "Dumbbell"),

  // ──────────── SHOULDERS ────────────
  ex("sh1", "Overhead Press", "Shoulders", "Compound", "Barbell"),
  ex("sh2", "DB Shoulder Press", "Shoulders", "Compound", "Dumbbell"),
  ex("sh3", "Arnold Press", "Shoulders", "Compound", "Dumbbell"),
  ex("sh4", "Lateral Raise", "Shoulders", "Isolation", "Dumbbell"),
  ex("sh5", "Front Raise", "Shoulders", "Isolation", "Dumbbell"),
  ex("sh6", "Rear Delt Fly", "Shoulders", "Isolation", "Dumbbell"),
  ex("sh7", "Cable Lateral Raise", "Shoulders", "Isolation", "Cable"),
  ex("sh8", "Upright Row", "Shoulders", "Compound", "Barbell"),
  ex("sh9", "Face Pull", "Shoulders", "Isolation", "Cable"),
  ex("sh10", "Push Press", "Shoulders", "Compound", "Barbell"),

  // ──────────── ARMS ────────────
  ex("ar1", "Bicep Curl", "Arms", "Isolation", "Dumbbell"),
  ex("ar2", "Barbell Curl", "Arms", "Isolation", "Barbell"),
  ex("ar3", "Hammer Curl", "Arms", "Isolation", "Dumbbell"),
  ex("ar4", "Preacher Curl", "Arms", "Isolation", "Barbell"),
  ex("ar5", "Triceps Pushdown", "Arms", "Isolation", "Cable"),
  ex("ar6", "Skull Crushers", "Arms", "Isolation", "Barbell"),
  ex("ar7", "Overhead Tricep Extension", "Arms", "Isolation", "Dumbbell"),
  ex("ar8", "Close-grip Bench Press", "Arms", "Compound", "Barbell"),
  ex("ar9", "Dips (Triceps)", "Arms", "Bodyweight", "Bodyweight"),
  ex("ar10", "Concentration Curl", "Arms", "Isolation", "Dumbbell"),

  // ──────────── CORE ────────────
  ex("co1", "Plank", "Core", "Bodyweight", "Bodyweight"),
  ex("co2", "Hanging Leg Raise", "Core", "Bodyweight", "Bodyweight"),
  ex("co3", "Ab Wheel Rollout", "Core", "Bodyweight", "Other"),
  ex("co4", "Russian Twist", "Core", "Bodyweight", "Bodyweight"),
  ex("co5", "Cable Crunch", "Core", "Isolation", "Cable"),
  ex("co6", "Pallof Press", "Core", "Isolation", "Cable"),
  ex("co7", "Side Plank", "Core", "Bodyweight", "Bodyweight"),
  ex("co8", "Dead Bug", "Core", "Bodyweight", "Bodyweight"),
  ex("co9", "L-sit", "Core", "Bodyweight", "Bodyweight"),
  ex("co10", "Bicycle Crunch", "Core", "Bodyweight", "Bodyweight"),

  // ──────────── FULL BODY ────────────
  ex("fb1", "Deadlift", "Full Body", "Compound", "Barbell"),
  ex("fb2", "Barbell Squat", "Full Body", "Compound", "Barbell"),
  ex("fb3", "Romanian Deadlift", "Full Body", "Compound", "Barbell"),
  ex("fb4", "Good Morning", "Full Body", "Compound", "Barbell"),
  ex("fb5", "Hip Thrust", "Full Body", "Compound", "Barbell"),
  ex("fb6", "Push Press", "Full Body", "Compound", "Barbell"),
  ex("fb7", "Sumo Deadlift", "Full Body", "Compound", "Barbell"),
  ex("fb8", "Front Squat", "Full Body", "Compound", "Barbell"),
  ex("fb9", "Walking Lunge", "Full Body", "Compound", "Barbell"),
  ex("fb10", "Barbell Lunge", "Full Body", "Compound", "Barbell"),
];

// ─── Templates ────────────────────────────────────────────────────────────────
export const DEFAULT_TEMPLATES: WorkoutTemplate[] = [
  {
    id: "t1",
    name: "Push Day A",
    exerciseIds: ["ch3", "sh1", "ch2", "sh4", "ar5", "ch8"],
    color: "#27AE60",
    estimatedDuration: "75 min",
    favorite: true,
    custom: false,
    createdAt: Date.now(),
  },
  {
    id: "t2",
    name: "Pull Day A",
    exerciseIds: ["bk1", "bk3", "bk4", "bk5", "bk6", "bk9"],
    color: "#D35400",
    estimatedDuration: "80 min",
    favorite: true,
    custom: false,
    createdAt: Date.now(),
  },
  {
    id: "t3",
    name: "Leg Day A",
    exerciseIds: ["lg1", "lg4", "lg5", "lg6", "lg7", "lg10", "lg9"],
    color: "#7D3C98",
    estimatedDuration: "90 min",
    favorite: true,
    custom: false,
    createdAt: Date.now(),
  },
  {
    id: "t4",
    name: "Core Blast",
    exerciseIds: ["co1", "co3", "co5", "co6", "co7", "co10"],
    color: "#2471A3",
    estimatedDuration: "45 min",
    favorite: true,
    custom: false,
    createdAt: Date.now(),
  },
  {
    id: "t5",
    name: "Full Body",
    exerciseIds: ["fb1", "fb2", "fb3", "fb5", "fb6", "fb7", "co1"],
    color: "#16A085",
    estimatedDuration: "100 min",
    favorite: true,
    custom: false,
    createdAt: Date.now(),
  },
  {
    id: "t6",
    name: "Upper Hyper",
    exerciseIds: ["ch1", "bk4", "sh2", "ar1", "ar5", "bk9", "sh4"],
    color: "#C0392B",
    estimatedDuration: "85 min",
    favorite: false,
    custom: false,
    createdAt: Date.now(),
  },
];

export const DEFAULT_REST_SECONDS = 120;
