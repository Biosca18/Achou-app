import { StyleSheet } from "react-native";

export const stateMessageStyles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    gap: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1A1A1A",
    textAlign: "center",
  },
  message: {
    fontSize: 15,
    color: "#4A4A4A",
    textAlign: "center",
  },
  button: {
    marginTop: 8,
    backgroundColor: "#0a3d62",
    borderRadius: 24,
    paddingVertical: 14,
    paddingHorizontal: 28,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
});
