import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";
import { stateMessageStyles as styles } from "@/styles/feedback/state-message.styles";

type StateMessageProps = {
  title: string;
  message: string;
  loading?: boolean;
  actionLabel?: string;
  onAction?: () => void;
};

export function StateMessage({
  title,
  message,
  loading = false,
  actionLabel,
  onAction,
}: StateMessageProps) {
  return (
    <View style={styles.container}>
      {loading && <ActivityIndicator size="large" color="#0a3d62" />}

      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      <Text style={styles.message}>{message}</Text>

      {actionLabel && onAction && (
        <TouchableOpacity
          style={styles.button}
          onPress={onAction}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
        >
          <Text style={styles.buttonText}>{actionLabel}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
