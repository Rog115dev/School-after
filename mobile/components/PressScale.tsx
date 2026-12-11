import { type ReactNode } from "react";
import {
  Pressable,
  type AccessibilityRole,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { press } from "@/constants/theme";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type Props = {
  children: ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  haptic?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityRole?: AccessibilityRole;
  accessibilityLabel?: string;
  accessibilityState?: { selected?: boolean; disabled?: boolean };
};

/** Soft scale + opacity press target for Figma-toned parent flows. */
export function PressScale({
  children,
  onPress,
  disabled,
  haptic = false,
  style,
  accessibilityRole = "button",
  accessibilityLabel,
  accessibilityState,
}: Props) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  function setPressed(next: boolean) {
    scale.value = withSpring(next ? press.scale : 1, {
      damping: 18,
      stiffness: 320,
    });
    opacity.value = withSpring(next ? press.opacity : 1, {
      damping: 18,
      stiffness: 320,
    });
  }

  return (
    <AnimatedPressable
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={accessibilityState}
      disabled={disabled}
      onPressIn={() => {
        if (disabled) return;
        setPressed(true);
      }}
      onPressOut={() => setPressed(false)}
      onPress={() => {
        if (disabled || !onPress) return;
        if (haptic) {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
        onPress();
      }}
      style={[animatedStyle, style]}
    >
      {children}
    </AnimatedPressable>
  );
}
