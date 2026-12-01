import { StyleSheet } from "react-native";

export const toastModalStyles = StyleSheet.create({
  container: {
    position: "absolute",
    top: "45%",
    alignSelf: "center",
    width: "80%",
    maxWidth: 320,
    padding: 24,
    borderRadius: 16,
    backgroundColor: "#fff",
    zIndex: 999,
  },
  message: {
    fontSize: 15,
    textAlign: "center",
    color: "#1A1A1A",
  },
});
