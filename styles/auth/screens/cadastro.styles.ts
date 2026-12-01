import { StyleSheet } from "react-native";
import { Palette } from "@/constants/theme";

export const cadastroStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.surface,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  logoText: {
    color: Palette.primary,
    fontSize: 18,
    fontWeight: "700",
  },
  title: {
    color: Palette.text,
    fontSize: 24,
    fontWeight: "700",
    paddingHorizontal: 24,
    marginTop: 24,
    marginBottom: 112,
  },
});
