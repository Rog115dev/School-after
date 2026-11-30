import { useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { Redirect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSession } from "@/context/SessionContext";
import { BrandMark } from "@/components/BrandMark";
import { Loading } from "@/components/ui";
import { coverBackground } from "@/constants/cover";
import { colors, fonts } from "@/constants/theme";

const FIELD = "#FFF4EE";
const FIELD_BORDER = "#F3D3C4";
const CORAL = "#F2785C";

export default function GateScreen() {
  const { session, loading, expiredMessage, unlock } = useSession();
  const { width, height } = useWindowDimensions();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (loading) return <Loading />;
  if (session) return <Redirect href="/(tabs)" />;

  async function onUnlock() {
    setBusy(true);
    setError("");
    try {
      await unlock(email.trim(), code.trim());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not unlock. Check your email and school code."
      );
    } finally {
      setBusy(false);
    }
  }

  const canSubmit = !busy && email.trim().length > 0 && code.trim().length > 0;
  const photoHeight = Math.min(Math.max(height * 0.34, 220), 300);

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <LinearGradient
        colors={["#FF9A5C", "#F0785A", "#E85A4F"]}
        locations={[0, 0.55, 1]}
        start={{ x: 0.15, y: 0 }}
        end={{ x: 0.85, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {/* Two Overlay+Blur washes from Figma (#FFE6B4 / white) */}
      <BlurOrb
        color="#FFE6B4"
        size={width * 0.82}
        style={{ top: height * 0.01, left: -width * 0.22 }}
      />
      <BlurOrb
        color="#FFFFFF"
        size={width * 0.9}
        style={{ top: height * 0.06, right: -width * 0.32 }}
      />

      <SafeAreaView style={styles.flex} edges={["top"]}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            bounces={false}
          >
            <View style={[styles.photoFrame, { height: photoHeight }]}>
              <Image
                source={coverBackground}
                resizeMode="cover"
                style={{
                  width: "100%",
                  height: photoHeight * 1.65,
                  marginTop: -photoHeight * 0.28,
                }}
              />
            </View>

            <View style={styles.sheet}>
              <View style={styles.brandRow}>
                <BrandMark size={28} />
                <Text style={styles.brandText}>Speech & Language Essentials</Text>
              </View>

              <Text style={styles.title}>Welcome to a little more support</Text>
              <Text style={styles.lead}>
                Enter your email each time. Your school code is saved on this phone.
              </Text>

              {expiredMessage ? (
                <View style={styles.banner}>
                  <Text style={styles.bannerText}>{expiredMessage}</Text>
                </View>
              ) : null}

              <Text style={styles.label}>Email</Text>
              <View style={styles.field}>
                <Ionicons name="mail-outline" size={18} color="#8E837C" />
                <TextInput
                  style={styles.input}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  autoComplete="email"
                  value={email}
                  onChangeText={setEmail}
                  placeholder="you@email.com"
                  placeholderTextColor="#8E837C"
                />
              </View>

              <Text style={styles.label}>School code</Text>
              <View style={styles.field}>
                <Ionicons name="lock-closed-outline" size={18} color="#8E837C" />
                <TextInput
                  style={styles.input}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  value={code}
                  onChangeText={setCode}
                  placeholder="e.g. DEMO2026"
                  placeholderTextColor="#8E837C"
                />
              </View>

              {error ? <Text style={styles.error}>{error}</Text> : null}

              <Pressable
                onPress={onUnlock}
                disabled={!canSubmit}
                style={({ pressed }) => [
                  styles.button,
                  (!canSubmit || pressed) && { opacity: 0.72 },
                ]}
              >
                <Text style={styles.buttonText}>
                  {busy ? "Checking…" : "Unlock content"}
                </Text>
              </Pressable>
              <Text style={styles.hint}>Your school will provide your code.</Text>
              <SafeAreaView edges={["bottom"]} />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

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
            opacity: 0.12,
          },
        ]}
      />
      <View
        style={[
          styles.orbRing,
          {
            width: size * 0.72,
            height: size * 0.72,
            borderRadius: size * 0.36,
            backgroundColor: color,
            opacity: 0.18,
          },
        ]}
      />
      <View
        style={[
          styles.orbRing,
          {
            width: size * 0.42,
            height: size * 0.42,
            borderRadius: size * 0.21,
            backgroundColor: color,
            opacity: 0.28,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F0785A",
  },
  flex: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
  },
  orbWrap: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
  orbRing: {
    position: "absolute",
  },
  photoFrame: {
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 12,
    borderRadius: 28,
    borderWidth: 3,
    borderColor: "#FFFFFF",
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
  },
  sheet: {
    flexGrow: 1,
    backgroundColor: "#fff",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 18,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 14,
  },
  brandText: {
    flex: 1,
    color: "#1C2430",
    fontFamily: fonts.bold,
    fontSize: 14,
  },
  title: {
    color: "#3A2E2A",
    fontFamily: fonts.extrabold,
    fontSize: 30,
    lineHeight: 36,
    letterSpacing: -0.6,
    marginBottom: 8,
  },
  lead: {
    color: "#6B5A54",
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 21,
    marginBottom: 16,
    fontWeight: 500,
  },
  banner: {
    backgroundColor: "#FFF4D6",
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
  },
  bannerText: {
    color: "#8A6200",
    fontFamily: fonts.semibold,
    lineHeight: 20,
  },
  label: {
    color: "#1A1A1A",
    fontFamily: fonts.extrabold,
    fontSize: 14,
    marginBottom: 6,
  },
  field: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: FIELD,
    borderWidth: 1.5,
    borderColor: FIELD_BORDER,
    borderRadius: 18,
    paddingHorizontal: 14,
    marginBottom: 14,
    minHeight: 52,
  },
  input: {
    flex: 1,
    color: "#1A1A1A",
    fontFamily: fonts.semibold,
    fontSize: 16,
    paddingVertical: 12,
  },
  error: {
    color: colors.danger,
    fontFamily: fonts.semibold,
    marginBottom: 10,
  },
  button: {
    backgroundColor: CORAL,
    borderRadius: 16,
    minHeight: 54,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
  },
  buttonText: {
    color: "#fff",
    fontFamily: fonts.extrabold,
    fontSize: 17,
  },
  hint: {
    marginTop: 10,
    marginBottom: 8,
    textAlign: "center",
    color: "#F0785A",
    fontFamily: fonts.regular,
    fontSize: 12,
  },
});
