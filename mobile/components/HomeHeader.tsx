import { useEffect } from "react";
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
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { LoopingHeroVideo } from "@/components/LoopingHeroVideo";
import { BrandMark } from "@/components/BrandMark";
import { coverBackground, coverQuestion } from "@/constants/cover";
import { fonts, spacing } from "@/constants/theme";

/** How long each question slide stays on screen (progress timeline). */
const SLIDE_DURATION_MS = 5000;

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
  const iconSize = Math.max(52, Math.min(62, (width - pad * 2 - 40) / 5));
  const heroRadius = 28;

  const slideProgress = useSharedValue(0);

  useEffect(() => {
    slideProgress.value = 0;
    slideProgress.value = withRepeat(
      withTiming(1, { duration: SLIDE_DURATION_MS, easing: Easing.linear }),
      -1,
      false
    );
    return () => cancelAnimation(slideProgress);
  }, [slideProgress]);

  const progressFillStyle = useAnimatedStyle(() => ({
    width: `${slideProgress.value * 100}%`,
  }));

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
        <View style={styles.avatarWrap}>
          <Image source={coverBackground} style={styles.avatar} />
          <View style={styles.statusDot} />
        </View>
        <View style={styles.topCopy}>
          <Text style={styles.brandLine}>Speech & Language Essentials</Text>
          <Text style={styles.hello}>Hello, families</Text>
        </View>
        <View style={styles.brandWrap}>
          <BrandMark size={26} />
        </View>
        <Pressable
          onPress={onNotify}
          hitSlop={8}
          style={({ pressed }) => [styles.notifyBtn, pressed && { opacity: 0.85 }]}
          accessibilityRole="button"
          accessibilityLabel="Notifications"
        >
          <Ionicons name="notifications-outline" size={18} color="#3A2E2A" />
          <View style={styles.notifyBadge} />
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
          style={[styles.hero, { minHeight: heroHeight, borderRadius: heroRadius }]}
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
            {/* Left 3/5 — question slide + display-time progress */}
            <View style={styles.heroSlide}>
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
              <View style={styles.progressTrack} accessibilityLabel="Question slide timer">
                <Animated.View style={[styles.progressFill, progressFillStyle]} />
              </View>
            </View>
            {/* Right 2/5 — video keeps fixed height; top-right radius matches hero */}
            <LoopingHeroVideo
              style={[
                styles.heroVideo,
                { height: heroHeight, borderTopRightRadius: heroRadius },
              ]}
            />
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
        <View pointerEvents="none" style={styles.overlapThumbs}>
          <View style={styles.overlapAccent} />
          <Image source={coverBackground} style={[styles.overlapThumb, styles.overlapSmall]} />
          <Image source={coverBackground} style={[styles.overlapThumb, styles.overlapLarge]} />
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
        <View pointerEvents="none" style={styles.tipMediaWrap}>
          <Image
            source={require("../assets/top-tips-media.png")}
            style={styles.tipMedia}
            resizeMode="contain"
          />
        </View>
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
    marginTop: spacing.screenTop,
  },
  avatarWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 4,
    borderColor: "#fff",
    backgroundColor: "#fff",
    shadowColor: "#3A2E2A",
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  avatar: {
    width: "100%",
    height: "100%",
    borderRadius: 20,
  },
  statusDot: {
    position: "absolute",
    right: -1,
    bottom: -1,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#F0A07A",
    borderWidth: 2,
    borderColor: "#fff",
  },
  topCopy: {
    flex: 1,
    minWidth: 0,
  },
  brandLine: {
    color: "#757575",
    fontFamily: fonts.bold,
    fontSize: 13,
    marginBottom: 1,
  },
  hello: {
    color: "#3A2E2A",
    fontFamily: fonts.bold,
    fontSize: 17,
    letterSpacing: -0.2,
  },
  brandWrap: {
    backgroundColor: "#fff",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: "rgba(58,46,42,0.08)",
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
  notifyBadge: {
    position: "absolute",
    top: 8,
    right: 9,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#E24B4A",
    borderWidth: 1.5,
    borderColor: "#fff",
  },
  heroWrap: {
    marginBottom: 16,
  },
  hero: {
    paddingLeft: 18,
    paddingTop: 16,
    paddingBottom: 14,
    paddingRight: 0,
    overflow: "hidden",
  },
  heroGlow: {
    position: "absolute",
    width: 140,
    height: 140,
    borderRadius: 70,
  },
  heroRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "flex-start",
    minHeight: 140,
  },
  heroSlide: {
    flex: 3,
    minWidth: 0,
    paddingRight: 10,
    paddingBottom: 2,
    justifyContent: "space-between",
    alignSelf: "stretch",
  },
  heroText: {
    minWidth: 0,
    paddingRight: 4,
  },
  heroVideo: {
    flex: 2,
    minWidth: 0,
    marginTop: -16,
    marginBottom: -14,
    backgroundColor: "#F3FBFE",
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
    marginTop: 12,
    height: 4,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.28)",
    overflow: "hidden",
    justifyContent: "center",
  },
  progressFill: {
    height: 4,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.9)",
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
    paddingVertical: 16,
    paddingLeft: 16,
    paddingRight: 12,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    shadowColor: "#3A2E2A",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  questionsCopy: {
    flex: 1,
    minWidth: 0,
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
    width: 108,
    height: 112,
    flexShrink: 0,
    marginRight: -2,
  },
  overlapAccent: {
    position: "absolute",
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255, 176, 120, 0.55)",
    top: 4,
    left: 28,
    zIndex: 0,
  },
  overlapThumb: {
    position: "absolute",
    borderWidth: 3,
    borderColor: "#fff",
    backgroundColor: "#E8D5C8",
  },
  /** Bottom-left smaller circle (behind) */
  overlapSmall: {
    width: 58,
    height: 58,
    borderRadius: 29,
    left: 0,
    bottom: 0,
    zIndex: 1,
  },
  /** Top-right larger circle (front) */
  overlapLarge: {
    width: 78,
    height: 78,
    borderRadius: 39,
    right: 0,
    top: 0,
    zIndex: 2,
  },
  tipsCard: {
    backgroundColor: "#D7EEE8",
    borderRadius: 16,
    paddingVertical: 14,
    paddingLeft: 16,
    paddingRight: 4,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    overflow: "visible",
    shadowColor: "#3A2E2A",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  tipsMain: {
    flex: 1,
    minWidth: 0,
    paddingRight: 4,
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
  tipMediaWrap: {
    width: 128,
    height: 148,
    flexShrink: 0,
    marginRight: -10,
    marginVertical: -10,
    alignItems: "center",
    justifyContent: "center",
  },
  tipMedia: {
    width: 128,
    height: 148,
  },
});
