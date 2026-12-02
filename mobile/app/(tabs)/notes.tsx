import { useCallback, useState } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { getNotes, saveNotes, type Note } from "@/lib/storage";
import { BrandMark } from "@/components/BrandMark";
import { Toast } from "@/components/Toast";
import { coverBackground } from "@/constants/cover";
import { fonts, spacing } from "@/constants/theme";

type Panel = "home" | "write" | "read";

function formatWhen(iso: string) {
  const date = new Date(iso);
  const time = date.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
  const today = new Date();
  if (date.toDateString() === today.toDateString()) return `Today, ${time}`;
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString())
    return `Yesterday, ${time}`;
  const day = date.toLocaleDateString([], { day: "numeric", month: "short" });
  return `${day}, ${time}`;
}

export default function NotesScreen() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [draft, setDraft] = useState("");
  const [toast, setToast] = useState("");
  const [panel, setPanel] = useState<Panel>("home");
  const [openId, setOpenId] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      getNotes().then(setNotes);
    }, [])
  );

  const openNote = notes.find((note) => note.id === openId) ?? null;

  async function addNote() {
    if (!draft.trim()) {
      setToast("Write something first");
      return;
    }
    const next: Note[] = [
      {
        id: String(Date.now()),
        title: "Note",
        body: draft.trim(),
        updatedAt: new Date().toISOString(),
      },
      ...notes,
    ];
    setNotes(next);
    await saveNotes(next);
    setDraft("");
    setOpenId(null);
    setPanel("home");
    setToast("Note saved on this phone");
  }

  function confirmDelete(id: string) {
    Alert.alert("Delete this note?", "This removes it from this phone.", [
      { text: "Keep", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => removeNote(id),
      },
    ]);
  }

  async function removeNote(id: string) {
    const next = notes.filter((note) => note.id !== id);
    setNotes(next);
    await saveNotes(next);
    setOpenId(null);
    setPanel("home");
    setToast("Note deleted");
  }

  return (
    <View style={styles.screen}>
      <LinearGradient
        colors={["#F8D7C8", "#F4EFEA", "#E8F3F6"]}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
      />
      <SafeAreaView style={styles.flex} edges={["top"]}>
        {panel === "write" ? (
          <KeyboardAvoidingView
            style={styles.flex}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
          >
            <View style={styles.detailTopBar}>
              <Pressable
                onPress={() => setPanel("home")}
                style={styles.backBtn}
                accessibilityRole="button"
                accessibilityLabel="Back"
              >
                <Ionicons name="chevron-back" size={20} color="#3A2E2A" />
              </Pressable>
              <View style={styles.brandWrap}>
                <BrandMark size={28} />
              </View>
              <View style={styles.topSpacer} />
            </View>
            <View style={styles.writeScreen}>
              <View style={styles.headerRow}>
                <Image source={coverBackground} style={styles.avatar} />
                <View style={styles.headerCopy}>
                  <Text style={styles.kicker}>Your space</Text>
                  <Text style={styles.title}>Write a note</Text>
                  <Text style={styles.subtitle}>
                    Capture what matters to your family
                  </Text>
                </View>
              </View>
              <View style={styles.notebook}>
                <Text style={styles.prompt}>
                  Write down any questions you may have here, then think about
                  who to speak to.
                </Text>
                <View style={styles.paper}>
                  {Array.from({ length: 14 }).map((_, i) => (
                    <View key={i} style={styles.line} />
                  ))}
                  <TextInput
                    value={draft}
                    onChangeText={setDraft}
                    placeholder="Start writing…"
                    placeholderTextColor="#9A918A"
                    multiline
                    style={styles.input}
                    textAlignVertical="top"
                  />
                </View>
              </View>
              <Pressable
                accessibilityRole="button"
                onPress={addNote}
                style={({ pressed }) => [
                  styles.saveBtn,
                  pressed && { opacity: 0.92 },
                ]}
              >
                <Text style={styles.saveText}>Save note</Text>
              </Pressable>
            </View>
          </KeyboardAvoidingView>
        ) : panel === "read" && openNote ? (
          <View style={styles.flex}>
            <View style={styles.detailTopBar}>
              <Pressable
                onPress={() => {
                  setOpenId(null);
                  setPanel("home");
                }}
                style={styles.backBtn}
                accessibilityRole="button"
                accessibilityLabel="Back to notes"
              >
                <Ionicons name="chevron-back" size={20} color="#3A2E2A" />
              </Pressable>
              <View style={styles.brandWrap}>
                <BrandMark size={28} />
              </View>
              <View style={styles.topSpacer} />
            </View>
            <ScrollView
              style={styles.flex}
              contentContainerStyle={styles.readContent}
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.headerRow}>
                <Image source={coverBackground} style={styles.avatar} />
                <View style={styles.headerCopy}>
                  <Text style={styles.kicker}>Your space</Text>
                  <Text style={styles.title}>Saved note</Text>
                  <Text style={styles.subtitle}>
                    {formatWhen(openNote.updatedAt)}
                  </Text>
                </View>
              </View>
              <View style={styles.readCard}>
                <Text style={styles.readBody}>{openNote.body}</Text>
              </View>
              <Pressable
                accessibilityRole="button"
                onPress={() => confirmDelete(openNote.id)}
                style={({ pressed }) => [
                  styles.deleteBtn,
                  pressed && { opacity: 0.9 },
                ]}
              >
                <Ionicons name="trash-outline" size={18} color="#C44758" />
                <Text style={styles.deleteText}>Delete note</Text>
              </Pressable>
            </ScrollView>
          </View>
        ) : (
          <ScrollView
            style={styles.flex}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.header}>
              <View style={styles.headerRow}>
                <Image source={coverBackground} style={styles.avatar} />
                <View style={styles.headerCopy}>
                  <Text style={styles.kicker}>Your space</Text>
                  <Text style={styles.title}>Notes</Text>
                  <Text style={styles.subtitle}>
                    Capture what matters to your family
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.pills}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Write a note"
                onPress={() => {
                  setDraft("");
                  setPanel("write");
                }}
                style={({ pressed }) => [
                  styles.pill,
                  styles.pillWrite,
                  pressed && { opacity: 0.94 },
                ]}
              >
                <Ionicons name="create-outline" size={16} color="#3A2E2A" />
                <Text style={styles.pillWriteText}>Write</Text>
              </Pressable>
              <View style={[styles.pill, styles.pillSaved]}>
                <Ionicons name="folder-outline" size={16} color="#fff" />
                <Text style={styles.pillSavedText}>Saved {notes.length}</Text>
              </View>
            </View>

            {!notes.length ? (
              <View style={styles.emptyCard}>
                <View style={styles.emptyAvatarRing}>
                  <Image source={coverBackground} style={styles.emptyAvatar} />
                </View>
                <Text style={styles.emptyTitle}>No notes yet</Text>
                <Text style={styles.emptyBody}>
                  Jot down questions, things you notice, and who to speak to.
                </Text>
              </View>
            ) : (
              <View style={styles.list}>
                {notes.map((item, index) => (
                  <Animated.View
                    key={item.id}
                    entering={FadeInDown.delay(Math.min(index, 8) * 40).duration(
                      280
                    )}
                  >
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Open note from ${formatWhen(item.updatedAt)}`}
                      onPress={() => {
                        setOpenId(item.id);
                        setPanel("read");
                      }}
                      style={({ pressed }) => [
                        styles.card,
                        pressed && { opacity: 0.94 },
                      ]}
                    >
                      <View style={styles.cardIcon}>
                        <Ionicons
                          name="document-text-outline"
                          size={18}
                          color="#C44758"
                        />
                      </View>
                      <View style={styles.cardCopy}>
                        <Text style={styles.cardKind}>
                          {formatWhen(item.updatedAt)}
                        </Text>
                        <Text style={styles.cardTitle} numberOfLines={2}>
                          {item.body}
                        </Text>
                      </View>
                      <View style={styles.chevron}>
                        <Ionicons
                          name="chevron-forward"
                          size={16}
                          color="#6B625B"
                        />
                      </View>
                    </Pressable>
                  </Animated.View>
                ))}
              </View>
            )}
          </ScrollView>
        )}
      </SafeAreaView>
      <Toast message={toast} visible={!!toast} onHide={() => setToast("")} />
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
    gap: 14,
  },
  header: {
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
  pills: {
    flexDirection: "row",
    gap: 10,
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 15,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  pillWrite: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "rgba(58,46,42,0.08)",
  },
  pillWriteText: {
    color: "#3A2E2A",
    fontFamily: fonts.extrabold,
    fontSize: 15,
  },
  pillSaved: {
    backgroundColor: "#E86A5B",
  },
  pillSavedText: {
    color: "#fff",
    fontFamily: fonts.extrabold,
    fontSize: 15,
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
  },
  list: {
    gap: 12,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    paddingVertical: 14,
    paddingLeft: 14,
    paddingRight: 8,
    borderWidth: 1,
    borderColor: "rgba(58,46,42,0.06)",
  },
  cardIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#FCE8E4",
    alignItems: "center",
    justifyContent: "center",
  },
  cardCopy: {
    flex: 1,
    gap: 2,
  },
  cardKind: {
    color: "#C44758",
    fontFamily: fonts.bold,
    fontSize: 11,
  },
  cardTitle: {
    color: "#243044",
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 20,
  },
  chevron: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#F3EEE9",
    alignItems: "center",
    justifyContent: "center",
  },
  detailTopBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    paddingTop: spacing.screenTop,
    paddingBottom: 10,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(58,46,42,0.08)",
  },
  brandWrap: {
    backgroundColor: "#fff",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: "rgba(58,46,42,0.08)",
  },
  topSpacer: {
    width: 40,
    height: 40,
  },
  writeScreen: {
    flex: 1,
    paddingHorizontal: spacing.md,
    paddingBottom: 110,
    gap: 14,
  },
  notebook: {
    flex: 1,
    backgroundColor: "#FFFEFA",
    borderRadius: 18,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: "rgba(58,46,42,0.08)",
    minHeight: 280,
  },
  prompt: {
    color: "#3A2E2A",
    fontFamily: fonts.semibold,
    fontSize: 16,
    lineHeight: 23,
    marginBottom: spacing.sm,
  },
  paper: {
    flex: 1,
    position: "relative",
    overflow: "hidden",
  },
  line: {
    height: 28,
    borderBottomWidth: 1,
    borderBottomColor: "#E8DFD7",
  },
  input: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    color: "#3A2E2A",
    fontFamily: fonts.regular,
    fontSize: 17,
    lineHeight: 28,
    padding: 0,
  },
  saveBtn: {
    backgroundColor: "#E86A5B",
    borderRadius: 18,
    paddingVertical: 14,
    alignItems: "center",
  },
  saveText: {
    color: "#fff",
    fontFamily: fonts.extrabold,
    fontSize: 16,
  },
  readContent: {
    paddingHorizontal: spacing.md,
    paddingBottom: 110,
    gap: 14,
  },
  readCard: {
    backgroundColor: "#FFFEFA",
    borderRadius: 18,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: "rgba(58,46,42,0.08)",
  },
  readBody: {
    color: "#3A2E2A",
    fontFamily: fonts.regular,
    fontSize: 17,
    lineHeight: 26,
  },
  deleteBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 999,
    paddingVertical: 13,
    backgroundColor: "#FCE8E4",
  },
  deleteText: {
    color: "#C44758",
    fontFamily: fonts.extrabold,
    fontSize: 15,
  },
});
