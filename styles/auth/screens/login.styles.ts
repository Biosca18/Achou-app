import { StyleSheet } from "react-native";
import { Palette } from "@/constants/theme";

export const loginStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.primary,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 40,
  },
  title: {
    color: Palette.textOnDark,
    fontSize: 32,
  },
  subtitle: {
    color: Palette.textOnDark,
    fontSize: 13,
    fontWeight: "600",
    marginTop: 4,
  },
  logo: {
    width: 88,
    height: 88,
    borderTopLeftRadius: 54,
    borderTopRightRadius: 44,
    borderBottomLeftRadius: 44,
    borderBottomRightRadius: 44,
    backgroundColor: Palette.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: {
    color: Palette.primary,
    fontSize: 18,
    fontWeight: "700",
  },
});
