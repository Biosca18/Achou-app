import { Text, TouchableOpacity, View } from "react-native";
import { typeToggleStyles as styles } from "@/styles/form/type-toggle.styles";
import { PublicationType } from "@/types/publication";

type TypeToggleProps = {
  value: PublicationType;
  onChange: (type: PublicationType) => void;
};

const OPTIONS: { value: PublicationType; label: string }[] = [
  { value: "LOST", label: "Perdido" },
  { value: "FOUND", label: "Encontrado" },
];

export function TypeToggle({ value, onChange }: TypeToggleProps) {
  return (
    <View style={styles.row}>
      {OPTIONS.map((option) => {
        const selected = option.value === value;
        return (
          <TouchableOpacity
            key={option.value}
            onPress={() => onChange(option.value)}
            style={[styles.option, selected && styles.optionSelected]}
          >
            <Text style={[styles.label, selected && styles.labelSelected]}>
              {option.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
