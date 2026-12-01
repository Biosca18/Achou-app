// styles/form/screens/nova-publicacao.styles.ts
import { StyleSheet } from "react-native";

export const novaPublicacaoStyles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#fff",
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  textarea: {
    height: 100,
    borderRadius: 8,
    textAlignVertical: "top",
  },
  button: {
    backgroundColor: "#0a3d62",
    borderRadius: 24,
    paddingVertical: 16,
    alignItems: "center",
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
});
