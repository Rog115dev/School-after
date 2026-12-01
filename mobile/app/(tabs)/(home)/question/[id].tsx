import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { Empty } from "@/components/ui";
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

  const subtopics: Subtopic[] = params.subtopics
    ? JSON.parse(params.subtopics)
    : [];

  const looksLikeAges = subtopics.some((s) =>
    /year|under|over|age|early/i.test(s.title)
  );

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
            style={styles.backBtn}
            accessibilityRole="button"
            accessibilityLabel="Back"
          >
            <Ionicons name="chevron-back" size={20} color="#3A2E2A" />
          </Pressable>
          <Text style={styles.countLabel}>
            {subtopics.length} {subtopics.length === 1 ? "subtopic" : "subtopics"}
          </Text>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.pageTitle}>
            {looksLikeAges ? "Choose an age" : "Choose a topic"}
          </Text>
          <Text style={styles.pageSub}>
            {looksLikeAges
              ? "From early years to older children."
              : "Ages, strategies, and next steps."}
          </Text>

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
            <Text style={styles.questionTitle}>
              {params.title || "Question"}
            </Text>
          </LinearGradient>

          {!subtopics.length ? (
            <Empty text="No topics published for this question yet." />
          ) : (
            <View style={styles.list}>
              {subtopics.map((item, index) => {
                const bg = ROW_COLORS[index % ROW_COLORS.length];
                return (
                  <Pressable
                    key={item.id}
                    accessibilityRole="button"
                    accessibilityLabel={item.title}
                    onPress={() => router.push(`/subtopic/${item.id}`)}
                    style={({ pressed }) => [
                      styles.row,
                      { backgroundColor: bg, opacity: pressed ? 0.92 : 1 },
                    ]}
                  >
                    <Image source={coverBackground} style={styles.rowThumb} />
                    <View style={styles.rowCopy}>
                      <Text style={styles.rowTitle} numberOfLines={2}>
                        {item.title}
                      </Text>
                      <Text style={styles.rowMeta}>
                        {looksLikeAges ? "Explore this stage" : "Explore this topic"}
                      </Text>
                    </View>
                    <View style={styles.rowArrow}>
                      <Ionicons name="chevron-forward" size={16} color="#fff" />
                    </View>
                  </Pressable>
                );
              })}
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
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
    gap: 12,
    paddingHorizontal: spacing.md,
    paddingBottom: 6,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(58,46,42,0.08)",
  },
  countLabel: {
    color: "#6B5A54",
    fontFamily: fonts.medium,
    fontSize: 13,
  },
  scroll: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.md,
    paddingBottom: 110,
  },
  pageTitle: {
    color: "#3A2E2A",
    fontFamily: fonts.extrabold,
    fontSize: 26,
    letterSpacing: -0.4,
    marginTop: 6,
    marginBottom: 4,
  },
  pageSub: {
    color: "#6B625B",
    fontFamily: fonts.semibold,
    fontSize: 15,
    marginBottom: 16,
  },
  questionCard: {
    borderRadius: 22,
    padding: 18,
    marginBottom: 18,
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
    letterSpacing: -0.3,
  },
  list: {
    gap: 12,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 76,
    borderRadius: 18,
    paddingLeft: 12,
    paddingRight: 12,
    paddingVertical: 12,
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
    gap: 2,
  },
  rowTitle: {
    color: "#3A2E2A",
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 21,
  },
  rowMeta: {
    color: "#6B625B",
    fontFamily: fonts.semibold,
    fontSize: 12,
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
