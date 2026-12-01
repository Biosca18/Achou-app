import { useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { categorySelectStyles as styles } from "@/styles/form/category-select.styles";
import { Ionicons } from "@expo/vector-icons";

type CategorySelectProps = {
  label: string;
  placeholder: string;
  options: string[];
  value: string;
  onChange: (category: string) => void;
};

export function CategorySelect({
  label,
  placeholder,
  options,
  value,
  onChange,
}: CategorySelectProps) {
  const [open, setOpen] = useState(false);

  function handleSelect(option: string) {
    onChange(option);
    setOpen(false);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>

      <TouchableOpacity
        style={[styles.field, open && styles.fieldOpen]}
        onPress={() => setOpen((current) => !current)}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ expanded: open }}
      >
        <Text style={value ? styles.value : styles.placeholder}>
          {value || placeholder}
        </Text>
        <Ionicons
          name={open ? "chevron-up" : "chevron-down"}
          size={18}
          color="#1A1A1A"
        />
      </TouchableOpacity>

      {open && (
        <View style={styles.list}>
          {options.map((option) => (
            <TouchableOpacity
              key={option}
              style={[styles.option, option === value && styles.optionSelected]}
              onPress={() => handleSelect(option)}
            >
              <Text style={styles.optionText}>{option}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}
