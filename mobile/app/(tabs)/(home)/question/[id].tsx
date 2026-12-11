import { useCallback, useState } from "react";
import {
  Image,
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
import {
  getFavourites,
  saveFavourites,
  type Favourite,
} from "@/lib/storage";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Empty } from "@/components/ui";
import { Toast } from "@/components/Toast";
import { BrandMark } from "@/components/BrandMark";
import { PressScale } from "@/components/PressScale";
import { coverBackground } from "@/constants/cover";
import { fonts, spacing } from "@/constants/theme";

type Subtopic = { id: string; title: string; description?: string };

const ROW_COLORS = ["#F6E3D6", "#D7EEE8", "#E8E4F6", "#F3E8D8", "#DCEAF5"];

export default function QuestionScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    id: string;
    title?: string;
    description?: string;
    subtopics?: string;
  }>();
  const [favourites, setFavourites] = useState<Favourite[]>([]);
  const [toast, setToast] = useState("");

  const subtopics: Subtopic[] = params.subtopics
    ? JSON.parse(params.subtopics)
    : [];

  const looksLikeAges = subtopics.some((s) =>
    /year|under|over|age|early/i.test(s.title)
  );

  const questionId = params.id;
  const questionTitle = params.title || "Question";
  const saved = favourites.some(
    (f) => f.id === questionId && f.kind === "question"
  );

  useFocusEffect(
    useCallback(() => {
      getFavourites().then(setFavourites).catch(() => setFavourites([]));
    }, [])
  );

  async function toggleFavourite() {
    if (!questionId) return;
    const next = saved
      ? favourites.filter((f) => !(f.id === questionId && f.kind === "question"))
      : [
          ...favourites,
          {
            id: questionId,
            title: questionTitle,
            kind: "question" as const,
            subtitle: looksLikeAges
              ? "Parent question · ages"
              : "Parent question",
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
          <PressScale
            haptic
            onPress={toggleFavourite}
            style={styles.iconBtn}
            accessibilityLabel={
              saved ? "Remove from favourites" : "Save to favourites"
            }
          >
            <Ionicons
              name={saved ? "star" : "star-outline"}
              size={18}
              color={saved ? "#F0A07A" : "#3A2E2A"}
            />
          </PressScale>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headerRow}>
            <Image source={coverBackground} style={styles.avatar} />
            <View style={styles.headerCopy}>
              <Text style={styles.kicker}>Your question</Text>
              <Text style={styles.title}>
                {looksLikeAges ? "Choose an age" : "Choose a topic"}
              </Text>
              <Text style={styles.meta}>
                {subtopics.length}{" "}
                {subtopics.length === 1 ? "subtopic" : "subtopics"}
                {looksLikeAges
                  ? " · From early years to older children"
                  : " · Ages, strategies, and next steps"}
              </Text>
            </View>
          </View>

          <LinearGradient
            colors={["#4FA3A0", "#3D8B88", "#2F6B63"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.questionCard}
          >
            <View style={styles.questionChip}>
              <Ionicons name="chatbubble-ellipses" size={12} color="#2F6B63" />
              <Text style={styles.questionChipText}>Your question</Text>
            </View>
            <Text style={styles.questionTitle}>{questionTitle}</Text>
          </LinearGradient>

          {!subtopics.length ? (
            <Empty
              title="No topics yet"
              text="No topics published for this question yet."
              icon="layers-outline"
            />
          ) : (
            <View style={styles.list}>
              {subtopics.map((item, index) => {
                const bg = ROW_COLORS[index % ROW_COLORS.length];
                return (
                  <Animated.View
                    key={item.id}
                    entering={FadeInDown.delay(Math.min(index, 8) * 40).duration(
                      280
                    )}
                  >
                    <PressScale
                      haptic
                      accessibilityLabel={item.title}
                      onPress={() => router.push(`/subtopic/${item.id}`)}
                      style={[styles.row, { backgroundColor: bg }]}
                    >
                      <Image source={coverBackground} style={styles.rowThumb} />
                      <View style={styles.rowCopy}>
                        <Text style={styles.rowTitle} numberOfLines={2}>
                          {item.title}
                        </Text>
                        <Text style={styles.rowMeta}>
                          {looksLikeAges
                            ? "Explore this stage"
                            : "Explore this topic"}
                        </Text>
                      </View>
                      <View style={styles.rowArrow}>
                        <Ionicons
                          name="chevron-forward"
                          size={16}
                          color="#fff"
                        />
                      </View>
                    </PressScale>
                  </Animated.View>
                );
              })}
            </View>
          )}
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
  scroll: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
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
  questionCard: {
    borderRadius: 22,
    padding: 18,
    overflow: "hidden",
  },
  questionChip: {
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
  questionChipText: {
    color: "#2F6B63",
    fontFamily: fonts.bold,
    fontSize: 12,
  },
  questionTitle: {
    color: "#fff",
    fontFamily: fonts.extrabold,
    fontSize: 20,
    lineHeight: 26,
  },
  list: {
    gap: 10,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 18,
    padding: 12,
  },
  rowThumb: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: "#fff",
  },
  rowCopy: {
    flex: 1,
    minWidth: 0,
  },
  rowTitle: {
    color: "#3A2E2A",
    fontFamily: fonts.extrabold,
    fontSize: 15,
    lineHeight: 20,
  },
  rowMeta: {
    color: "#6B625B",
    fontFamily: fonts.semibold,
    fontSize: 12,
    marginTop: 2,
  },
  rowArrow: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#243044",
    alignItems: "center",
    justifyContent: "center",
  },
});
