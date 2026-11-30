import { Redirect, Tabs } from "expo-router";
import { Platform, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSession } from "@/context/SessionContext";
import { Loading } from "@/components/ui";
export default function TabsLayout() {
  const { session, loading } = useSession();
  const insets = useSafeAreaInsets();
  if (loading) return <Loading />;
  if (!session) return <Redirect href="/" />;

  const bottomPad = Math.max(insets.bottom, 10);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarActiveTintColor: "#fff",
        tabBarInactiveTintColor: "rgba(255,255,255,0.72)",
        tabBarStyle: [
          styles.tabBar,
          {
            bottom: bottomPad,
            height: 64,
          },
        ],
        tabBarItemStyle: styles.tabItem,
        tabBarBackground: () => <View style={styles.tabBg} />,
      }}
    >
      <Tabs.Screen
        name="(home)"
        options={{
          title: "Home",
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconWrap, focused && styles.iconActive]}>
              <Ionicons name={focused ? "home" : "home-outline"} size={22} color={color} />
            </View>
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
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconWrap, focused && styles.iconActive]}>
              <Ionicons name={focused ? "star" : "star-outline"} size={22} color={color} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="tips"
        options={{
          title: "Top tips",
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconWrap, focused && styles.iconActive]}>
              <Ionicons name={focused ? "book" : "book-outline"} size={22} color={color} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="notes"
        options={{
          title: "Notes",
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconWrap, focused && styles.iconActive]}>
              <Ionicons name={focused ? "create" : "create-outline"} size={22} color={color} />
            </View>
          ),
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
    left: 18,
    right: 18,
    borderRadius: 28,
    borderTopWidth: 0,
    backgroundColor: "transparent",
    elevation: 0,
    paddingHorizontal: 8,
    paddingTop: 6,
    paddingBottom: 6,
    ...Platform.select({
      ios: {
        shadowColor: "#1B2430",
        shadowOpacity: 0.22,
        shadowRadius: 16,
        shadowOffset: { width: 0, height: 8 },
      },
      android: {
        elevation: 10,
      },
    }),
  },
  tabBg: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#243044",
    borderRadius: 28,
  },
  tabItem: {
    height: 52,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  iconActive: {
    backgroundColor: "#F2785C",
  },
});
