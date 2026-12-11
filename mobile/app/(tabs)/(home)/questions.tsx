import { useCallback, useRef, useState } from "react";
import {
  FlatList,
  Image,
  ImageBackground,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { api } from "@/lib/api";
import { Empty, SkeletonList } from "@/components/ui";
import { BrandMark } from "@/components/BrandMark";
import { PressScale } from "@/components/PressScale";
import { coverBackground } from "@/constants/cover";
import { fonts, spacing } from "@/constants/theme";

type Question = {
  id: string;
  title: string;
  description: string;
  subtopics: Array<{ id: string; title: string; description?: string }>;
};

const TILE_TINTS = [
  ["rgba(58,46,42,0.15)", "rgba(58,46,42,0.62)"],
  ["rgba(36,48,68,0.12)", "rgba(36,48,68,0.58)"],
  ["rgba(196,71,88,0.12)", "rgba(58,46,42,0.6)"],
  ["rgba(47,107,99,0.12)", "rgba(36,48,68,0.58)"],
] as const;

const STAGES = [
  { n: "1", label: "Choose" },
  { n: "2", label: "Explore" },
  { n: "3", label: "Try at home" },
];

export default function QuestionsScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const hasLoaded = useRef(false);

  const gap = 12;
  const horizontal = spacing.md;
  const cardWidth = Math.floor((width - horizontal * 2 - gap) / 2);
  const cardHeight = Math.max(168, Math.min(200, cardWidth * 1.15));

  const load = useCallback(async () => {
    const data = await api<Question[]>("/api/content/public/questions");
    setQuestions(data);
  }, []);

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      if (!hasLoaded.current) setLoading(true);
      load()
        .then(() => {
          hasLoaded.current = true;
        })
        .catch(() => {
          if (alive) setQuestions([]);
        })
        .finally(() => {
          if (alive) setLoading(false);
        });
      return () => {
        alive = false;
      };
    }, [load])
  );

  return (
    <View style={styles.screen}>
      <LinearGradient
        colors={["#F8D7C8", "#F4EFEA", "#E8F3F6"]}
        locations={[0, 0.45, 1]}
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
          <View style={styles.iconBtnSpacer} />
        </View>

        <FlatList
          data={questions}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={styles.row}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
          ListHeaderComponent={
            <View style={styles.headerBlock}>
              <View style={styles.headerRow}>
                <Image source={coverBackground} style={styles.avatar} />
                <View style={styles.headerCopy}>
                  <Text style={styles.kicker}>Explore together</Text>
                  <Text style={styles.title}>Parent questions</Text>
                  <Text style={styles.meta}>
                    Ages, strategies, and next steps
                  </Text>
                </View>
              </View>
              <Text style={styles.lead}>
                Real parent questions — each opens into clear sub topics — ages,
                strategies, and next steps.
              </Text>
            </View>
          }
          ListFooterComponent={<StageStrip />}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              tintColor="#F2785C"
              onRefresh={async () => {
                setRefreshing(true);
                await load().finally(() => setRefreshing(false));
              }}
            />
          }
          ListEmptyComponent={
            loading ? (
              <SkeletonList count={4} />
            ) : (
              <Empty
                title="No questions yet"
                text="No published questions yet. Pull to refresh."
                icon="chatbubbles-outline"
              />
            )
          }
          renderItem={({ item, index }) => {
            const tint = TILE_TINTS[index % TILE_TINTS.length];
            const count = item.subtopics?.length || 0;
            return (
              <Animated.View
                entering={FadeInDown.delay(Math.min(index, 8) * 40).duration(280)}
                style={{ width: cardWidth }}
              >
                <PressScale
                  haptic
                  onPress={() =>
                    router.push({
                      pathname: "/question/[id]",
                      params: {
                        id: item.id,
                        title: item.title,
                        description: item.description,
                        subtopics: JSON.stringify(item.subtopics),
                      },
                    })
                  }
                  style={[styles.tile, { height: cardHeight }]}
                  accessibilityLabel={item.title}
                >
                  <ImageBackground
                    source={coverBackground}
                    style={styles.tileBg}
                    imageStyle={styles.tileImg}
                    resizeMode="cover"
                  >
                    <LinearGradient colors={[...tint]} style={styles.tileScrim}>
                      <Text style={styles.tileTitle} numberOfLines={4}>
                        {item.title}
                      </Text>
                      <View style={styles.tileFooter}>
                        <View style={styles.topicPill}>
                          <Text style={styles.topicPillText}>
                            {count} {count === 1 ? "topic" : "topics"}
                          </Text>
                        </View>
                        <View style={styles.tileArrow}>
                          <Ionicons name="arrow-forward" size={16} color="#fff" />
                        </View>
                      </View>
                    </LinearGradient>
                  </ImageBackground>
                </PressScale>
              </Animated.View>
            );
          }}
        />
      </SafeAreaView>
    </View>
  );
}

