import { ActivityIndicator, View } from "react-native";
import { Palette } from "@/constants/theme";
import { loadingScreenStyles as styles } from "@/styles/feedback/loading-screen.styles";

export function LoadingScreen() {
  return (
    <View style={styles.container} accessibilityLabel="Carregando">
      <ActivityIndicator size="large" color={Palette.textOnDark} />
    </View>
  );
}
