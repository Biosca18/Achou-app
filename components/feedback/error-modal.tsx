import { Modal, Text, TouchableOpacity, View } from "react-native";
import { errorModalStyles as styles } from "@/styles/feedback/error-modal.styles";

type ErrorModalProps = {
  visible: boolean;
  title: string;
  message: string;
  action?: string;
  onClose: () => void;
  onRetry?: () => void;
};

export function ErrorModal({
  visible,
  title,
  message,
  action,
  onClose,
  onRetry,
}: ErrorModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
          {action && <Text style={styles.action}>{action}</Text>}

          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[styles.button, styles.closeButton]}
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Fechar erro"
            >
              <Text style={styles.closeButtonText}>Fechar</Text>
            </TouchableOpacity>

            {onRetry && (
              <TouchableOpacity
                style={[styles.button, styles.retryButton]}
                onPress={onRetry}
                accessibilityLabel="Tentar novamente"
              >
                <Text style={styles.retryButtonText}>Tentar novamente</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}
