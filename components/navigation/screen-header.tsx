import { Text, View, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { screenHeaderStyles as styles } from "@/styles/navigation/screen-header.styles";
import { Ionicons } from "@expo/vector-icons";

type ScreenHeaderAction = {
  icon: keyof typeof Ionicons.glyphMap;
  accessibilityLabel: string;
  onPress: () => void;
};

type ScreenHeaderProps = {
  title: string;
  rightAction?: ScreenHeaderAction;
};

export function ScreenHeader({ title, rightAction }: ScreenHeaderProps) {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() =>
          router.canGoBack() ? router.back() : router.replace("/procurar")
        }
        accessibilityLabel="Voltar"
        accessibilityRole="button"
      >
        <Ionicons name="arrow-back" size={24} color="#1A1A1A" />
      </TouchableOpacity>

      <Text style={styles.title}>{title}</Text>

      {rightAction ? (
        <TouchableOpacity
          style={styles.rightButton}
          onPress={rightAction.onPress}
          accessibilityLabel={rightAction.accessibilityLabel}
          accessibilityRole="button"
        >
          <Ionicons name={rightAction.icon} size={24} color="#1A1A1A" />
        </TouchableOpacity>
      ) : (
        <View style={styles.rightSpacer} />
      )}
    </View>
  );
}
