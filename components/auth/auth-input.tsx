import { TextInput, TextInputProps } from "react-native";
import { Palette } from "@/constants/theme";
import { authInputStyles as styles } from "@/styles/auth/auth-input.styles";

type AuthInputProps = TextInputProps & { label: string };

export function AuthInput({ label, style, ...inputProps }: AuthInputProps) {
  return (
    <TextInput
      style={[styles.input, style]}
      placeholder={label}
      accessibilityLabel={label}
      placeholderTextColor={Palette.placeholder}
      {...inputProps}
    />
  );
}
