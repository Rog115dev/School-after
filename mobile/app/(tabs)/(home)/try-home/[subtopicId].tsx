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
import { api, trackEvent } from "@/lib/api";
import { useSession } from "@/context/SessionContext";
import {
  getFavourites,
  saveFavourites,
  type Favourite,
} from "@/lib/storage";
import { Loading } from "@/components/ui";
import { ResourceModal } from "@/components/ResourceModal";
import { Toast } from "@/components/Toast";
import { BrandMark } from "@/components/BrandMark";
import { openResources } from "@/lib/openResources";
import { coverBackground } from "@/constants/cover";
import { fonts, spacing } from "@/constants/theme";

type VideoItem = { id: string; title: string; vimeoUrl: string };

type SubtopicDetail = {
  id: string;
  title: string;
  description: string;
  question: { id: string; title: string };
  parentChallenges: VideoItem[];
  links: Array<{ id: string; title: string; url: string }>;
  pdfs: Array<{ id: string; title: string; url: string }>;
};

const STEP_COLORS = ["#F6E3D6", "#D7EEE8", "#F3E8D8", "#E8E4F6", "#DCEAF5"];
const STEP_ICONS: Array<keyof typeof Ionicons.glyphMap> = [
  "eye-outline",
  "time-outline",
  "megaphone-outline",
  "heart-outline",
  "sparkles-outline",
];

export default function TryHomeScreen() {
  const { subtopicId } = useLocalSearchParams<{ subtopicId: string }>();
  const { session } = useSession();
  const router = useRouter();
  const [data, setData] = useState<SubtopicDetail | null>(null);
  const [favourites, setFavourites] = useState<Favourite[]>([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState<VideoItem | null>(null);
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
        })
        .finally(() => setLoading(false));
    }, [subtopicId])
  );

  if (loading || !data) return <Loading />;

  const steps = data.parentChallenges;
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
              <Text style={styles.kicker}>Gentle ideas</Text>
              <Text style={styles.title}>Try this at home</Text>
              <Text style={styles.meta} numberOfLines={2}>
                {data.title}
                {steps.length
                  ? ` · ${steps.length} simple ${steps.length === 1 ? "move" : "moves"}`
                  : ""}
              </Text>
            </View>
          </View>

          {!steps.length ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>No strategies yet</Text>
              <Text style={styles.emptyBody}>
                Everyday strategies for this topic are not published yet.
              </Text>
            </View>
          ) : (
            <View style={styles.steps}>
              {steps.map((item, i) => {
                const bg = STEP_COLORS[i % STEP_COLORS.length];
                const icon = STEP_ICONS[i % STEP_ICONS.length];
                return (
                  <Animated.View
                    key={item.id}
                    entering={FadeInDown.delay(Math.min(i, 6) * 40).duration(
                      280
                    )}
                  >
                    <Pressable
                      onPress={() => {
                        trackEvent("video_play", session?.schoolId, {
                          videoId: item.id,
                          title: item.title,
                          subtopicId: data.id,
                        });
                        setActive(item);
                      }}
                      style={({ pressed }) => [
                        styles.stepCard,
                        { backgroundColor: bg },
                        pressed && { opacity: 0.94 },
                      ]}
                    >
                      <View style={styles.stepNum}>
                        <Text style={styles.stepNumText}>{i + 1}</Text>
                      </View>
                      <View style={styles.stepCopy}>
                        <Text style={styles.stepTitle} numberOfLines={2}>
                          {item.title}
                        </Text>
                        <Text style={styles.stepMeta}>Tap to watch</Text>
                      </View>
                      <View style={styles.stepIcon}>
                        <Ionicons name={icon} size={18} color="#3A2E2A" />
                      </View>
                    </Pressable>
                  </Animated.View>
                );
              })}
            </View>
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
              Now open <Text style={styles.tipsEm}>Top tips</Text> to see when
              to use these strategies.
            </Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>

      <ResourceModal
        open={!!active}
        title="Try this at home"
        items={active ? [active] : []}
        onClose={() => setActive(null)}
      />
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
  steps: { gap: 12 },
  stepCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 14,
  },
  stepNum: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  stepNumText: {
    color: "#C44758",
    fontFamily: fonts.extrabold,
    fontSize: 15,
  },
  stepCopy: { flex: 1 },
  stepTitle: {
    color: "#243044",
    fontFamily: fonts.extrabold,
    fontSize: 16,
    lineHeight: 21,
  },
  stepMeta: {
    color: "#6B625B",
    fontFamily: fonts.semibold,
    fontSize: 12,
    marginTop: 2,
  },
  stepIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(255,255,255,0.7)",
    alignItems: "center",
    justifyContent: "center",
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
