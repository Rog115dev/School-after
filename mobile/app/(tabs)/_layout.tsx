import { Redirect, Tabs } from "expo-router";
import { Platform, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSession } from "@/context/SessionContext";
import { Loading } from "@/components/ui";

/** Figma active tab chip */
const ACTIVE = "#F0A07A";
const BAR = "#243044";

function TabIcon({
  focused,
  name,
  nameOutline,
}: {
  focused: boolean;
  name: keyof typeof Ionicons.glyphMap;
  nameOutline: keyof typeof Ionicons.glyphMap;
}) {
  return (
    <View style={[styles.iconWrap, focused && styles.iconActive]}>
      <Ionicons name={focused ? name : nameOutline} size={22} color="#fff" />
    </View>
  );
}

export default function TabsLayout() {
  const { session, loading } = useSession();
  const insets = useSafeAreaInsets();
  if (loading) return <Loading />;
  if (!session) return <Redirect href="/" />;

  // Figma: floating pill with ~12–16px above home indicator
  const bottomPad = Math.max(insets.bottom, 14);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarActiveTintColor: "#FFFFFF",
        tabBarInactiveTintColor: "rgba(255,255,255,0.85)",
        tabBarStyle: [
          styles.tabBar,
          {
            bottom: bottomPad,
            backgroundColor: BAR,
          },
        ],
        tabBarItemStyle: styles.tabItem,
      }}
    >
      <Tabs.Screen
        name="(home)"
        options={{
          title: "Home",
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} name="home" nameOutline="home-outline" />
          ),
        }}
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            e.preventDefault();
            navigation.navigate("(home)", { screen: "index" });
          },
        })}
      />
      <Tabs.Screen
        name="favourites"
        options={{
          title: "Favourites",
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} name="star" nameOutline="star-outline" />
          ),
        }}
      />
      <Tabs.Screen
        name="tips"
        options={{
          title: "Top tips",
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} name="book" nameOutline="book-outline" />
          ),
        }}
      />
      <Tabs.Screen
        name="notes"
        options={{
          title: "Notes",
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} name="create" nameOutline="create-outline" />
          ),
        }}
      />
      <Tabs.Screen
        name="tip/[id]"
        options={{
          href: null,
          title: "Tip",
        }}
      />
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
  tabBar: {
    position: "absolute",
    // ~344 content width on 390 artboard → ~23px side inset
    left: 23,
    right: 23,
    // Figma: 8px padding around 42px chips → 58px tall
    height: 58,
    borderRadius: 29,
    borderTopWidth: 0,
    borderTopColor: "transparent",
    // allow active peach glow to show outside the chip
    overflow: "visible",
    elevation: 0,
    paddingHorizontal: 20,
    paddingTop: 0,
    paddingBottom: 0,
    marginHorizontal: 18,
    ...Platform.select({
      ios: {
        shadowColor: "#1B2430",
        shadowOpacity: 0.3,
        shadowRadius: 16,
        shadowOffset: { width: 0, height: 8 },
      },
      android: {
        elevation: 10,
      },
      default: {},
    }),
  },
  tabItem: {
    height: 58,
    justifyContent: "center",
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  iconActive: {
    backgroundColor: ACTIVE,
    // Figma: drop shadow 0 / 6 / 14 @ #F0A07A 45%
    shadowColor: ACTIVE,
    shadowOpacity: 0.45,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
});
