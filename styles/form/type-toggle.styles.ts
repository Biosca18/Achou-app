// styles/form/type-toggle.styles.ts
import { StyleSheet } from "react-native";

export const typeToggleStyles = StyleSheet.create({
  row: {
    flexDirection: "row",
    marginBottom: 16,
    gap: 8,
  },
  option: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#0a7ea4",
    alignItems: "center",
  },
  optionSelected: {
    backgroundColor: "#0a7ea4",
  },
  label: {
    color: "#0a7ea4",
    fontWeight: "600",
  },
  labelSelected: {
    color: "#fff",
  },
});