function StageStrip() {
  return (
    <View style={styles.stageCard}>
      <View style={styles.stageAvatars}>
        {[0, 1, 2, 3].map((i) => (
          <Image
            key={i}
            source={coverBackground}
            style={[styles.stageAvatar, { left: i * 18, zIndex: 4 - i }]}
          />
        ))}
      </View>
      <Text style={styles.stageKicker}>Made for every stage</Text>
      <Text style={styles.stageSub}>From new-born sounds to teenage talk</Text>
      <Text style={styles.stageHint}>
        Pick a question above — we’ll guide you with topics that fit your child.
      </Text>
      <View style={styles.stageSteps}>
        {STAGES.map((s) => (
          <View key={s.n} style={styles.stageStep}>
            <Text style={styles.stageStepText}>
              {s.n} · {s.label}
            </Text>
          </View>
        ))}
      </View>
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
  iconBtnSpacer: {
    width: 40,
    height: 40,
  },
  headerBlock: {
    marginBottom: 14,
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
  lead: {
    color: "#6B625B",
    fontFamily: fonts.semibold,
    fontSize: 15,
    lineHeight: 21,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.md,
    paddingBottom: 110,
  },
  row: {
    gap: 12,
    marginBottom: 12,
  },
  tile: {
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: "#E8D5C8",
  },
  tileBg: {
    flex: 1,
  },
  tileImg: {
    borderRadius: 20,
  },
  tileScrim: {
    flex: 1,
    padding: 14,
    justifyContent: "space-between",
  },
  tileTitle: {
    color: "#fff",
    fontFamily: fonts.extrabold,
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: -0.2,
  },
  tileFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  topicPill: {
    backgroundColor: "rgba(36,48,68,0.55)",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  topicPillText: {
    color: "#fff",
    fontFamily: fonts.bold,
    fontSize: 11,
  },
  tileArrow: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#243044",
    alignItems: "center",
    justifyContent: "center",
  },
  stageCard: {
    marginTop: 8,
    backgroundColor: "#F6E3D6",
    borderRadius: 16,
    padding: 16,
  },
  stageAvatars: {
    height: 36,
    marginBottom: 12,
    position: "relative",
  },
  stageAvatar: {
    position: "absolute",
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: "#fff",
  },
  stageKicker: {
    color: "#C44758",
    fontFamily: fonts.bold,
    fontSize: 11,
    letterSpacing: 0.66,
    textTransform: "uppercase",
    marginBottom: 6,
  },
  stageSub: {
    color: "#3A2E2A",
    fontFamily: fonts.extrabold,
    fontSize: 16,
    marginBottom: 6,
  },
  stageHint: {
    color: "#6B625B",
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 14,
  },
  stageSteps: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  stageStep: {
    borderWidth: 1.5,
    borderColor: "rgba(196,71,88,0.35)",
    borderStyle: "dashed",
    backgroundColor: "#fff",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  stageStepText: {
    color: "#3A2E2A",
    fontFamily: fonts.bold,
    fontSize: 12,
  },
});
