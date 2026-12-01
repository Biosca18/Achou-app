import { StyleSheet } from "react-native";

export const errorModalStyles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  card: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 8,
    color: "#B00020",
  },
  message: {
    fontSize: 15,
    marginBottom: 4,
  },
  action: {
    fontSize: 14,
    color: "#5A5A5A",
    marginBottom: 20,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
  },
  button: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  closeButton: {
    backgroundColor: "#E3E3E3",
  },
  closeButtonText: {
    color: "#1A1A1A",
    fontWeight: "600",
  },
  retryButton: {
    backgroundColor: "#0a3d62",
  },
  retryButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
});
