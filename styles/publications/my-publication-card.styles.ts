import { StyleSheet } from "react-native";

export const myPublicationCardStyles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E3E6E8",
    padding: 16,
    gap: 6,
  },
  badges: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 4,
  },
  badge: {
    borderRadius: 12,
    paddingVertical: 3,
    paddingHorizontal: 10,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "700",
  },
  lostBadge: { backgroundColor: "#FDECEA" },
  lostText: { color: "#B00020" },
  foundBadge: { backgroundColor: "#E6F4EA" },
  foundText: { color: "#1E7B34" },
  resolvedBadge: { backgroundColor: "#E8EEF4" },
  resolvedText: { color: "#023859" },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1A1A1A",
  },
  info: {
    fontSize: 14,
    color: "#4A4A4A",
  },
  date: {
    fontSize: 13,
    color: "#6B7378",
  },
  editButton: {
    alignSelf: "flex-end",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#0a3d62",
    paddingVertical: 6,
    paddingHorizontal: 16,
  },
  editText: {
    color: "#0a3d62",
    fontWeight: "700",
  },
});
