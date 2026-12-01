import { useCallback, useState } from "react";
import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { api, trackEvent } from "@/lib/api";
import { useSession } from "@/context/SessionContext";
import {
  getFavourites,
  saveFavourites,
  type Favourite,
} from "@/lib/storage";
import { Empty, Loading } from "@/components/ui";
import { ResourceModal } from "@/components/ResourceModal";
import { Toast } from "@/components/Toast";
import { fonts, spacing } from "@/constants/theme";

type Tip = {
  id: string;
  title: string;
  vimeoUrl: string;
};

const tipMedia = require("../../assets/top-tips-media.png");

export default function TipsScreen() {
  const { session } = useSession();
  const [tips, setTips] = useState<Tip[]>([]);
  const [favourites, setFavourites] = useState<Favourite[]>([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState<Tip | null>(null);
  const [toast, setToast] = useState("");

  useFocusEffect(
    useCallback(() => {
      Promise.all([
        api<Tip[]>("/api/content/public/top-tips"),
        getFavourites(),
      ])
        .then(([tipsData, favs]) => {
          setTips(tipsData);
          setFavourites(favs);
        })
        .finally(() => setLoading(false));
    }, [])
  );

  async function toggleFavourite(tip: Tip) {
    const exists = favourites.find((f) => f.id === tip.id);
    const next = exists
      ? favourites.filter((f) => f.id !== tip.id)
      : [
          ...favourites,
          {
            id: tip.id,
            title: tip.title,
            kind: "topTip" as const,
            subtitle: "Top Tip",
          },
        ];
    setFavourites(next);
    await saveFavourites(next);
    setToast(exists ? "Removed from favourites" : "Saved to favourites");
  }

  if (loading) return <Loading />;

  return (
    <View style={styles.screen}>
      <LinearGradient
        colors={["#F8D7C8", "#F4EFEA", "#E8F3F6"]}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
      />
      <SafeAreaView style={styles.flex} edges={["top"]}>
        <FlatList
          data={tips}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
          ListHeaderComponent={
            <View style={styles.header}>
              <View style={styles.headerRow}>
                <Image source={tipMedia} style={styles.heroMedia} resizeMode="cover" />
                <View style={styles.headerCopy}>
                  <Text style={styles.kicker}>Everyday wins</Text>
                  <Text style={styles.title}>Top tips</Text>
                  <Text style={styles.subtitle}>
                    Short videos you can use today
                  </Text>
                </View>
              </View>
              {tips.length > 0 ? (
                <Text style={styles.count}>
                  {tips.length === 1
                    ? "1 tip ready to watch"
                    : `${tips.length} tips ready to watch`}
                </Text>
              ) : null}
            </View>
          }
          ListEmptyComponent={
            <Empty text="No tips published yet." />
          }
          renderItem={({ item, index }) => {
            const saved = favourites.some((f) => f.id === item.id);
            return (
              <Animated.View
                entering={FadeInDown.delay(Math.min(index, 8) * 40).duration(
                  280
                )}
              >
                <View style={styles.card}>
                  <Pressable
                    style={({ pressed }) => [
                      styles.cardMain,
                      pressed && { opacity: 0.9 },
                    ]}
                    onPress={() => {
                      trackEvent("video_play", session?.schoolId, {
                        tipId: item.id,
                        title: item.title,
                      });
                      setActive(item);
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={`Watch ${item.title}`}
                  >
                    <View style={styles.iconWrap}>
                      <Ionicons name="bulb" size={22} color="#fff" />
                    </View>
                    <View style={styles.cardCopy}>
                      <Text style={styles.cardKind}>Watch tip</Text>
                      <Text style={styles.cardTitle} numberOfLines={2}>
                        {item.title}
                      </Text>
                      <Text style={styles.cardMeta}>Tap to watch</Text>
                    </View>
                  </Pressable>
                  <Pressable
                    hitSlop={10}
                    onPress={() => toggleFavourite(item)}
                    style={styles.starBtn}
                    accessibilityRole="button"
                    accessibilityLabel={
                      saved ? "Remove from favourites" : "Save tip"
                    }
                  >
                    <Ionicons
                      name={saved ? "star" : "star-outline"}
                      size={18}
                      color={saved ? "#F0A07A" : "#6B625B"}
                    />
                  </Pressable>
                </View>
              </Animated.View>
            );
          }}
        />
      </SafeAreaView>

      <ResourceModal
        open={!!active}
        title={active?.title || "Top Tip"}
        items={
          active
            ? [{ id: active.id, title: active.title, vimeoUrl: active.vimeoUrl }]
            : []
        }
        onClose={() => setActive(null)}
      />
      <Toast message={toast} visible={!!toast} onHide={() => setToast("")} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FFF8F4",
  },
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.md,
    paddingBottom: 110,
    gap: 12,
  },
  header: {
    marginBottom: 4,
    paddingTop: 4,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  heroMedia: {
    width: 72,
    height: 88,
    borderRadius: 36,
  },
  headerCopy: {
    flex: 1,
  },
  kicker: {
    color: "#C44758",
    fontFamily: fonts.semibold,
    fontSize: 13,
    fontStyle: "italic",
    marginBottom: 2,
  },
  title: {
    color: "#243044",
    fontFamily: fonts.extrabold,
    fontSize: 34,
    letterSpacing: -0.6,
    lineHeight: 38,
  },
  subtitle: {
    color: "#6B625B",
    fontFamily: fonts.semibold,
    fontSize: 15,
    marginTop: 2,
  },
  count: {
    color: "#C44758",
    fontFamily: fonts.bold,
    fontSize: 13,
    marginTop: 14,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    paddingVertical: 14,
    paddingLeft: 14,
    paddingRight: 10,
    borderWidth: 1,
    borderColor: "rgba(58,46,42,0.06)",
    shadowColor: "#243044",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  cardMain: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: "#E6B422",
    alignItems: "center",
    justifyContent: "center",
  },
  cardCopy: {
    flex: 1,
    gap: 2,
  },
  cardKind: {
    color: "#C44758",
    fontFamily: fonts.bold,
    fontSize: 11,
  },
  cardTitle: {
    color: "#243044",
    fontFamily: fonts.extrabold,
    fontSize: 16,
    lineHeight: 21,
  },
  cardMeta: {
    color: "#6B625B",
    fontFamily: fonts.semibold,
    fontSize: 13,
    marginTop: 2,
  },
  starBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#F3EEE9",
    alignItems: "center",
    justifyContent: "center",
  },
});
