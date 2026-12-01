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

const TIP_CHIPS: Array<{ label: string; icon: keyof typeof Ionicons.glyphMap }> = [
  { label: "Wait time", icon: "time-outline" },
  { label: "Follow their lead", icon: "walk-outline" },
  { label: "Comment more", icon: "chatbubble-ellipses-outline" },
  { label: "Everyday routines", icon: "home-outline" },
];

type Props = {
  favouriteCount: number;
  onQuestions: () => void;
  onTips: () => void;
  onMyth: () => void;
  onSaved: () => void;
  onNotes: () => void;
  onHero: () => void;
  onNotify?: () => void;
};

export function HomeHeader({
  favouriteCount,
  onQuestions,
  onTips,
  onMyth,
  onSaved,
  onNotes,
  onHero,
  onNotify,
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
        <Pressable
          onPress={onNotify}
          hitSlop={8}
          style={({ pressed }) => [styles.notifyBtn, pressed && { opacity: 0.85 }]}
          accessibilityRole="button"
          accessibilityLabel="Notifications"
        >
          <Ionicons name="notifications-outline" size={18} color="#3A2E2A" />
        </Pressable>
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
                {
                  width: iconSize,
                  height: iconSize,
                  borderRadius: iconSize / 2,
                  backgroundColor: item.color,
                },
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
        style={({ pressed }) => [styles.questionsCard, pressed && { opacity: 0.94 }]}
      >
        <View style={styles.questionsCopy}>
          <Text style={styles.featureTitle}>Parent questions</Text>
          <Text style={styles.featureBody}>
            Real parent questions — each opens into clear topics you can explore.
          </Text>
          <View style={styles.questionsArrow}>
            <Ionicons name="arrow-up" size={18} color="#fff" style={{ transform: [{ rotate: "45deg" }] }} />
          </View>
        </View>
        {/* Figma: two overlapping circles on the right, clipped by the card edge */}
        <View pointerEvents="none" style={styles.overlapThumbs}>
          <Image source={coverBackground} style={[styles.overlapThumb, styles.overlapBack]} />
          <Image source={coverBackground} style={[styles.overlapThumb, styles.overlapFront]} />
        </View>
      </Pressable>

      <Pressable
        onPress={onTips}
        style={({ pressed }) => [styles.tipsCard, pressed && { opacity: 0.94 }]}
      >
        <View style={styles.tipsMain}>
          <Text style={styles.featureTitle}>Top tips</Text>
          <Text style={styles.featureBody}>
            Gentle ideas for home that help every little voice feel heard.
          </Text>
          <View style={styles.chipCol}>
            {TIP_CHIPS.map((chip) => (
              <View key={chip.label} style={styles.tipChip}>
                <Ionicons name={chip.icon} size={14} color="#2F6B63" />
                <Text style={styles.tipChipText}>{chip.label}</Text>
              </View>
            ))}
          </View>
        </View>
        <Image source={coverBackground} style={styles.tipOval} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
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
  notifyBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "rgba(58,46,42,0.12)",
    alignItems: "center",
    justifyContent: "center",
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
  questionsCard: {
    backgroundColor: "#F6E3D6",
    borderRadius: 16,
    paddingTop: 16,
    paddingBottom: 16,
    paddingLeft: 16,
    paddingRight: 8,
    marginBottom: 12,
    minHeight: 148,
    overflow: "hidden",
    position: "relative",
    shadowColor: "#3A2E2A",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  questionsCopy: {
    width: "62%",
    maxWidth: 220,
    zIndex: 1,
  },
  questionsArrow: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#243044",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 14,
  },
  overlapThumbs: {
    position: "absolute",
    right: -22,
    top: 12,
    width: 118,
    height: 118,
  },
  overlapThumb: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 3,
    borderColor: "#fff",
    position: "absolute",
  },
  overlapBack: {
    left: 0,
    top: 22,
  },
  overlapFront: {
    right: 6,
    top: 0,
  },
  tipsCard: {
    backgroundColor: "#D7EEE8",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    overflow: "hidden",
    shadowColor: "#3A2E2A",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  tipsMain: {
    flex: 1,
    minWidth: 0,
  },
  featureTitle: {
    color: "#3A2E2A",
    fontFamily: fonts.extrabold,
    fontSize: 18,
    lineHeight: 24,
    marginBottom: 8,
  },
  featureBody: {
    color: "#6B625B",
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 18,
  },
  chipCol: {
    marginTop: 12,
    gap: 8,
  },
  tipChip: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#fff",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  tipChipText: {
    color: "#2F4F4A",
    fontFamily: fonts.bold,
    fontSize: 12,
  },
  tipOval: {
    width: 78,
    height: 110,
    borderRadius: 39,
    flexShrink: 0,
    alignSelf: "center",
    borderWidth: 3,
    borderColor: "#fff",
  },
});
