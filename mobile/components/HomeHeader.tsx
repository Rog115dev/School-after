import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { LoopingHeroVideo } from "@/components/LoopingHeroVideo";
import { BrandMark } from "@/components/BrandMark";
import { coverBackground, coverQuestion } from "@/constants/cover";
import { fonts } from "@/constants/theme";

type Props = {
  favouriteCount: number;
  tipLabels: string[];
  onQuestions: () => void;
  onTips: () => void;
  onMyth: () => void;
  onSaved: () => void;
  onNotes: () => void;
  onHero: () => void;
};

export function HomeHeader({
  favouriteCount,
  tipLabels,
  onQuestions,
  onTips,
  onMyth,
  onSaved,
  onNotes,
  onHero,
}: Props) {
  const { width } = useWindowDimensions();
  const pad = Math.max(14, Math.min(20, width * 0.045));
  const heroHeight = Math.max(168, Math.min(210, width * 0.48));
  const mascot = Math.max(96, Math.min(130, width * 0.3));
  const iconSize = Math.max(52, Math.min(62, (width - pad * 2 - 40) / 5));

  const shortcuts = [
    { label: "Questions", icon: "chatbubbles" as const, color: "#F2785C", onPress: onQuestions },
    { label: "Tips", icon: "bulb" as const, color: "#E6B422", onPress: onTips },
    { label: "Myth game", icon: "game-controller" as const, color: "#8B6CCF", onPress: onMyth },
    {
      label: favouriteCount ? `Saved ${favouriteCount}` : "Saved",
      icon: "heart" as const,
      color: "#E56B9A",
      onPress: onSaved,
    },
    { label: "Notes", icon: "create" as const, color: "#4FA3E0", onPress: onNotes },
  ];

  return (
    <View style={{ paddingHorizontal: pad, paddingBottom: 8 }}>
      <View style={styles.topRow}>
        <Image source={coverBackground} style={styles.avatar} />
        <View style={styles.topCopy}>
          <Text style={styles.brandLine}>Speech & Language Essentials</Text>
          <Text style={styles.hello}>Hello, families</Text>
        </View>
        <BrandMark size={28} />
      </View>

      <Pressable
        onPress={onHero}
        style={({ pressed }) => [styles.heroWrap, pressed && { opacity: 0.96 }]}
      >
        <LinearGradient
          colors={["#F2785C", "#E85A4F", "#D94A55"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.hero, { minHeight: heroHeight }]}
        >
          <View
            pointerEvents="none"
            style={[styles.heroGlow, { top: -30, right: -20, backgroundColor: "rgba(255,230,180,0.35)" }]}
          />
          <View
            pointerEvents="none"
            style={[styles.heroGlow, { bottom: -40, left: -30, backgroundColor: "rgba(255,255,255,0.18)" }]}
          />
          <View style={styles.heroRow}>
            <View style={styles.heroText}>
              <Text style={styles.heroKicker}>Your first step</Text>
              <Text
                style={[
                  styles.heroTitle,
                  { fontSize: width < 360 ? 20 : 22, lineHeight: width < 360 ? 26 : 28 },
                ]}
              >
                {coverQuestion}
              </Text>
              <Text style={styles.heroSub}>Little moments. Big love. We’re with you.</Text>
            </View>
            <LoopingHeroVideo style={{ width: mascot, height: mascot * 1.15 }} />
          </View>
          <View style={styles.progressTrack}>
            <View style={styles.progressFill} />
            <View style={styles.progressThumb} />
          </View>
        </LinearGradient>
      </Pressable>

      <View style={styles.shortcutRow}>
        {shortcuts.map((item) => (
          <Pressable
            key={item.label}
            onPress={item.onPress}
            style={({ pressed }) => [styles.shortcut, pressed && { opacity: 0.85 }]}
          >
            <View
              style={[
                styles.shortcutIcon,
                { width: iconSize, height: iconSize, borderRadius: iconSize / 2, backgroundColor: item.color },
              ]}
            >
              <Ionicons name={item.icon} size={iconSize * 0.42} color="#fff" />
            </View>
            <Text style={styles.shortcutLabel} numberOfLines={1}>
              {item.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <Pressable
        onPress={onQuestions}
        style={({ pressed }) => [styles.featureCard, styles.peachCard, pressed && { opacity: 0.92 }]}
      >
        <View style={styles.featureCopy}>
          <Text style={styles.featureTitle}>Parent questions</Text>
          <Text style={styles.featureBody}>
            Real parent questions — each opens into clear topics you can explore.
          </Text>
        </View>
        <View style={styles.featureMedia}>
          <Image source={coverBackground} style={styles.featureThumb} />
          <View style={styles.featureArrow}>
            <Ionicons name="arrow-up" size={16} color="#fff" style={{ transform: [{ rotate: "45deg" }] }} />
          </View>
        </View>
      </Pressable>

      <Pressable
        onPress={onTips}
        style={({ pressed }) => [styles.featureCard, styles.mintCard, pressed && { opacity: 0.92 }]}
      >
        <View style={styles.featureCopy}>
          <Text style={styles.featureTitle}>Top tips</Text>
          <Text style={styles.featureBody}>
            Gentle ideas for home that help every little voice feel heard.
          </Text>
          <View style={styles.chipRow}>
            {(tipLabels.length ? tipLabels : ["Wait time", "Follow their lead", "Comment more"])
              .slice(0, 4)
              .map((label) => (
                <View key={label} style={styles.chip}>
                  <Text style={styles.chipText} numberOfLines={1}>
                    {label}
                  </Text>
                </View>
              ))}
          </View>
        </View>
        <Image source={coverBackground} style={styles.tipThumb} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 14,
    marginTop: 4,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: "#fff",
  },
  topCopy: {
    flex: 1,
    minWidth: 0,
  },
  brandLine: {
    color: "#8A7B72",
    fontFamily: fonts.semibold,
    fontSize: 12,
    marginBottom: 2,
  },
  hello: {
    color: "#3A2E2A",
    fontFamily: fonts.extrabold,
    fontSize: 20,
    letterSpacing: -0.3,
  },
  heroWrap: {
    marginBottom: 16,
  },
  hero: {
    borderRadius: 28,
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 14,
    overflow: "hidden",
  },
  heroGlow: {
    position: "absolute",
    width: 140,
    height: 140,
    borderRadius: 70,
  },
  heroRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  heroText: {
    flex: 1,
    minWidth: 0,
    paddingRight: 4,
  },
  heroKicker: {
    color: "rgba(255,255,255,0.85)",
    fontFamily: fonts.bold,
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 0.4,
    marginBottom: 6,
  },
  heroTitle: {
    color: "#fff",
    fontFamily: fonts.extrabold,
    letterSpacing: -0.4,
    marginBottom: 6,
  },
  heroSub: {
    color: "rgba(255,255,255,0.9)",
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 18,
  },
  progressTrack: {
    marginTop: 14,
    height: 6,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.28)",
    justifyContent: "center",
  },
  progressFill: {
    width: "38%",
    height: 6,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.9)",
  },
  progressThumb: {
    position: "absolute",
    left: "34%",
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#fff",
  },
  shortcutRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  shortcut: {
    alignItems: "center",
    width: "19%",
  },
  shortcutIcon: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  shortcutLabel: {
    color: "#5C534C",
    fontFamily: fonts.bold,
    fontSize: 11,
    textAlign: "center",
  },
  featureCard: {
    borderRadius: 24,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    gap: 12,
    overflow: "hidden",
  },
  peachCard: {
    backgroundColor: "#F8E4D8",
  },
  mintCard: {
    backgroundColor: "#D9EEE8",
  },
  featureCopy: {
    flex: 1,
    minWidth: 0,
  },
  featureTitle: {
    color: "#3A2E2A",
    fontFamily: fonts.extrabold,
    fontSize: 18,
    marginBottom: 6,
  },
  featureBody: {
    color: "#6B625B",
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 18,
  },
  featureMedia: {
    alignItems: "flex-end",
    justifyContent: "space-between",
  },
  featureThumb: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: "#fff",
  },
  featureArrow: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#3A2E2A",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 10,
  },
  chip: {
    backgroundColor: "rgba(255,255,255,0.75)",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  chipText: {
    color: "#3A2E2A",
    fontFamily: fonts.bold,
    fontSize: 11,
    maxWidth: 110,
  },
  tipThumb: {
    width: 72,
    height: 96,
    borderRadius: 36,
    alignSelf: "flex-end",
    borderWidth: 2,
    borderColor: "#fff",
  },
});
