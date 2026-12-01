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

  const bottomPad = Math.max(insets.bottom, 12);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarActiveTintColor: "#FFFFFF",
        tabBarInactiveTintColor: "rgba(255,255,255,0.78)",
        tabBarStyle: [
          styles.tabBar,
          {
            bottom: bottomPad,
            // Solid fill works on Android Expo Go; transparent + tabBarBackground often fails there.
            backgroundColor: "#1F2A3D",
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
            <View style={[styles.iconWrap, focused && styles.iconActive]}>
              <Ionicons
                name={focused ? "home" : "home-outline"}
                size={20}
                color="#fff"
              />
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
          tabBarIcon: ({ focused }) => (
            <View style={[styles.iconWrap, focused && styles.iconActive]}>
              <Ionicons
                name={focused ? "star" : "star-outline"}
                size={20}
                color="#fff"
              />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="tips"
        options={{
          title: "Top tips",
          tabBarIcon: ({ focused }) => (
            <View style={[styles.iconWrap, focused && styles.iconActive]}>
              <Ionicons
                name={focused ? "book" : "book-outline"}
                size={20}
                color="#fff"
              />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="notes"
        options={{
          title: "Notes",
          tabBarIcon: ({ focused }) => (
            <View style={[styles.iconWrap, focused && styles.iconActive]}>
              <Ionicons
                name={focused ? "create" : "create-outline"}
                size={20}
                color="#fff"
              />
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
    left: 22,
    right: 22,
    height: 58,
    borderRadius: 29,
    borderTopWidth: 0,
    borderTopColor: "transparent",
    overflow: "hidden",
    elevation: Platform.OS === "android" ? 14 : 0,
    paddingHorizontal: 8,
    paddingTop: 0,
    paddingBottom: 0,
    ...Platform.select({
      ios: {
        shadowColor: "#1B2430",
        shadowOpacity: 0.28,
        shadowRadius: 18,
        shadowOffset: { width: 0, height: 10 },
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
    backgroundColor: "#F2785C",
  },
});
