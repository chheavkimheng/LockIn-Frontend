import { Stack } from "expo-router";
import { Colors } from "../../../constants/theme";

export default function ProgressLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Colors.background },
      }}
    >
      {/* Only index is a navigable route — history and charts are rendered
          as components inside index.tsx's horizontal scroll pager */}
      <Stack.Screen name="index" />
    </Stack>
  );
}
