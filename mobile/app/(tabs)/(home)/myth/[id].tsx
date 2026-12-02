import { useCallback, useEffect, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { api, trackEvent } from "@/lib/api";
import { useSession } from "@/context/SessionContext";
import {
  getFavourites,
  saveFavourites,
  type Favourite,
} from "@/lib/storage";
import { BrandMark } from "@/components/BrandMark";
import { Loading } from "@/components/ui";
import { Toast } from "@/components/Toast";
import { coverBackground } from "@/constants/cover";
import { fonts, spacing } from "@/constants/theme";

type MythItem = {
  id: string;
  statement: string;
  isMyth: boolean;
  explanation: string;
};

type SubtopicDetail = {
  id: string;
  title: string;
  mythFactSets: Array<{
    id: string;
    title: string;
    items: MythItem[];
  }>;
};

function shuffle<T>(list: T[]) {
  const next = [...list];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

export default function MythGameScreen() {
  const { id, subtopicId } = useLocalSearchParams<{
    id: string;
    subtopicId: string;
  }>();
  const { session } = useSession();
  const router = useRouter();
  const [pool, setPool] = useState<MythItem[]>([]);
  const [topicTitle, setTopicTitle] = useState("");
  const [subtopicKey, setSubtopicKey] = useState("");
  const [round, setRound] = useState<MythItem[] | null>(null);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [correct, setCorrect] = useState<boolean | null>(null);
  const [guessedMyth, setGuessedMyth] = useState<boolean | null>(null);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(true);
  const [favourites, setFavourites] = useState<Favourite[]>([]);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!subtopicId) return;
    setRound(null);
    setDone(false);
    setLoading(true);
    Promise.all([
      api<SubtopicDetail>(`/api/content/public/subtopics/${subtopicId}`),
      getFavourites(),
    ])
      .then(([data, favs]) => {
        const statements = data.mythFactSets.flatMap((set) => set.items);
        setPool(statements);
        setTopicTitle(data.title);
        setSubtopicKey(data.id);
        setFavourites(favs);
      })
      .finally(() => setLoading(false));
  }, [id, subtopicId]);

  const items = round ?? [];
  const current = items[index];
  const mins = Math.max(1, Math.round(pool.length * 0.35));
  const saved = favourites.some((f) => f.id === subtopicKey);

  const toggleFavourite = useCallback(async () => {
    if (!subtopicKey) return;
    const next = saved
      ? favourites.filter((f) => f.id !== subtopicKey)
      : [
          ...favourites,
          {
            id: subtopicKey,
            title: topicTitle || "Myth vs Fact",
            kind: "subtopic" as const,
            subtitle: "Myth vs Fact",
          },
        ];
    setFavourites(next);
    await saveFavourites(next);
    setToast(saved ? "Removed from favourites" : "Saved to favourites");
  }, [favourites, saved, subtopicKey, topicTitle]);

  function startRound() {
    setRound(shuffle(pool));
    setIndex(0);
    setScore(0);
    setFeedback(null);
    setCorrect(null);
    setGuessedMyth(null);
    setDone(false);
  }

  function answer(asMyth: boolean) {
    if (!current || feedback) return;
    const isCorrect = asMyth === current.isMyth;
    if (isCorrect) setScore((s) => s + 1);
    setCorrect(isCorrect);
    setGuessedMyth(asMyth);
    setFeedback(current.explanation);
  }

  function next() {
    if (index >= items.length - 1) {
      setDone(true);
      trackEvent("myth_complete", session?.schoolId, {
        setId: id,
        score,
        total: items.length,
      });
      return;
    }
    setIndex((i) => i + 1);
    setFeedback(null);
    setCorrect(null);
    setGuessedMyth(null);
  }

  if (loading) return <Loading />;

  return (
    <View style={styles.screen}>
      <LinearGradient
        colors={["#F8D4C8", "#F7E6DE", "#F3EEEA"]}
        locations={[0, 0.55, 1]}
        style={StyleSheet.absoluteFill}
      />
      <SafeAreaView style={styles.flex} edges={["top"]}>
        <View style={styles.topBar}>
          <Pressable
            onPress={() => {
              if (router.canGoBack()) {
                router.back();
                return;
              }
              if (subtopicKey || subtopicId) {
                router.replace(`/subtopic/${subtopicKey || subtopicId}`);
                return;
              }
              router.replace("/(tabs)/(home)");
            }}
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
              color="#E8A07A"
            />
          </Pressable>
        </View>

        {!pool.length ? (
          <View style={styles.pad}>
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>No statements yet</Text>
              <Text style={styles.emptyBody}>
                Myth vs Fact is not published for this topic.
              </Text>
            </View>
          </View>
        ) : !round ? (
          <View style={styles.setupScreen}>
            <View style={styles.headerRow}>
              <Image source={coverBackground} style={styles.avatar} />
              <View style={styles.headerCopy}>
                <Text style={styles.kicker}>A gentle check-in</Text>
                <Text style={styles.title}>Myth vs Fact</Text>
                <Text style={styles.subtitle}>
                  {pool.length === 6
                    ? "Six short statements — decide together"
                    : `${pool.length} short statement${
                        pool.length === 1 ? "" : "s"
                      } — decide together`}
                </Text>
              </View>
            </View>

            <View style={styles.setupCard}>
              <View style={styles.setupCardInner}>
                <Image source={coverBackground} style={styles.setupImage} />
                <View style={styles.readyRow}>
                  <Ionicons name="layers" size={18} color="#E8A07A" />
                  <Text style={styles.setupReady}>
                    <Text style={styles.setupReadyNum}>{pool.length}</Text>
                    {` statement${pool.length === 1 ? "" : "s"} ready`}
                  </Text>
                </View>
                <Text style={styles.setupHint}>
                  Shown in a random order. Tap Myth or Fact for each one.
                </Text>
                <View style={styles.chips}>
                  <View style={[styles.chip, styles.chipPink]}>
                    <Ionicons name="shuffle" size={14} color="#C44758" />
                    <Text style={styles.chipTextPink}>Random order</Text>
                  </View>
                  <View style={[styles.chip, styles.chipTeal]}>
                    <Ionicons name="timer-outline" size={14} color="#2F6B63" />
                    <Text style={styles.chipTextTeal}>~{mins} mins</Text>
                  </View>
                </View>
              </View>
            </View>

            <Pressable
              onPress={startRound}
              style={({ pressed }) => [
                styles.startBtn,
                pressed && { opacity: 0.92 },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Start game"
            >
              <Text style={styles.startText}>Start game</Text>
              <Ionicons name="play" size={16} color="#fff" />
            </Pressable>
          </View>
        ) : done ? (
          <View style={styles.resultScreen}>
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.resultContent}
            >
              <LinearGradient
                colors={["#F6C9BA", "#F8D9CD", "#FBE8DF"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.scoreHero}
              >
                <Image source={coverBackground} style={styles.scoreAvatar} />
                <Text style={styles.scoreKicker}>Well done, you</Text>
                <Text style={styles.scoreBig}>
                  {score} / {items.length}
                </Text>
                <Text style={styles.scoreSub}>
                  A few truths worth keeping close.
                </Text>
              </LinearGradient>

              {items.map((item) => (
                <View key={item.id} style={styles.reviewCard}>
                  <View
                    style={[
                      styles.reviewBadge,
                      item.isMyth ? styles.reviewMyth : styles.reviewFact,
                    ]}
                  >
                    <Text
                      style={[
                        styles.reviewBadgeText,
                        item.isMyth
                          ? styles.reviewMythText
                          : styles.reviewFactText,
                      ]}
                    >
                      {item.isMyth ? "MYTH" : "FACT"}
                    </Text>
                  </View>
                  <Text style={styles.reviewText}>{item.statement}</Text>
                </View>
              ))}
            </ScrollView>

            <Pressable
              onPress={startRound}
              style={({ pressed }) => [
                styles.startBtn,
                styles.resultCta,
                pressed && { opacity: 0.92 },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Play again"
            >
              <Text style={styles.startText}>Play again</Text>
              <Ionicons name="refresh" size={16} color="#fff" />
            </Pressable>
          </View>
        ) : feedback ? (
          <View style={styles.playScreen}>
            <View style={styles.roundProgress}>
              <View style={styles.roundLabelRow}>
                <View style={styles.roundHighlight}>
                  <Text style={styles.roundHighlightText}>
                    Round {index + 1}
                  </Text>
                </View>
                <Text style={styles.roundTotal}> / {items.length}</Text>
              </View>
              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${((index + 1) / Math.max(items.length, 1)) * 100}%`,
                    },
                  ]}
                />
              </View>
            </View>

            <View style={styles.statementMiniCard}>
              <Text style={styles.feedbackStatementLabel}>Statement</Text>
              <Text style={styles.feedbackStatement}>{current.statement}</Text>
            </View>

            <View style={styles.resultFillCard}>
              <View style={styles.resultTop}>
                <View style={styles.feedbackTitleRow}>
                  <View
                    style={[
                      styles.resultIconWrap,
                      correct
                        ? styles.resultIconGood
                        : styles.resultIconBad,
                    ]}
                  >
                    <Ionicons
                      name={correct ? "sparkles" : "bulb"}
                      size={18}
                      color={correct ? "#2F6B63" : "#C44758"}
                    />
                  </View>
                  <View style={styles.feedbackTitleCopy}>
                    <Text
                      style={[
                        styles.feedbackScore,
                        { color: correct ? "#2F6B63" : "#C44758" },
                      ]}
                    >
                      {correct ? "+1 point! " : "Not quite. "}
                      This is a {current.isMyth ? "myth" : "fact"}
                    </Text>
                    <Text style={styles.guess}>
                      You chose: {guessedMyth ? "myth" : "fact"}
                    </Text>
                  </View>
                </View>
                <Text style={styles.feedbackBodyText}>{feedback}</Text>
              </View>

              <View style={styles.resultBottom}>
                <View style={styles.tipCard}>
                  <View style={styles.tipsIcon}>
                    <Ionicons name="bulb" size={16} color="#C44758" />
                  </View>
                  <Text style={styles.tipText}>
                    Timing matters as much as the strategy — you'll see that in
                    Top tips.
                  </Text>
                </View>

                <Pressable
                  onPress={next}
                  style={({ pressed }) => [
                    styles.startBtn,
                    pressed && { opacity: 0.92 },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={
                    index >= items.length - 1 ? "See score" : "Next"
                  }
                >
                  <Text style={styles.startText}>
                    {index >= items.length - 1 ? "See score" : "Next"}
                  </Text>
                  <Ionicons name="arrow-forward" size={16} color="#fff" />
                </Pressable>
              </View>
            </View>
          </View>
        ) : (
          <View style={styles.playScreen}>
            <View style={styles.roundWrap}>
              <View style={styles.roundBadge}>
                <Text style={styles.roundText}>
                  Round {index + 1} / {items.length}
                </Text>
              </View>
            </View>

            <LinearGradient
              colors={["#E86A5B", "#D94A55"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.banner}
            >
              <View style={styles.bannerRow}>
                <Ionicons name="heart-outline" size={18} color="#fff" />
                <Text style={styles.bannerTitle}>Myth vs Fact</Text>
              </View>
              <Text style={styles.bannerSub}>
                What feels true for families?
              </Text>
            </LinearGradient>

            <View style={styles.statementCard}>
              <Text style={styles.statement}>{current.statement}</Text>
            </View>

            <View style={styles.answerRow}>
              <Pressable
                onPress={() => answer(true)}
                style={({ pressed }) => [
                  styles.mythBtn,
                  pressed && { opacity: 0.92 },
                ]}
                accessibilityRole="button"
                accessibilityLabel="Myth"
              >
                <View style={styles.answerIcon}>
                  <Ionicons name="close" size={18} color="#E86A5B" />
                </View>
                <Text style={styles.answerText}>Myth</Text>
              </Pressable>
              <Pressable
                onPress={() => answer(false)}
                style={({ pressed }) => [
                  styles.factBtn,
                  pressed && { opacity: 0.92 },
                ]}
                accessibilityRole="button"
                accessibilityLabel="Fact"
              >
                <View style={[styles.answerIcon, styles.answerIconFact]}>
                  <Ionicons name="checkmark" size={18} color="#3D8B88" />
                </View>
                <Text style={styles.answerText}>Fact</Text>
              </Pressable>
            </View>
          </View>
        )}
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
  pad: { paddingHorizontal: spacing.md },
  setupScreen: {
    flex: 1,
    paddingHorizontal: spacing.md,
    paddingBottom: 110,
    gap: 14,
  },
  playScreen: {
    flex: 1,
    paddingHorizontal: spacing.md,
    paddingBottom: 110,
    gap: 14,
  },
  resultScreen: {
    flex: 1,
    paddingHorizontal: spacing.md,
    paddingBottom: 110,
  },
  resultContent: {
    gap: 12,
    paddingBottom: 16,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 2,
    borderColor: "#fff",
  },
  headerCopy: { flex: 1 },
  kicker: {
    color: "#6B5A54",
    fontFamily: fonts.medium,
    fontSize: 13,
  },
  title: {
    color: "#3A2E2A",
    fontFamily: fonts.extrabold,
    fontSize: 26,
    letterSpacing: -0.5,
    lineHeight: 30,
  },
  subtitle: {
    color: "#6B5A54",
    fontFamily: fonts.semibold,
    fontSize: 14,
    marginTop: 3,
    lineHeight: 19,
  },
  setupCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 24,
    paddingHorizontal: 22,
    borderWidth: 1,
    borderColor: "rgba(58,46,42,0.08)",
    shadowColor: "#243044",
    shadowOpacity: 0.06,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
    minHeight: 280,
  },
  setupCardInner: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 24,
  },
  setupImage: {
    width: 140,
    height: 140,
    borderRadius: 70,
    marginBottom: 18,
  },
  readyRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  setupReady: {
    color: "#3A2E2A",
    fontFamily: fonts.bold,
    fontSize: 17,
  },
  setupReadyNum: {
    fontFamily: fonts.extrabold,
    fontSize: 17,
    color: "#3A2E2A",
  },
  setupHint: {
    color: "#6B5A54",
    fontFamily: fonts.semibold,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  chips: {
    flexDirection: "row",
    gap: 10,
    flexWrap: "wrap",
    justifyContent: "center",
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chipPink: {
    backgroundColor: "#F8E4E0",
  },
  chipTeal: {
    backgroundColor: "#D8EFE8",
  },
  chipTextPink: {
    color: "#C44758",
    fontFamily: fonts.bold,
    fontSize: 13,
  },
  chipTextTeal: {
    color: "#2F6B63",
    fontFamily: fonts.bold,
    fontSize: 13,
  },
  startBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: "#E85D6B",
    borderRadius: 18,
    paddingVertical: 16,
  },
  resultCta: {
    marginTop: 8,
  },
  startText: {
    color: "#fff",
    fontFamily: fonts.extrabold,
    fontSize: 17,
  },
  roundWrap: {
    alignItems: "center",
  },
  roundBadge: {
    alignSelf: "center",
    backgroundColor: "#D7EEE8",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: "rgba(76,154,140,0.25)",
  },
  roundText: {
    color: "#4C9A8C",
    fontFamily: fonts.bold,
    fontSize: 12,
  },
  roundProgress: {
    gap: 8,
  },
  roundLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  roundHighlight: {
    backgroundColor: "#F5D56A",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  roundHighlightText: {
    color: "#3A2E2A",
    fontFamily: fonts.extrabold,
    fontSize: 12,
  },
  roundTotal: {
    color: "#4C9A8C",
    fontFamily: fonts.bold,
    fontSize: 12,
  },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(232,106,91,0.18)",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#E85D6B",
    borderRadius: 2,
  },
  statementMiniCard: {
    backgroundColor: "#fff",
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1.5,
    borderColor: "rgba(58,46,42,0.1)",
    gap: 8,
  },
  resultFillCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 22,
    padding: 16,
    borderWidth: 1.5,
    borderColor: "rgba(58,46,42,0.1)",
    justifyContent: "space-between",
    gap: 16,
    minHeight: 260,
  },
  resultTop: {
    gap: 12,
  },
  resultBottom: {
    gap: 12,
  },
  resultIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  resultIconGood: {
    backgroundColor: "#D8EFE8",
  },
  resultIconBad: {
    backgroundColor: "#F8E4E0",
  },
  feedbackTitleCopy: {
    flex: 1,
    gap: 2,
  },
  banner: {
    borderRadius: 22,
    paddingVertical: 18,
    paddingHorizontal: 18,
    shadowColor: "#E86A5B",
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  bannerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  bannerTitle: {
    color: "#fff",
    fontFamily: fonts.extrabold,
    fontSize: 20,
  },
  bannerSub: {
    color: "rgba(255,255,255,0.9)",
    fontFamily: fonts.semibold,
    fontSize: 13,
    marginTop: 6,
  },
  statementCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 22,
    paddingHorizontal: 22,
    paddingVertical: 24,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "rgba(58,46,42,0.12)",
    shadowColor: "#243044",
    shadowOpacity: 0.05,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 5 },
    elevation: 2,
    minHeight: 180,
  },
  statement: {
    color: "#3A2E2A",
    fontFamily: fonts.extrabold,
    fontSize: 22,
    lineHeight: 30,
    textAlign: "center",
  },
  answerRow: { flexDirection: "row", gap: 12 },
  mythBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: "#E86A5B",
    borderRadius: 18,
    paddingVertical: 16,
    borderWidth: 1.5,
    borderColor: "rgba(217,74,85,0.35)",
  },
  factBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: "#3D8B88",
    borderRadius: 18,
    paddingVertical: 16,
    borderWidth: 1.5,
    borderColor: "rgba(47,107,99,0.35)",
  },
  answerIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  answerIconFact: {},
  answerText: {
    color: "#fff",
    fontFamily: fonts.extrabold,
    fontSize: 17,
  },
  feedbackStatementLabel: {
    color: "#8A7A74",
    fontFamily: fonts.bold,
    fontSize: 12,
    letterSpacing: 0.3,
  },
  feedbackStatement: {
    color: "#3A2E2A",
    fontFamily: fonts.extrabold,
    fontSize: 18,
    lineHeight: 26,
  },
  feedbackTitleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  feedbackScore: {
    fontFamily: fonts.extrabold,
    fontSize: 17,
    lineHeight: 22,
  },
  guess: {
    color: "#6B625B",
    fontFamily: fonts.semibold,
    fontSize: 13,
  },
  feedbackBodyText: {
    color: "#3A2E2A",
    fontFamily: fonts.semibold,
    fontSize: 15,
    lineHeight: 22,
  },
  tipCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#F8E4E0",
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
  tipText: {
    flex: 1,
    color: "#3A2E2A",
    fontFamily: fonts.semibold,
    fontSize: 14,
    lineHeight: 19,
  },
  scoreHero: {
    borderRadius: 24,
    paddingVertical: 28,
    paddingHorizontal: 20,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(58,46,42,0.06)",
  },
  scoreAvatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 3,
    borderColor: "#fff",
    marginBottom: 14,
  },
  scoreKicker: {
    color: "#6B5A54",
    fontFamily: fonts.semibold,
    fontSize: 15,
  },
  scoreBig: {
    color: "#3A2E2A",
    fontFamily: fonts.extrabold,
    fontSize: 42,
    letterSpacing: -1,
    marginTop: 4,
  },
  scoreSub: {
    color: "#6B5A54",
    fontFamily: fonts.semibold,
    fontSize: 14,
    marginTop: 6,
    textAlign: "center",
  },
  reviewCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1.5,
    borderColor: "rgba(58,46,42,0.1)",
    gap: 8,
  },
  reviewBadge: {
    alignSelf: "flex-start",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  reviewFact: {
    backgroundColor: "#D8EFE8",
  },
  reviewMyth: {
    backgroundColor: "#F8E4E0",
  },
  reviewBadgeText: {
    fontFamily: fonts.extrabold,
    fontSize: 11,
    letterSpacing: 0.4,
  },
  reviewFactText: {
    color: "#2F6B63",
  },
  reviewMythText: {
    color: "#C44758",
  },
  reviewText: {
    color: "#3A2E2A",
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 21,
  },
  emptyCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    borderWidth: 1.5,
    borderColor: "rgba(58,46,42,0.12)",
  },
  emptyTitle: {
    color: "#3A2E2A",
    fontFamily: fonts.extrabold,
    fontSize: 18,
    marginBottom: 8,
  },
  emptyBody: {
    color: "#6B625B",
    fontFamily: fonts.semibold,
    fontSize: 14,
    lineHeight: 20,
  },
});
