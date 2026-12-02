import { useCallback, useState } from "react";
import {
  Image,
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { api, trackEvent } from "@/lib/api";
import { useSession } from "@/context/SessionContext";
import {
  getFavourites,
  saveFavourites,
  type Favourite,
} from "@/lib/storage";
import { Loading } from "@/components/ui";
import { VimeoPlayer } from "@/components/VimeoPlayer";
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
  links: Array<{ id: string; title: string; url: string }>;
  pdfs: Array<{ id: string; title: string; url: string }>;
};

export default function IntroVideoScreen() {
  const { subtopicId, kind } = useLocalSearchParams<{
    subtopicId: string;
    kind?: string;
  }>();
  const isScenario = kind === "scenario";
  const { session } = useSession();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const [data, setData] = useState<SubtopicDetail | null>(null);
  const [favourites, setFavourites] = useState<Favourite[]>([]);
  const [loading, setLoading] = useState(true);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [toast, setToast] = useState("");

  const heroWidth = width - spacing.md * 2;
  const heroHeight = Math.round(heroWidth * 0.62);

  useFocusEffect(
    useCallback(() => {
      if (!subtopicId) return;
      setLoading(true);
      setPlaying(false);
      Promise.all([
        api<SubtopicDetail>(`/api/content/public/subtopics/${subtopicId}`),
        getFavourites(),
      ])
        .then(([detail, favs]) => {
          setData(detail);
          setFavourites(favs);
          setIndex(0);
        })
        .finally(() => setLoading(false));
    }, [subtopicId])
  );

  if (loading || !data) return <Loading />;

  const videos = isScenario ? data.scenarioVideos || [] : data.explanationVideos;
  const current = videos[index];
  const saved = favourites.some((f) => f.id === data.id);
  const headline =
    current?.title?.trim() ||
    (isScenario
      ? "A short story clip for this topic"
      : "Everyday moments that build communication");
  const body =
    data.description?.trim() ||
    (isScenario
      ? "Watch together, then talk about what you noticed."
      : "A short intro on what to notice — and what to try first.");

  async function toggleFavourite() {
    const next = saved
      ? favourites.filter((f) => f.id !== data!.id)
      : [
          ...favourites,
          {
            id: data!.id,
            title: data!.title,
            kind: "subtopic" as const,
            subtitle: data!.question.title,
          },
        ];
    setFavourites(next);
    await saveFavourites(next);
    setToast(saved ? "Removed from favourites" : "Saved to favourites");
  }

  function startPlayback() {
    if (!current) return;
    trackEvent("video_play", session?.schoolId, {
      videoId: current.id,
      title: current.title,
      subtopicId: data!.id,
    });
    setPlaying(true);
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
            accessibilityLabel={saved ? "Remove favourite" : "Save favourite"}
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
          contentContainerStyle={styles.content}
        >
          <View style={styles.headerRow}>
            <Image source={coverBackground} style={styles.avatar} />
            <View style={styles.headerCopy}>
              <Text style={styles.kicker}>Watch together</Text>
              <Text style={styles.title}>
                {isScenario ? "Story clips" : "Intro video"}
              </Text>
              <Text style={styles.meta} numberOfLines={1}>
                {data.title}
                {videos.length > 1 ? ` · ${index + 1}/${videos.length}` : ""}
              </Text>
            </View>
          </View>

          {!current ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>
                {isScenario ? "No story clips yet" : "No intro video yet"}
              </Text>
              <Text style={styles.emptyBody}>
                {isScenario
                  ? "This topic does not have published story clips."
                  : "This topic does not have a published intro video."}
              </Text>
            </View>
          ) : (
            <>
              {playing ? (
                <View style={styles.playerWrap}>
                  <VimeoPlayer
                    url={current.vimeoUrl}
                    title={current.title}
                    active
                  />
                  {videos.length > 1 ? (
                    <View style={styles.pager}>
                      <Pressable
                        disabled={index === 0}
                        onPress={() => {
                          setIndex((i) => Math.max(0, i - 1));
                          setPlaying(false);
                        }}
                        style={[styles.pagerBtn, index === 0 && styles.pagerOff]}
                      >
                        <Text style={styles.pagerText}>Previous</Text>
                      </Pressable>
                      <Pressable
                        disabled={index >= videos.length - 1}
                        onPress={() => {
                          setIndex((i) => Math.min(videos.length - 1, i + 1));
                          setPlaying(false);
                        }}
                        style={[
                          styles.pagerBtn,
                          index >= videos.length - 1 && styles.pagerOff,
                        ]}
                      >
                        <Text style={styles.pagerText}>Next</Text>
                      </Pressable>
                    </View>
                  ) : null}
                </View>
              ) : (
                <Pressable
                  onPress={startPlayback}
                  accessibilityRole="button"
                  accessibilityLabel={`Play ${current.title}`}
                  style={({ pressed }) => [
                    styles.heroCard,
                    { height: heroHeight },
                    pressed && { opacity: 0.96 },
                  ]}
                >
                  <ImageBackground
                    source={coverBackground}
                    style={styles.heroBg}
                    imageStyle={styles.heroImg}
                    resizeMode="cover"
                  >
                    <LinearGradient
                      colors={["rgba(36,48,68,0.05)", "rgba(36,48,68,0.35)"]}
                      style={styles.heroScrim}
                    >
                      <View style={styles.playBtn}>
                        <Ionicons name="play" size={28} color="#243044" />
                      </View>
                    </LinearGradient>
                  </ImageBackground>
                </Pressable>
              )}

              <View style={styles.infoCard}>
                <Text style={styles.headline}>{headline}</Text>
                <Text style={styles.body}>{body}</Text>
              </View>
            </>
          )}

          <View style={styles.actions}>
            <Pressable
              disabled={!data.pdfs.length}
              onPress={() => openResources(data.pdfs, "Download")}
              style={({ pressed }) => [
                styles.actionBtn,
                styles.downloadBtn,
                !data.pdfs.length && styles.disabled,
                pressed && data.pdfs.length ? { opacity: 0.92 } : null,
              ]}
            >
              <Ionicons name="download-outline" size={18} color="#243044" />
              <Text style={styles.actionText}>Download</Text>
            </Pressable>
            <Pressable
              disabled={!data.links.length}
              onPress={() => openResources(data.links, "Link")}
              style={({ pressed }) => [
                styles.actionBtn,
                !data.links.length && styles.disabled,
                pressed && data.links.length ? { opacity: 0.92 } : null,
              ]}
            >
              <Ionicons name="link-outline" size={18} color="#243044" />
              <Text style={styles.actionText}>Link</Text>
            </Pressable>
          </View>

          <Pressable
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
              Finished watching? Open{" "}
              <Text style={styles.tipsEm}>Top tips</Text> next.
            </Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
      <Toast message={toast} visible={!!toast} onHide={() => setToast("")} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#FFF8F4" },
  flex: { flex: 1 },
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
  content: {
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
  headerCopy: { flex: 1 },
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
  heroCard: {
    borderRadius: 22,
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "rgba(58,46,42,0.12)",
    padding: 6,
    shadowColor: "#243044",
    shadowOpacity: 0.1,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  heroBg: {
    flex: 1,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#E8D5C8",
  },
  heroImg: {
    borderRadius: 16,
  },
  heroScrim: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  playBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(255,255,255,0.95)",
    alignItems: "center",
    justifyContent: "center",
    paddingLeft: 3,
    borderWidth: 1.5,
    borderColor: "rgba(58,46,42,0.1)",
  },
  playerWrap: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 10,
    gap: 10,
    borderWidth: 1.5,
    borderColor: "rgba(58,46,42,0.12)",
  },
  infoCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 16,
    gap: 8,
    borderWidth: 1.5,
    borderColor: "rgba(58,46,42,0.12)",
  },
  headline: {
    color: "#243044",
    fontFamily: fonts.extrabold,
    fontSize: 18,
    lineHeight: 24,
  },
  body: {
    color: "#6B625B",
    fontFamily: fonts.semibold,
    fontSize: 14,
    lineHeight: 20,
  },
  pager: { flexDirection: "row", gap: 10 },
  pagerBtn: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: "#E8F3F6",
  },
  pagerOff: { opacity: 0.4 },
  pagerText: {
    color: "#243044",
    fontFamily: fonts.bold,
    fontSize: 14,
  },
  actions: { flexDirection: "row", gap: 12 },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingVertical: 14,
    borderWidth: 1.5,
    borderColor: "rgba(58,46,42,0.14)",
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
    borderWidth: 1.5,
    borderColor: "rgba(196,71,88,0.18)",
  },
  tipsIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(58,46,42,0.1)",
  },
  tipsText: {
    flex: 1,
    color: "#3A2E2A",
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 20,
  },
  tipsEm: {
    fontFamily: fonts.bold,
    color: "#3A2E2A",
  },
  emptyCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 22,
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "rgba(58,46,42,0.12)",
  },
  emptyTitle: {
    color: "#243044",
    fontFamily: fonts.extrabold,
    fontSize: 18,
    marginBottom: 6,
  },
  emptyBody: {
    color: "#6B625B",
    fontFamily: fonts.semibold,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
  disabled: { opacity: 0.42 },
});
