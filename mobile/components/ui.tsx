import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type ViewStyle,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { coverBackground } from "@/constants/cover";
import { Image } from "react-native";
import { colors, fonts, peach, radii, spacing } from "@/constants/theme";

export function Screen({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  return <View style={[styles.screen, style]}>{children}</View>;
}

export function Title({ children }: { children: React.ReactNode }) {
  return <Text style={styles.title}>{children}</Text>;
}

export function Subtitle({ children }: { children: React.ReactNode }) {
  return <Text style={styles.subtitle}>{children}</Text>;
}

export function Card({
  children,
  onPress,
  accent,
}: {
  children: React.ReactNode;
  onPress?: () => void;
  accent?: string;
}) {
  const content = (
    <View
      style={[
        styles.card,
        accent ? { borderLeftColor: accent, borderLeftWidth: 5 } : null,
      ]}
    >
      {children}
    </View>
  );
  if (!onPress) return content;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [{ opacity: pressed ? 0.85 : 1 }]}
    >
      {content}
    </Pressable>
  );
}

export function Button({
  label,
  onPress,
  variant = "primary",
  disabled,
}: {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "danger";
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        variant === "secondary" && styles.buttonSecondary,
        variant === "danger" && styles.buttonDanger,
        (pressed || disabled) && { opacity: 0.7 },
      ]}
    >
      <Text
        style={[
          styles.buttonText,
          variant !== "primary" && { color: colors.brandDark },
          variant === "danger" && { color: colors.danger },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function Field(props: TextInputProps & { label: string }) {
  const { label, style, ...rest } = props;
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.muted}
        style={[styles.input, style]}
        {...rest}
      />
    </View>
  );
}

/** Full-screen peach loader — matches Figma tone, not cold blue sky. */
export function Loading() {
  return (
    <View style={styles.loading}>
      <LinearGradient
        colors={[...peach.gradient]}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.loadingCard}>
        <ActivityIndicator color={peach.coral} size="large" />
        <Text style={styles.loadingText}>Loading…</Text>
      </View>
    </View>
  );
}

/** Soft peach placeholder blocks for first-load middles. */
export function SkeletonBlock({
  height = 72,
  radius = 18,
  style,
}: {
  height?: number;
  radius?: number;
  style?: ViewStyle;
}) {
  return (
    <View
      style={[
        styles.skeleton,
        { height, borderRadius: radius },
        style,
      ]}
    />
  );
}

export function SkeletonList({ count = 3 }: { count?: number }) {
  return (
    <View style={styles.skeletonList}>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonBlock key={i} height={88} />
      ))}
    </View>
  );
}

/** Warm empty card used across tips / questions / notes. */
export function Empty({
  text,
  title = "Nothing here yet",
  icon = "heart-outline",
}: {
  text: string;
  title?: string;
  icon?: keyof typeof Ionicons.glyphMap;
}) {
  return (
    <View style={styles.emptyCard}>
      <View style={styles.emptyAvatarRing}>
        <Image source={coverBackground} style={styles.emptyAvatar} />
        <View style={styles.emptyIconChip}>
          <Ionicons name={icon} size={14} color={peach.coralDeep} />
        </View>
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyBody}>{text}</Text>
    </View>
  );
}

export function ListRow({
  icon,
  label,
  onPress,
}: {
  icon: string;
  label: string;
  onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.listRow, pressed && { opacity: 0.8 }]}
    >
      <View style={styles.listIcon}>
        <Text style={styles.listIconText}>{icon}</Text>
      </View>
      <Text style={styles.listLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: peach.bg,
    padding: spacing.lg,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: peach.ink,
    letterSpacing: -0.4,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 17,
    color: peach.muted,
    lineHeight: 22,
    marginBottom: spacing.lg,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: "rgba(58,46,42,0.08)",
  },
  button: {
    backgroundColor: peach.coralDeep,
    borderRadius: radii.pill,
    paddingVertical: 14,
    paddingHorizontal: 18,
    alignItems: "center",
  },
  buttonSecondary: {
    backgroundColor: "#F6E3D6",
  },
  buttonDanger: {
    backgroundColor: "#FDE8E6",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 18,
  },
  field: {
    marginBottom: spacing.md,
  },
  label: {
    fontWeight: "700",
    color: peach.ink,
    marginBottom: 6,
    fontSize: 16,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: "rgba(58,46,42,0.08)",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 18,
    color: peach.ink,
  },
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: peach.bg,
    padding: spacing.lg,
  },
  loadingCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    paddingVertical: 28,
    paddingHorizontal: 36,
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: "rgba(58,46,42,0.08)",
  },
  loadingText: {
    color: peach.muted,
    fontFamily: fonts.bold,
    fontSize: 15,
  },
  skeleton: {
    backgroundColor: peach.skeleton,
    width: "100%",
  },
  skeletonList: {
    gap: 12,
    paddingTop: 8,
  },
  emptyCard: {
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 22,
    paddingVertical: 28,
    paddingHorizontal: 22,
    borderWidth: 1,
    borderColor: "rgba(58,46,42,0.08)",
    marginTop: spacing.md,
  },
  emptyAvatarRing: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 3,
    borderColor: "#fff",
    marginBottom: 14,
    shadowColor: peach.ink,
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  emptyAvatar: {
    width: "100%",
    height: "100%",
    borderRadius: 36,
  },
  emptyIconChip: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: peach.download,
    borderWidth: 2,
    borderColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: {
    color: peach.ink,
    fontFamily: fonts.extrabold,
    fontSize: 20,
    letterSpacing: -0.3,
    marginBottom: 6,
    textAlign: "center",
  },
  emptyBody: {
    color: peach.muted,
    fontFamily: fonts.semibold,
    fontSize: 15,
    lineHeight: 21,
    textAlign: "center",
  },
  listRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(58,46,42,0.08)",
  },
  listIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: peach.coral,
    alignItems: "center",
    justifyContent: "center",
  },
  listIconText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  listLabel: {
    flex: 1,
    color: peach.ink,
    fontWeight: "700",
    fontSize: 17,
  },
});
