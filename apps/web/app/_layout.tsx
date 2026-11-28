import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Platform } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { palette } from "@qurl/ui";

export default function RootLayout() {
  return (
    <GestureHandlerRootView
      {...(Platform.OS === "web" ? { "data-haiven-product": "qurl" } : {})}
      style={{ flex: 1, backgroundColor: palette.canvas }}
    >
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: palette.canvas },
        }}
      >
        <Stack.Screen name="product" />
      </Stack>
    </GestureHandlerRootView>
  );
}
