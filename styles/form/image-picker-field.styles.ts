// styles/form/image-picker-field.styles.ts
import { StyleSheet } from "react-native";

export const imagePickerFieldStyles = StyleSheet.create({
  box: {
    height: 180,
    borderRadius: 8,
    backgroundColor: "#E3E3E3",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
    overflow: "hidden",
  },
  icon: {
    fontSize: 28,
  },
  text: {
    color: "#fff",
    marginTop: 8,
  },
  preview: {
    width: "100%",
    height: "100%",
  },
});
