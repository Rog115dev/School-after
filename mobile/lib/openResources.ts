import { Alert, Linking } from "react-native";

export type ResourceItem = {
  id: string;
  title: string;
  url: string;
};

/** Open one resource, or let the parent pick when several are published. */
export function openResources(
  items: ResourceItem[],
  kind: "Download" | "Link" = "Link"
) {
  if (!items.length) return;

  if (items.length === 1) {
    void Linking.openURL(items[0].url);
    return;
  }

  Alert.alert(
    kind,
    "Choose a resource",
    [
      ...items.map((item) => ({
        text: item.title,
        onPress: () => {
          void Linking.openURL(item.url);
        },
      })),
      { text: "Cancel", style: "cancel" as const },
    ],
    { cancelable: true }
  );
}
