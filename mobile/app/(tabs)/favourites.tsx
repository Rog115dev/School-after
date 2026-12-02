import { useCallback, useState } from "react";
import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { api } from "@/lib/api";
import { getFavourites, type Favourite } from "@/lib/storage";
import { coverBackground } from "@/constants/cover";
import { fonts, spacing } from "@/constants/theme";

type PublicQuestion = {
  id: string;
  title: string;
  description: string;
  subtopics: Array<{ id: string; title: string; description?: string }>;
};

export default function FavouritesScreen() {
  const [items, setItems] = useState<Favourite[]>([]);
  const router = useRouter();

  useFocusEffect(
    useCallback(() => {
      getFavourites().then(setItems);
    }, [])
  );

  const countLabel =
    items.length === 1 ? "1 saved item" : `${items.length} saved items`;

  return (
    <View style={styles.screen}>
      <LinearGradient
        colors={["#F8D7C8", "#F4EFEA", "#E8F3F6"]}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
      />
      <SafeAreaView style={styles.flex} edges={["top"]}>
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
          ListHeaderComponent={
            <View style={styles.header}>
              <View style={styles.headerRow}>
                <Image source={coverBackground} style={styles.avatar} />
                <View style={styles.headerCopy}>
                  <Text style={styles.kicker}>Kept with love</Text>
                  <Text style={styles.title}>Favourites</Text>
                  <Text style={styles.subtitle}>Saved questions & tips</Text>
                </View>
              </View>
              {items.length > 0 ? (
                <Text style={styles.count}>{countLabel}</Text>
              ) : null}
            </View>
          }
          ListEmptyComponent={
            <View style={styles.emptyCard}>
              <View style={styles.emptyAvatarRing}>
                <Image source={coverBackground} style={styles.emptyAvatar} />
              </View>
              <Text style={styles.emptyTitle}>Nothing saved yet</Text>
              <Text style={styles.emptyBody}>
                Tap the star on a topic to keep it close for later.
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Browse questions"
                onPress={() => router.push("/(tabs)/(home)/questions")}
                style={({ pressed }) => [
                  styles.browseBtn,
                  pressed && { opacity: 0.9 },
                ]}
              >
                <Ionicons name="chatbubble-ellipses" size={16} color="#fff" />
                <Text style={styles.browseText}>Browse questions</Text>
              </Pressable>
            </View>
          }
          renderItem={({ item, index }) => (
            <Animated.View
              entering={FadeInDown.delay(Math.min(index, 8) * 40).duration(280)}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={item.title}
                onPress={async () => {
                  if (item.kind === "subtopic") {
                    router.push(`/subtopic/${item.id}`);
                    return;
                  }
                  if (item.kind === "topTip") {
                    router.push(`/(tabs)/tips/${item.id}`);
                    return;
                  }
                  if (item.kind === "question") {
                    try {
                      const questions = await api<PublicQuestion[]>(
                        "/api/content/public/questions"
                      );
                      const question = questions.find((q) => q.id === item.id);
                      if (!question) {
                        router.push("/(tabs)/(home)/questions");
                        return;
                      }
                      router.push({
                        pathname: "/question/[id]",
                        params: {
                          id: question.id,
                          title: question.title,
                          description: question.description,
                          subtopics: JSON.stringify(question.subtopics),
                        },
                      });
                    } catch {
                      router.push("/(tabs)/(home)/questions");
                    }
                  }
                }}
                style={({ pressed }) => [
                  styles.card,
                  pressed && { opacity: 0.94 },
                ]}
              >
                <Image source={coverBackground} style={styles.thumb} />
                <View style={styles.cardCopy}>
                  <Text style={styles.cardKind}>
                    {item.kind === "topTip"
                      ? "Saved tip"
                      : item.kind === "question"
                        ? "Saved question"
                        : "Saved topic"}
                  </Text>
                  <Text style={styles.cardTitle} numberOfLines={2}>
                    {item.title}
                  </Text>
                  {item.subtitle ? (
                    <Text style={styles.cardSub} numberOfLines={1}>
                      {item.subtitle}
                    </Text>
                  ) : null}
                </View>
                <View style={styles.chevron}>
                  <Ionicons name="chevron-forward" size={16} color="#6B625B" />
                </View>
              </Pressable>
            </Animated.View>
          )}
        />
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
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.md,
    paddingBottom: 110,
    gap: 12,
  },
  header: {
    marginBottom: 4,
    paddingTop: spacing.screenTop,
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
    color: "#C44758",
    fontFamily: fonts.semibold,
    fontSize: 13,
    fontStyle: "italic",
    marginBottom: 2,
  },
  title: {
    color: "#243044",
    fontFamily: fonts.extrabold,
    fontSize: 34,
    letterSpacing: -0.6,
    lineHeight: 38,
  },
  subtitle: {
    color: "#6B625B",
    fontFamily: fonts.semibold,
    fontSize: 15,
    marginTop: 2,
  },
  count: {
    color: "#C44758",
    fontFamily: fonts.bold,
    fontSize: 13,
    marginTop: 14,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    paddingVertical: 16,
    paddingLeft: 16,
    paddingRight: 8,
    borderWidth: 1,
    borderColor: "rgba(58,46,42,0.06)",
    shadowColor: "#243044",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  thumb: {
    width: 52,
    height: 52,
    borderRadius: 26,
  },
  cardCopy: {
    flex: 1,
    gap: 2,
  },
  cardKind: {
    color: "#C44758",
    fontFamily: fonts.bold,
    fontSize: 11,
    letterSpacing: 0.2,
  },
  cardTitle: {
    color: "#243044",
    fontFamily: fonts.extrabold,
    fontSize: 16,
    lineHeight: 21,
  },
  cardSub: {
    color: "#6B625B",
    fontFamily: fonts.semibold,
    fontSize: 13,
    marginTop: 2,
  },
  chevron: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#F3EEE9",
    alignItems: "center",
    justifyContent: "center",
  },
  emptyCard: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    paddingVertical: 28,
    paddingHorizontal: 22,
    borderWidth: 1,
    borderColor: "rgba(58,46,42,0.06)",
  },
  emptyAvatarRing: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: "#FCE8E4",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  emptyAvatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
  },
  emptyTitle: {
    color: "#243044",
    fontFamily: fonts.extrabold,
    fontSize: 17,
    marginBottom: 8,
    textAlign: "center",
  },
  emptyBody: {
    color: "#6B625B",
    fontFamily: fonts.semibold,
    fontSize: 15,
    lineHeight: 21,
    textAlign: "center",
    marginBottom: 18,
  },
  browseBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#E86A5B",
    borderRadius: 18,
    paddingHorizontal: 22,
    paddingVertical: 12,
  },
  browseText: {
    color: "#fff",
    fontFamily: fonts.extrabold,
    fontSize: 15,
  },
});
