import { useCallback, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { api } from "@/lib/api";
import {
  getFavourites,
  saveFavourites,
  type Favourite,
} from "@/lib/storage";
import { Loading } from "@/components/ui";
import { Toast } from "@/components/Toast";
import { BrandMark } from "@/components/BrandMark";
import { openResources } from "@/lib/openResources";
import { coverBackground } from "@/constants/cover";
import { fonts, spacing } from "@/constants/theme";

type SubtopicDetail = {
  id: string;
  title: string;
  description: string;
  question: { id: string; title: string };
  explanationVideos: Array<{ id: string; title: string; vimeoUrl: string }>;
  scenarioVideos: Array<{ id: string; title: string; vimeoUrl: string }>;
  parentChallenges: Array<{ id: string; title: string; vimeoUrl: string }>;
  links: Array<{ id: string; title: string; url: string }>;
  pdfs: Array<{ id: string; title: string; url: string }>;
  mythFactSets: Array<{ id: string; title: string; items: unknown[] }>;
};

export default function SubtopicScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [data, setData] = useState<SubtopicDetail | null>(null);
  const [favourites, setFavourites] = useState<Favourite[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  useFocusEffect(
    useCallback(() => {
      if (!id) return;
      setLoading(true);
      Promise.all([
        api<SubtopicDetail>(`/api/content/public/subtopics/${id}`),
        getFavourites(),
      ])
        .then(([detail, favs]) => {
          setData(detail);
          setFavourites(favs);
        })
        .finally(() => setLoading(false));
    }, [id])
  );

  if (loading || !data) return <Loading />;

  const subtopic = data;
  const saved = favourites.some((f) => f.id === subtopic.id);
  const explanation = subtopic.explanationVideos;
  const scenarios = subtopic.scenarioVideos || [];
  const challenge = subtopic.parentChallenges;
  const mythSet = subtopic.mythFactSets[0];
  const blurb =
    subtopic.description?.trim() ||
    "Little steps that build connection and confidence.";

  async function toggleFavourite() {
    const next = saved
      ? favourites.filter((f) => f.id !== subtopic.id)
      : [
          ...favourites,
          {
            id: subtopic.id,
            title: subtopic.title,
            kind: "subtopic" as const,
            subtitle: subtopic.question.title,
          },
        ];
    setFavourites(next);
    await saveFavourites(next);
    setToast(saved ? "Removed from favourites" : "Saved to favourites");
  }

  return (
    <View style={styles.screen}>
      <LinearGradient
        colors={["#F8D7C8", "#F4EFEA", "#E8F3F6"]}
        locations={[0, 0.4, 1]}
        style={StyleSheet.absoluteFill}
      />
      <SafeAreaView style={styles.flex} edges={["top"]}>
        <View style={styles.topBar}>
          <Pressable
            onPress={() => router.back()}
            style={styles.iconBtn}
            accessibilityRole="button"
            accessibilityLabel="Back"
          >
            <Ionicons name="chevron-back" size={20} color="#3A2E2A" />
          </Pressable>
          <View style={styles.brandWrap}>
            <BrandMark size={28} />
          </View>
          <Pressable
            onPress={toggleFavourite}
            style={styles.iconBtn}
            accessibilityRole="button"
            accessibilityLabel={
              saved ? "Remove from favourites" : "Save to favourites"
            }
          >
            <Ionicons
              name={saved ? "star" : "star-outline"}
              size={18}
              color={saved ? "#F0A07A" : "#3A2E2A"}
            />
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.page}
        >
          <View style={styles.headerRow}>
            <Image source={coverBackground} style={styles.avatar} />
            <View style={styles.headerCopy}>
              <Text style={styles.kicker}>Your chosen topic</Text>
              <Text style={styles.title}>Your pathway</Text>
              <Text style={styles.meta}>
                Watch, play, and try gentle ideas
              </Text>
            </View>
          </View>

          <Animated.View entering={FadeInDown.duration(280)}>
            <LinearGradient
              colors={["#4FA3A0", "#3D8B88", "#2F6B63"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.focusCard}
            >
              <View style={styles.focusChip}>
                <Ionicons name="heart" size={12} color="#2F6B63" />
                <Text style={styles.focusChipText}>Focus</Text>
              </View>
              <Text style={styles.focusTitle}>{subtopic.title}</Text>
              <Text style={styles.focusSub}>{blurb}</Text>
            </LinearGradient>
          </Animated.View>

          <View style={styles.grid}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Intro video"
              disabled={!explanation.length}
              onPress={() => router.push(`/intro/${subtopic.id}`)}
              style={({ pressed }) => [
                styles.gridPress,
                !explanation.length && styles.disabled,
                pressed && explanation.length ? { opacity: 0.94 } : null,
              ]}
            >
              <LinearGradient
                colors={["#E8F4FB", "#D5E8F4", "#C5D8E8"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.gridCard}
              >
                <View style={styles.gridIcon}>
                  <Ionicons name="film-outline" size={22} color="#3A6F9B" />
                </View>
                <Text style={styles.gridTitle}>Intro video</Text>
                <Text style={styles.gridMeta}>Watch together</Text>
              </LinearGradient>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Myth vs Fact"
              disabled={!mythSet}
              onPress={() => {
                if (mythSet) {
                  router.push(`/myth/${mythSet.id}?subtopicId=${subtopic.id}`);
                }
              }}
              style={({ pressed }) => [
                styles.gridPress,
                !mythSet && styles.disabled,
                pressed && mythSet ? { opacity: 0.94 } : null,
              ]}
            >
              <LinearGradient
                colors={["#F4EAF4", "#EDE0EC", "#E5D4E0"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.gridCard}
              >
                <View style={styles.gridIcon}>
                  <Ionicons
                    name="game-controller-outline"
                    size={22}
                    color="#6B5AA8"
                  />
                </View>
                <Text style={styles.gridTitle}>Myth vs Fact</Text>
                <Text style={styles.gridMeta}>Play together</Text>
              </LinearGradient>
            </Pressable>
          </View>

          {scenarios.length ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Story clips"
              onPress={() =>
                router.push({
                  pathname: "/intro/[subtopicId]",
                  params: { subtopicId: subtopic.id, kind: "scenario" },
                })
              }
              style={({ pressed }) => [
                styles.homeCard,
                pressed ? { opacity: 0.94 } : null,
              ]}
            >
              <View style={[styles.homeIcon, { backgroundColor: "#F3E8D8" }]}>
                <Ionicons name="book-outline" size={20} color="#9A6B3F" />
              </View>
              <View style={styles.homeCopy}>
                <Text style={styles.homeTitle}>Story clips</Text>
                <Text style={styles.homeMeta}>
                  {scenarios.length === 1
                    ? "1 short story for this topic"
                    : `${scenarios.length} short stories for this topic`}
                </Text>
              </View>
              <View style={styles.homeChevron}>
                <Ionicons name="chevron-forward" size={16} color="#9A6B3F" />
              </View>
            </Pressable>
          ) : null}

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Try this at home"
              disabled={!challenge.length}
              onPress={() => router.push(`/try-home/${subtopic.id}`)}
              style={({ pressed }) => [
                styles.homeCard,
                !challenge.length && styles.disabled,
                pressed && challenge.length ? { opacity: 0.94 } : null,
              ]}
            >
            <View style={styles.homeIcon}>
              <Ionicons name="home-outline" size={20} color="#2F6B63" />
            </View>
            <View style={styles.homeCopy}>
              <Text style={styles.homeTitle}>Try this at home</Text>
              <Text style={styles.homeMeta}>
                Everyday strategies you can use today
              </Text>
            </View>
            <View style={styles.homeChevron}>
              <Ionicons name="chevron-forward" size={16} color="#2F6B63" />
            </View>
          </Pressable>

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Download"
              disabled={!subtopic.pdfs.length}
              onPress={() => openResources(subtopic.pdfs, "Download")}
              style={({ pressed }) => [
                styles.actionBtn,
                styles.downloadBtn,
                !subtopic.pdfs.length && styles.disabled,
                pressed && subtopic.pdfs.length ? { opacity: 0.92 } : null,
              ]}
            >
              <Ionicons name="download-outline" size={18} color="#243044" />
              <Text style={styles.actionText}>Download</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Link"
              disabled={!subtopic.links.length}
              onPress={() => openResources(subtopic.links, "Link")}
              style={({ pressed }) => [
                styles.actionBtn,
                !subtopic.links.length && styles.disabled,
                pressed && subtopic.links.length ? { opacity: 0.92 } : null,
              ]}
            >
              <Ionicons name="link-outline" size={18} color="#243044" />
              <Text style={styles.actionText}>Link</Text>
            </Pressable>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/(tabs)/tips")}
            style={({ pressed }) => [
              styles.tipsPrompt,
              pressed && { opacity: 0.92 },
            ]}
          >
            <View style={styles.tipsIcon}>
              <Ionicons name="bulb" size={16} color="#C44758" />
            </View>
            <Text style={styles.tipsText}>
              Go to <Text style={styles.tipsEm}>Top tips</Text> to see when
              these strategies work best
            </Text>
          </Pressable>
        </ScrollView>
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
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    paddingTop: spacing.screenTop,
    paddingBottom: 10,
  },
  brandWrap: {
    backgroundColor: "#fff",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: "rgba(58,46,42,0.08)",
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(58,46,42,0.08)",
  },
  page: {
    paddingHorizontal: spacing.md,
    paddingBottom: 110,
    gap: 14,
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
    color: "#6B625B",
    fontFamily: fonts.medium,
    fontSize: 13,
  },
  title: {
    color: "#243044",
    fontFamily: fonts.extrabold,
    fontSize: 28,
    letterSpacing: -0.5,
    lineHeight: 32,
  },
  meta: {
    color: "#6B625B",
    fontFamily: fonts.semibold,
    fontSize: 13,
    marginTop: 2,
  },
  focusCard: {
    borderRadius: 22,
    padding: 18,
    minHeight: 140,
    justifyContent: "flex-end",
  },
  focusChip: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.92)",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginBottom: 12,
  },
  focusChipText: {
    color: "#2F6B63",
    fontFamily: fonts.bold,
    fontSize: 12,
  },
  focusTitle: {
    color: "#fff",
    fontFamily: fonts.extrabold,
    fontSize: 24,
    lineHeight: 30,
    marginBottom: 6,
  },
  focusSub: {
    color: "rgba(255,255,255,0.88)",
    fontFamily: fonts.semibold,
    fontSize: 14,
    lineHeight: 20,
  },
  grid: {
    flexDirection: "row",
    gap: 12,
  },
  gridPress: {
    flex: 1,
  },
  gridCard: {
    flex: 1,
    borderRadius: 18,
    padding: 14,
    minHeight: 128,
    borderWidth: 1,
    borderColor: "rgba(58,46,42,0.05)",
    overflow: "hidden",
  },
  gridIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  gridTitle: {
    color: "#243044",
    fontFamily: fonts.extrabold,
    fontSize: 16,
    marginBottom: 4,
  },
  gridMeta: {
    color: "#6B625B",
    fontFamily: fonts.semibold,
    fontSize: 13,
  },
  homeCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#D7EEE8",
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 14,
  },
  homeIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  homeCopy: {
    flex: 1,
  },
  homeTitle: {
    color: "#243044",
    fontFamily: fonts.extrabold,
    fontSize: 16,
  },
  homeMeta: {
    color: "#4A6B64",
    fontFamily: fonts.semibold,
    fontSize: 13,
    marginTop: 2,
  },
  homeChevron: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.75)",
    alignItems: "center",
    justifyContent: "center",
  },
  actions: {
    flexDirection: "row",
    gap: 12,
  },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: "rgba(58,46,42,0.08)",
  },
  downloadBtn: {
    backgroundColor: "#FFF3EC",
  },
  actionText: {
    color: "#243044",
    fontFamily: fonts.extrabold,
    fontSize: 15,
  },
  tipsPrompt: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#F6E3D6",
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  tipsIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  tipsText: {
    flex: 1,
    color: "#3A2E2A",
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 18,
  },
  tipsEm: {
    fontFamily: fonts.extrabold,
    color: "#C44758",
  },
  disabled: {
    opacity: 0.42,
  },
});
