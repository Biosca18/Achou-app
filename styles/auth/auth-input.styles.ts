import { StyleSheet } from "react-native";
import { Palette } from "@/constants/theme";

export const authInputStyles = StyleSheet.create({
  input: {
    backgroundColor: Palette.surface,
    color: Palette.text,
    borderRadius: 999,
    paddingHorizontal: 20,
    paddingVertical: 14,
    fontSize: 16,
    marginBottom: 16,
  },
});
