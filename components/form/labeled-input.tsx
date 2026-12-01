import { Text, TextInput, TextInputProps, View } from "react-native";
import { labeledInputStyles as styles } from "@/styles/form/labeled-input.styles";

type LabeledInputProps = TextInputProps & { label: string };

export function LabeledInput({
  label,
  style,
  ...inputProps
}: LabeledInputProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, style]}
        placeholderTextColor="#9BA1A6"
        {...inputProps}
      />
    </View>
  );
}
