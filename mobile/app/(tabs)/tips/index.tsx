import { useCallback, useState } from "react";
import {
  FlatList,
  Image,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { api } from "@/lib/api";
import {
  getFavourites,
  saveFavourites,
  type Favourite,
} from "@/lib/storage";
import { tipBlurb, tipHighlight } from "@/lib/tipCopy";
import { Empty, SkeletonList } from "@/components/ui";
import { PressScale } from "@/components/PressScale";
import { Toast } from "@/components/Toast";
import { coverBackground } from "@/constants/cover";
import { fonts, spacing } from "@/constants/theme";

type Tip = {
  id: string;
  title: string;
  description?: string;
  highlightWord?: string;
  vimeoUrl: string;
};

function TitleWithHighlight({ tip }: { tip: Tip }) {
  const highlight = tipHighlight(tip);
  const idx = tip.title.toLowerCase().lastIndexOf(highlight.toLowerCase());
  if (idx < 0) {
    return <Text style={styles.cardTitle}>{tip.title}</Text>;
  }
  const before = tip.title.slice(0, idx);
  const match = tip.title.slice(idx, idx + highlight.length);
  const after = tip.title.slice(idx + highlight.length);
  return (
    <Text style={styles.cardTitle}>
      {before}
      <Text style={styles.cardTitleMark}>{match}</Text>
      {after}
    </Text>
  );
}

export default function TipsScreen() {
  const router = useRouter();
  const [tips, setTips] = useState<Tip[]>([]);
  const [favourites, setFavourites] = useState<Favourite[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      Promise.all([
        api<Tip[]>("/api/content/public/top-tips"),
        getFavourites(),
      ])
        .then(([tipsData, favs]) => {
          if (!alive) return;
          setTips(tipsData);
          setFavourites(favs);
        })
        .catch(() => {
          if (!alive) return;
          setTips([]);
        })
        .finally(() => {
          if (alive) setLoading(false);
        });
      return () => {
        alive = false;
      };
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
                <Image source={coverBackground} style={styles.avatar} />
                <View style={styles.headerCopy}>
                  <Text style={styles.kicker}>For everyday moments</Text>
                  <Text style={styles.title}>Top tips</Text>
                  <Text style={styles.subtitle}>
                    Short videos — so strategies don't get lost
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
            loading ? (
              <SkeletonList count={3} />
            ) : (
              <Empty
                title="No tips yet"
                text="No tips published yet. Pull back soon for short everyday ideas."
                icon="bulb-outline"
              />
            )
          }
          renderItem={({ item, index }) => {
            const saved = favourites.some((f) => f.id === item.id);
            const blurb = tipBlurb(item);
            return (
              <Animated.View
                entering={FadeInDown.delay(Math.min(index, 8) * 40).duration(
                  280
                )}
              >
                <View style={styles.card}>
                  <PressScale
                    style={styles.cardMain}
                    haptic
                    onPress={() => router.push(`/(tabs)/tips/${item.id}`)}
                    accessibilityLabel={`Open ${item.title}`}
                  >
                    <TitleWithHighlight tip={item} />
                    <Text style={styles.cardBlurb} numberOfLines={2}>
                      {blurb}
                    </Text>
                    <View style={styles.startChip}>
                      <Text style={styles.startText}>Start</Text>
                      <Ionicons name="play" size={12} color="#fff" />
                    </View>
                  </PressScale>
                  <View style={styles.cardSide}>
                    <View style={styles.thumbWrap}>
                      <Image
                        source={coverBackground}
                        style={styles.thumb}
                        resizeMode="cover"
                      />
                    </View>
                    <PressScale
                      haptic
                      onPress={() => toggleFavourite(item)}
                      style={styles.starBtn}
                      accessibilityLabel={
                        saved ? "Remove from favourites" : "Save tip"
                      }
                    >
                      <Ionicons
                        name={saved ? "star" : "star-outline"}
                        size={16}
                        color={saved ? "#F0A07A" : "#6B625B"}
                      />
                    </PressScale>
                  </View>
                </View>
              </Animated.View>
            );
          }}
        />
      </SafeAreaView>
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
    paddingTop: spacing.screenTop,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: "#fff",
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
    gap: 12,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    paddingVertical: 14,
    paddingLeft: 16,
    paddingRight: 12,
    borderWidth: 1.5,
    borderColor: "rgba(58,46,42,0.08)",
    shadowColor: "#243044",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
    minHeight: 108,
  },
  cardMain: {
    flex: 1,
    gap: 6,
  },
  cardSide: {
    alignItems: "center",
    gap: 8,
  },
  cardTitle: {
    color: "#3A2E2A",
    fontFamily: fonts.extrabold,
    fontSize: 17,
    lineHeight: 22,
  },
  cardTitleMark: {
    color: "#047857",
    textDecorationLine: "underline",
    textDecorationColor: "rgba(4,120,87,0.35)",
  },
  cardBlurb: {
    color: "#6B5A54",
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 18,
  },
  startChip: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#E85D6B",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
    marginTop: 4,
  },
  startText: {
    color: "#fff",
    fontFamily: fonts.extrabold,
    fontSize: 13,
  },
  starBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#F3EEE9",
    alignItems: "center",
    justifyContent: "center",
  },
  thumbWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 3,
    borderColor: "#fff",
    overflow: "hidden",
    shadowColor: "#243044",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  thumb: {
    width: "100%",
    height: "100%",
  },
});
