import { useCallback, useState } from "react";
import {
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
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
import { coverBackground } from "@/constants/cover";
import { fonts, spacing } from "@/constants/theme";

type SubtopicDetail = {
  id: string;
  title: string;
  description: string;
  question: { id: string; title: string };
  explanationVideos: Array<{ id: string; title: string; vimeoUrl: string }>;
  links: Array<{ id: string; title: string; url: string }>;
  pdfs: Array<{ id: string; title: string; url: string }>;
};

export default function IntroVideoScreen() {
  const { subtopicId } = useLocalSearchParams<{ subtopicId: string }>();
  const { session } = useSession();
  const router = useRouter();
  const [data, setData] = useState<SubtopicDetail | null>(null);
  const [favourites, setFavourites] = useState<Favourite[]>([]);
  const [loading, setLoading] = useState(true);
  const [index, setIndex] = useState(0);
  const [toast, setToast] = useState("");

  useFocusEffect(
    useCallback(() => {
      if (!subtopicId) return;
      setLoading(true);
      Promise.all([
        api<SubtopicDetail>(`/api/content/public/subtopics/${subtopicId}`),
        getFavourites(),
      ])
        .then(([detail, favs]) => {
          setData(detail);
          setFavourites(favs);
          setIndex(0);
          detail.explanationVideos.forEach((v) =>
            trackEvent("video_play", session?.schoolId, {
              videoId: v.id,
              title: v.title,
              subtopicId: detail.id,
            })
          );
        })
        .finally(() => setLoading(false));
    }, [subtopicId, session?.schoolId])
  );

  if (loading || !data) return <Loading />;

  const videos = data.explanationVideos;
  const current = videos[index];
  const saved = favourites.some((f) => f.id === data.id);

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
              <Text style={styles.title}>Intro video</Text>
              <Text style={styles.meta} numberOfLines={1}>
                {data.title}
                {videos.length > 1 ? ` · ${index + 1}/${videos.length}` : ""}
              </Text>
            </View>
          </View>

          {!current ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>No intro video yet</Text>
              <Text style={styles.emptyBody}>
                This topic does not have a published intro video.
              </Text>
            </View>
          ) : (
            <View style={styles.playerCard}>
              <VimeoPlayer url={current.vimeoUrl} title={current.title} active />
              <Text style={styles.videoTitle}>{current.title}</Text>
              {data.description ? (
                <Text style={styles.videoBody}>{data.description}</Text>
              ) : (
                <Text style={styles.videoBody}>
                  A short intro on what to notice — and what to try first.
                </Text>
              )}
              {videos.length > 1 ? (
                <View style={styles.pager}>
                  <Pressable
                    disabled={index === 0}
                    onPress={() => setIndex((i) => Math.max(0, i - 1))}
                    style={[styles.pagerBtn, index === 0 && styles.pagerOff]}
                  >
                    <Text style={styles.pagerText}>Previous</Text>
                  </Pressable>
                  <Pressable
                    disabled={index >= videos.length - 1}
                    onPress={() =>
                      setIndex((i) => Math.min(videos.length - 1, i + 1))
                    }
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
          )}

          <View style={styles.actions}>
            <Pressable
              disabled={!data.pdfs.length}
              onPress={() => data.pdfs[0] && Linking.openURL(data.pdfs[0].url)}
              style={({ pressed }) => [
                styles.actionBtn,
                !data.pdfs.length && styles.disabled,
                pressed && data.pdfs.length ? { opacity: 0.92 } : null,
              ]}
            >
              <Ionicons name="download-outline" size={18} color="#243044" />
              <Text style={styles.actionText}>Download</Text>
            </Pressable>
            <Pressable
              disabled={!data.links.length}
              onPress={() => data.links[0] && Linking.openURL(data.links[0].url)}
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
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    paddingBottom: 8,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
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
    color: "#C44758",
    fontFamily: fonts.semibold,
    fontSize: 13,
    fontStyle: "italic",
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
  playerCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 12,
    gap: 10,
    borderWidth: 1,
    borderColor: "rgba(58,46,42,0.06)",
  },
  videoTitle: {
    color: "#243044",
    fontFamily: fonts.extrabold,
    fontSize: 18,
    lineHeight: 24,
  },
  videoBody: {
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
    borderWidth: 1,
    borderColor: "rgba(58,46,42,0.08)",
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
    fontSize: 14,
    lineHeight: 19,
  },
  tipsEm: {
    fontFamily: fonts.extrabold,
    color: "#C44758",
  },
  emptyCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 22,
    alignItems: "center",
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
