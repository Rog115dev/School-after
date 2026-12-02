import { Stack } from "expo-router";

/** Tip list + detail stay under the Top tips tab so the footer stays selected. */
export default function TipsStack() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="[id]" />
    </Stack>
  );
}
