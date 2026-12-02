import { Redirect, Tabs } from "expo-router";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { CommonActions } from "@react-navigation/native";
import {
  Platform,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSession } from "@/context/SessionContext";
import { Loading } from "@/components/ui";

/** Figma `Nav - Main` */
const ACTIVE = "#F0A07A";
const BAR = "#2F3A4A";
const BAR_HEIGHT = 58;
const CHIP = 42;
const SIDE_INSET = 18;
/** Distance from pill edge to first/last chip */
const INNER_PAD_X = 48;

const TAB_META: Array<{
  key: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}> = [
  { key: "(home)", label: "Home", icon: "home-outline" },
  { key: "favourites", label: "Favourites", icon: "star-outline" },
  { key: "tips", label: "Top tips", icon: "book-outline" },
  { key: "notes", label: "Notes", icon: "create-outline" },
];

function FloatingTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const bottom = Math.max(insets.bottom, 12) + 4;
  // Keep Figma proportion (~354 on 390) across phone widths
  const barWidth = Math.min(width - SIDE_INSET * 2, Math.round(width * 0.908));

  const visibleRoutes = state.routes.filter((route) =>
    TAB_META.some((tab) => tab.key === route.name)
  );

  return (
    <View pointerEvents="box-none" style={[styles.barHost, { bottom }]}>
      <View style={[styles.pill, { width: barWidth }]}>
        <View style={styles.row}>
          {visibleRoutes.map((route) => {
            const meta = TAB_META.find((tab) => tab.key === route.name);
            if (!meta) return null;
            const routeIndex = state.routes.findIndex((r) => r.key === route.key);
            const focused = state.index === routeIndex;

            return (
              <Pressable
                key={route.key}
                accessibilityRole="button"
                accessibilityState={focused ? { selected: true } : {}}
                accessibilityLabel={meta.label}
                onPress={() => {
                  const event = navigation.emit({
                    type: "tabPress",
                    target: route.key,
                    canPreventDefault: true,
                  });
                  if (event.defaultPrevented) return;

                  // Home must clear Myth / pathway screens so Android/header
                  // back does not return into a mid-game stack entry.
                  if (route.name === "(home)") {
                    const homeIndex = state.routes.findIndex(
                      (item) => item.name === "(home)"
                    );
                    navigation.dispatch(
                      CommonActions.reset({
                        index: Math.max(0, homeIndex),
                        routes: state.routes.map((item) =>
                          item.name === "(home)"
                            ? {
                                name: "(home)",
                                key: item.key,
                                state: {
                                  routes: [{ name: "index" }],
                                  index: 0,
                                },
                              }
                            : item
                        ),
                      })
                    );
                    return;
                  }

                  // Top tips: return to the tip list when already on this tab.
                  if (route.name === "tips") {
                    const tipsIndex = state.routes.findIndex(
                      (item) => item.name === "tips"
                    );
                    navigation.dispatch(
                      CommonActions.reset({
                        index: Math.max(0, tipsIndex),
                        routes: state.routes.map((item) =>
                          item.name === "tips"
                            ? {
                                name: "tips",
                                key: item.key,
                                state: {
                                  routes: [{ name: "index" }],
                                  index: 0,
                                },
                              }
                            : item
                        ),
                      })
                    );
                    return;
                  }

                  if (!focused) navigation.navigate(route.name);
                }}
                style={[styles.chip, focused && styles.chipActive]}
              >
                <Ionicons name={meta.icon} size={22} color="#FFFFFF" />
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

export default function TabsLayout() {
  const { session, loading } = useSession();
  if (loading) return <Loading />;
  if (!session) return <Redirect href="/" />;

  return (
    <Tabs
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
      }}
    >
      <Tabs.Screen name="(home)" options={{ title: "Home" }} />
      <Tabs.Screen name="favourites" options={{ title: "Favourites" }} />
      <Tabs.Screen name="tips" options={{ title: "Top tips" }} />
      <Tabs.Screen name="notes" options={{ title: "Notes" }} />
      <Tabs.Screen
        name="stories"
        options={{
          href: null,
          title: "Stories",
        }}
      />
      <Tabs.Screen
        name="more"
        options={{
          href: null,
          title: "More",
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  barHost: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
  },
  pill: {
    height: BAR_HEIGHT,
    borderRadius: BAR_HEIGHT / 2,
    backgroundColor: BAR,
    paddingHorizontal: INNER_PAD_X,
    justifyContent: "center",
    ...Platform.select({
      ios: {
        shadowColor: BAR,
        shadowOpacity: 0.28,
        shadowRadius: 28,
        shadowOffset: { width: 0, height: 12 },
      },
      android: {
        elevation: 14,
      },
      default: {},
    }),
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  chip: {
    width: CHIP,
    height: CHIP,
    borderRadius: CHIP / 2,
    alignItems: "center",
    justifyContent: "center",
  },
  chipActive: {
    backgroundColor: ACTIVE,
    shadowColor: ACTIVE,
    shadowOpacity: 0.45,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
});
