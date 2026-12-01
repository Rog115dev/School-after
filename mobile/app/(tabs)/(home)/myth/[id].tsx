import { useEffect, useMemo, useState } from "react";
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
import { Loading } from "@/components/ui";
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
  const [round, setRound] = useState<MythItem[] | null>(null);
  const [title, setTitle] = useState("Myth vs Fact");
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [correct, setCorrect] = useState<boolean | null>(null);
  const [guessedMyth, setGuessedMyth] = useState<boolean | null>(null);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!subtopicId) return;
    setRound(null);
    setDone(false);
    api<SubtopicDetail>(`/api/content/public/subtopics/${subtopicId}`)
      .then((data) => {
        const statements = data.mythFactSets.flatMap((set) => set.items);
        const named =
          data.mythFactSets.find((set) => set.id === id) || data.mythFactSets[0];
        setPool(statements);
        setTopicTitle(data.title);
        if (named) setTitle(named.title || "Myth vs Fact");
      })
      .finally(() => setLoading(false));
  }, [id, subtopicId]);

  const items = round ?? [];
  const current = items[index];
  const facts = useMemo(() => items.filter((item) => !item.isMyth), [items]);
  const mins = Math.max(1, Math.round(pool.length * 0.35));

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
        </View>

        {!pool.length ? (
          <View style={styles.pad}>
            <Text style={styles.emptyTitle}>No statements yet</Text>
            <Text style={styles.emptyBody}>
              Myth vs Fact is not published for this topic.
            </Text>
          </View>
        ) : !round ? (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.content}
          >
            <View style={styles.headerRow}>
              <Image source={coverBackground} style={styles.avatar} />
              <View style={styles.headerCopy}>
                <Text style={styles.kicker}>A gentle check-in</Text>
                <Text style={styles.title}>{title}</Text>
                <Text style={styles.subtitle}>
                  {pool.length} short statement
                  {pool.length === 1 ? "" : "s"} — decide together
                </Text>
              </View>
            </View>

            <View style={styles.setupCard}>
              <Image source={coverBackground} style={styles.setupImage} />
              <Text style={styles.setupReady}>
                {pool.length} statement{pool.length === 1 ? "" : "s"} ready
              </Text>
              <Text style={styles.setupHint}>
                Shown in a random order. Tap Myth or Fact for each one.
              </Text>
              <View style={styles.chips}>
                <View style={[styles.chip, styles.chipPink]}>
                  <Text style={styles.chipTextPink}>Random order</Text>
                </View>
                <View style={[styles.chip, styles.chipTeal]}>
                  <Text style={styles.chipTextTeal}>~{mins} mins</Text>
                </View>
              </View>
              {topicTitle ? (
                <Text style={styles.topicLine} numberOfLines={2}>
                  {topicTitle}
                </Text>
              ) : null}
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
              <Ionicons name="play" size={18} color="#fff" />
              <Text style={styles.startText}>Start game</Text>
            </Pressable>
          </ScrollView>
        ) : done ? (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.content}
          >
            <Text style={styles.scoreTitle}>
              Score {score}/{items.length}
            </Text>
            <Text style={styles.subtitle}>
              Great effort — here are the real facts from this round.
            </Text>
            {facts.map((fact) => (
              <View key={fact.id} style={styles.factCard}>
                <Text style={styles.factLabel}>FACT</Text>
                <Text style={styles.factText}>{fact.statement}</Text>
                <Text style={styles.factExplain}>{fact.explanation}</Text>
              </View>
            ))}
            {!facts.length ? (
              <Text style={styles.emptyBody}>
                None of the statements in this round were facts.
              </Text>
            ) : null}
            <Pressable
              onPress={startRound}
              style={({ pressed }) => [
                styles.startBtn,
                pressed && { opacity: 0.92 },
              ]}
            >
              <Text style={styles.startText}>Play again</Text>
            </Pressable>
            <Pressable
              onPress={() => router.push("/(tabs)/tips")}
              style={styles.tipsPrompt}
            >
              <View style={styles.tipsIcon}>
                <Ionicons name="bulb" size={16} color="#C44758" />
              </View>
              <Text style={styles.tipsText}>
                Open <Text style={styles.tipsEm}>Top tips</Text> to see when
                these ideas work best.
              </Text>
            </Pressable>
          </ScrollView>
        ) : (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.content}
          >
            <View style={styles.roundBadge}>
              <Text style={styles.roundText}>
                Round {index + 1} / {items.length}
              </Text>
            </View>
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${((index + 1) / items.length) * 100}%` },
                ]}
              />
            </View>

            <LinearGradient
              colors={["#E86A5B", "#D94A55"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.banner}
            >
              <Text style={styles.bannerTitle}>Myth vs Fact</Text>
              <Text style={styles.bannerSub}>
                What feels true for families?
              </Text>
            </LinearGradient>

            <View style={styles.statementCard}>
              <Text style={styles.statement}>{current.statement}</Text>
            </View>

            {!feedback ? (
              <View style={styles.answerRow}>
                <Pressable
                  onPress={() => answer(true)}
                  style={({ pressed }) => [
                    styles.mythBtn,
                    pressed && { opacity: 0.92 },
                  ]}
                >
                  <Ionicons name="close" size={20} color="#fff" />
                  <Text style={styles.answerText}>Myth</Text>
                </Pressable>
                <Pressable
                  onPress={() => answer(false)}
                  style={({ pressed }) => [
                    styles.factBtn,
                    pressed && { opacity: 0.92 },
                  ]}
                >
                  <Ionicons name="checkmark" size={20} color="#fff" />
                  <Text style={styles.answerText}>Fact</Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.feedbackCard}>
                <Text
                  style={[
                    styles.feedbackScore,
                    { color: correct ? "#2F6B63" : "#C44758" },
                  ]}
                >
                  {correct ? "+1 point!" : "Not quite."} This is a{" "}
                  {current.isMyth ? "myth" : "fact"}
                </Text>
                <Text style={styles.guess}>
                  You chose: {guessedMyth ? "myth" : "fact"}
                </Text>
                <Text style={styles.feedbackBody}>{feedback}</Text>
                <Pressable
                  onPress={next}
                  style={({ pressed }) => [
                    styles.nextBtn,
                    pressed && { opacity: 0.92 },
                  ]}
                >
                  <Text style={styles.startText}>
                    {index >= items.length - 1 ? "See score" : "Next"}
                  </Text>
                </Pressable>
              </View>
            )}
          </ScrollView>
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#FFF8F4" },
  flex: { flex: 1 },
  topBar: {
    flexDirection: "row",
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
  pad: { paddingHorizontal: spacing.md },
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
  subtitle: {
    color: "#6B625B",
    fontFamily: fonts.semibold,
    fontSize: 14,
    marginTop: 2,
    lineHeight: 19,
  },
  setupCard: {
    backgroundColor: "#fff",
    borderRadius: 22,
    padding: 18,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(58,46,42,0.06)",
  },
  setupImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 14,
  },
  setupReady: {
    color: "#243044",
    fontFamily: fonts.extrabold,
    fontSize: 18,
    marginBottom: 6,
  },
  setupHint: {
    color: "#6B625B",
    fontFamily: fonts.semibold,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 14,
  },
  chips: { flexDirection: "row", gap: 8, flexWrap: "wrap", justifyContent: "center" },
  chip: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  chipPink: { backgroundColor: "#FCE8E4" },
  chipTeal: { backgroundColor: "#D7EEE8" },
  chipTextPink: {
    color: "#C44758",
    fontFamily: fonts.bold,
    fontSize: 12,
  },
  chipTextTeal: {
    color: "#2F6B63",
    fontFamily: fonts.bold,
    fontSize: 12,
  },
  topicLine: {
    marginTop: 12,
    color: "#6B625B",
    fontFamily: fonts.semibold,
    fontSize: 13,
    textAlign: "center",
  },
  startBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#E86A5B",
    borderRadius: 999,
    paddingVertical: 15,
  },
  startText: {
    color: "#fff",
    fontFamily: fonts.extrabold,
    fontSize: 16,
  },
  roundBadge: {
    alignSelf: "center",
    backgroundColor: "#D7EEE8",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  roundText: {
    color: "#4C9A8C",
    fontFamily: fonts.bold,
    fontSize: 12,
  },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(76,154,140,0.2)",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#4C9A8C",
  },
  banner: {
    borderRadius: 18,
    padding: 16,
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
    marginTop: 4,
  },
  statementCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    minHeight: 140,
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(58,46,42,0.06)",
  },
  statement: {
    color: "#243044",
    fontFamily: fonts.extrabold,
    fontSize: 20,
    lineHeight: 28,
  },
  answerRow: { flexDirection: "row", gap: 12 },
  mythBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#E86A5B",
    borderRadius: 16,
    paddingVertical: 16,
  },
  factBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#3D8B88",
    borderRadius: 16,
    paddingVertical: 16,
  },
  answerText: {
    color: "#fff",
    fontFamily: fonts.extrabold,
    fontSize: 17,
  },
  feedbackCard: {
    backgroundColor: "#E8F6F2",
    borderRadius: 18,
    padding: 16,
    gap: 8,
  },
  feedbackScore: {
    fontFamily: fonts.extrabold,
    fontSize: 17,
  },
  guess: {
    color: "#6B625B",
    fontFamily: fonts.semibold,
    fontSize: 13,
  },
  feedbackBody: {
    color: "#3A2E2A",
    fontFamily: fonts.semibold,
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 6,
  },
  nextBtn: {
    backgroundColor: "#E86A5B",
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: "center",
  },
  scoreTitle: {
    color: "#243044",
    fontFamily: fonts.extrabold,
    fontSize: 28,
  },
  factCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 14,
    borderLeftWidth: 5,
    borderLeftColor: "#3D8B88",
  },
  factLabel: {
    color: "#3D8B88",
    fontFamily: fonts.extrabold,
    fontSize: 12,
    marginBottom: 4,
  },
  factText: {
    color: "#243044",
    fontFamily: fonts.extrabold,
    fontSize: 16,
    lineHeight: 22,
  },
  factExplain: {
    color: "#6B625B",
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 6,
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
  emptyTitle: {
    color: "#243044",
    fontFamily: fonts.extrabold,
    fontSize: 20,
    marginBottom: 8,
  },
  emptyBody: {
    color: "#6B625B",
    fontFamily: fonts.semibold,
    fontSize: 14,
    lineHeight: 20,
  },
});
