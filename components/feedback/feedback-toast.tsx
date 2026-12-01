import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { Text } from "react-native";
import { toastModalStyles as styles } from "@/styles/feedback/toast.styles";

type FeedbackToastProps = {
  visible: boolean;
  message: string;
};

export function FeedbackToast({ visible, message }: FeedbackToastProps) {
  if (!visible) {
    return null;
  }

  return (
    <Animated.View
      entering={FadeIn.duration(50)}
      exiting={FadeOut.duration(50)}
      style={styles.container}
    >
      <Text style={styles.message}>{message}</Text>
    </Animated.View>
  );
}
