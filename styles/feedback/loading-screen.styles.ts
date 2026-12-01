import { StyleSheet } from "react-native";
import { Palette } from "@/constants/theme";

export const loadingScreenStyles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Palette.primaryDark,
  },
});
