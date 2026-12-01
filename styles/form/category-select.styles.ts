// styles/form/category-select.styles.ts
import { StyleSheet } from "react-native";

export const categorySelectStyles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontWeight: "600",
    marginBottom: 6,
  },
  field: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#D9D9D9",
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  fieldOpen: {
    borderColor: "#0a3d62",
  },
  placeholder: {
    color: "#9BA1A6",
  },
  value: {
    color: "#1A1A1A",
  },
  list: {
    marginTop: 6,
    borderWidth: 1,
    borderColor: "#D9D9D9",
    borderRadius: 12,
    overflow: "hidden",
  },
  option: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  optionSelected: {
    backgroundColor: "#E6EEF5",
  },
  optionText: {
    color: "#1A1A1A",
  },
});
