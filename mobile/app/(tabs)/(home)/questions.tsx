import { useCallback, useState } from "react";
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useFocusEffect, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { api } from "@/lib/api";
import { SpeechBubbleCard } from "@/components/SpeechBubbleCard";
import { Empty, Loading } from "@/components/ui";
import { BrandMark } from "@/components/BrandMark";
import { colors, fonts, spacing } from "@/constants/theme";

type Question = {
  id: string;
  title: string;
  description: string;
  subtopics: Array<{ id: string; title: string; description?: string }>;
};

export default function QuestionsScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const gap = 12;
  const horizontal = spacing.md;
  const cardWidth = Math.floor((width - horizontal * 2 - gap) / 2);

  const load = useCallback(async () => {
    const data = await api<Question[]>("/api/content/public/questions");
    setQuestions(data);
  }, []);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      load()
        .catch(() => setQuestions([]))
        .finally(() => setLoading(false));
    }, [load])
  );

  if (loading) return <Loading />;

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.topBar}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backBtn}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <Ionicons name="chevron-back" size={20} color="#3A2E2A" />
        </Pressable>
        <BrandMark size={28} />
        <Text style={styles.topTitle}>Parent questions</Text>
      </View>

      <FlatList
        data={questions}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <Text style={styles.lead}>
            What would you like to know? Pick a question, then choose a topic.
          </Text>
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            tintColor={colors.accent}
            onRefresh={async () => {
              setRefreshing(true);
              await load().finally(() => setRefreshing(false));
            }}
          />
        }
        ListEmptyComponent={
          <Empty text="No published questions yet. Pull to refresh." />
        }
        renderItem={({ item, index }) => {
          const theme =
            colors.questionCards[index % colors.questionCards.length];
          return (
            <Animated.View
              entering={FadeInDown.delay(index * 40).duration(280)}
              style={{ width: cardWidth }}
            >
              <SpeechBubbleCard
                title={item.title}
                borderColor={theme.border}
                arrowColor={theme.arrow}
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
              />
            </Animated.View>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#FFF8F4",
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: spacing.md,
    paddingBottom: 8,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  topTitle: {
    flex: 1,
    color: "#3A2E2A",
    fontFamily: fonts.extrabold,
    fontSize: 18,
  },
  lead: {
    color: "#6E7786",
    fontFamily: fonts.semibold,
    fontSize: 15,
    lineHeight: 21,
    marginBottom: 14,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.md,
    paddingBottom: 100,
  },
  row: {
    gap: 12,
    marginBottom: 2,
  },
});
