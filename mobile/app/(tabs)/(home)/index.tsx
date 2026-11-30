import { useCallback, useState } from "react";
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { api } from "@/lib/api";
import { HomeHeader } from "@/components/HomeHeader";
import { Loading } from "@/components/ui";
import { getFavourites } from "@/lib/storage";
import { coverQuestion } from "@/constants/cover";

type Question = {
  id: string;
  title: string;
  description: string;
  subtopics: Array<{ id: string; title: string }>;
};

type Tip = {
  id: string;
  title: string;
};

function BlurOrb({
  color,
  size,
  style,
}: {
  color: string;
  size: number;
  style?: object;
}) {
  return (
    <View pointerEvents="none" style={[styles.orbWrap, { width: size, height: size }, style]}>
      <View
        style={[
          styles.orbRing,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: color,
            opacity: 0.18,
          },
        ]}
      />
      <View
        style={[
          styles.orbRing,
          {
            width: size * 0.7,
            height: size * 0.7,
            borderRadius: size * 0.35,
            backgroundColor: color,
            opacity: 0.22,
          },
        ]}
      />
    </View>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [tips, setTips] = useState<Tip[]>([]);
  const [favouriteCount, setFavouriteCount] = useState(0);

  const load = useCallback(async () => {
    const [questionData, tipData, favs] = await Promise.all([
      api<Question[]>("/api/content/public/questions"),
      api<Tip[]>("/api/content/public/top-tips").catch(() => [] as Tip[]),
      getFavourites().catch(() => []),
    ]);
    setQuestions(questionData);
    setTips(tipData);
    setFavouriteCount(favs.length);
  }, []);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      load()
        .catch(() => {
          setQuestions([]);
          setTips([]);
        })
        .finally(() => setLoading(false));
    }, [load])
  );

  function openQuestions() {
    router.push("/(tabs)/(home)/questions");
  }

  function openFirstQuestion() {
    const first = questions[0];
    if (!first) {
      openQuestions();
      return;
    }
    router.push({
      pathname: "/question/[id]",
      params: {
        id: first.id,
        title: first.title,
        description: first.description,
        subtopics: JSON.stringify(first.subtopics),
      },
    });
  }

  if (loading) return <Loading />;

  return (
    <View style={styles.screen}>
      <LinearGradient
        colors={["#F8D7C8", "#F4EFEA", "#E8F3F6"]}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
      />
      <BlurOrb
        color="#F2B59A"
        size={width * 0.75}
        style={{ top: -height * 0.02, right: -width * 0.22 }}
      />
      <BlurOrb
        color="#9ED4D0"
        size={width * 0.8}
        style={{ bottom: height * 0.12, right: -width * 0.28 }}
      />

      <SafeAreaView style={styles.flex} edges={["top"]}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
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
        >
          <HomeHeader
            favouriteCount={favouriteCount}
            tipLabels={tips.map((t) => t.title)}
            onQuestions={openQuestions}
            onTips={() => router.push("/(tabs)/tips")}
            onMyth={openFirstQuestion}
            onSaved={() => router.push("/(tabs)/favourites")}
            onNotes={() => router.push("/(tabs)/notes")}
            onHero={openFirstQuestion}
          />
          {/* Keep cover question available for accessibility / SEO of content */}
          <View accessibilityLabel={coverQuestion} />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F4EFEA",
  },
  flex: {
    flex: 1,
  },
  content: {
    paddingBottom: 110,
  },
  orbWrap: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
  orbRing: {
    position: "absolute",
  },
});
