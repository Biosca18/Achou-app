import { StyleSheet } from "react-native";
import { Palette } from "@/constants/theme";

export const authFormStyles = StyleSheet.create({
  scroll: {
    flexGrow: 1,
  },
  panel: {
    flexGrow: 1,
    backgroundColor: Palette.primaryDark,
    borderTopLeftRadius: 90,
    borderTopRightRadius: 90,
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 48,
  },
  button: {
    backgroundColor: Palette.accent,
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 24,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: Palette.textOnDark,
    fontSize: 16,
    fontWeight: "700",
  },
  footer: {
    color: Palette.textOnDark,
    fontSize: 13,
    textAlign: "center",
    marginTop: 24,
  },
  footerLink: {
    fontWeight: "700",
  },
});
