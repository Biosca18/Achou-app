import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Stack, router, useLocalSearchParams } from "expo-router";
import apiRequest from "@/services/api/client";
import { ErrorModal } from "@/components/feedback/error-modal";
import { formatText } from "@/utils/format-text";

type PublicationDetail = {
  id: string;
  status: "ACTIVE" | "RESOLVED";
  isOwner: boolean;
  type: "LOST" | "FOUND";
  title: string;
  description: string;
  category: string;
  location: string;
  occurredAt?: string | null;
  photoPath?: string | null;
  receptionName?: string | null;
  receptionInstructions?: string | null;
  createdAt?: string;
};

type ScreenError = {
  message: string;
  action?: string;
};

function getErrorDetails(error: unknown): ScreenError {
  if (typeof error === "object" && error !== null && "message" in error) {
    const value = error as { message?: unknown; action?: unknown };

    return {
      message:
        typeof value.message === "string"
          ? value.message
          : "Não foi possível carregar os detalhes.",
      action: typeof value.action === "string" ? value.action : undefined,
    };
  }

  return {
    message: "Não foi possível carregar os detalhes da publicação.",
    action: "Verifique sua conexão e tente novamente.",
  };
}

function getPhotoUri(path?: string | null): string | undefined {
  if (!path) return undefined;
  if (/^https?:\/\//i.test(path)) return path;

  const apiUrl = process.env.EXPO_PUBLIC_API_URL;
  if (!apiUrl) return undefined;

  return `${apiUrl.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;
}

function formatDate(value?: string | null): string {
  if (!value) return "Não informado";

  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Não informado"
    : date.toLocaleString("pt-BR");
}

export default function PublicacaoDetalheScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const publicationId = Array.isArray(id) ? id[0] : id;

  const [publication, setPublication] = useState<PublicationDetail | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ScreenError | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [retryAction, setRetryAction] = useState<(() => Promise<void>) | null>(
    null,
  );

  const loadPublication = useCallback(async () => {
    if (!publicationId) {
      setPublication(null);
      setError({
        message: "Não foi possível identificar a publicação.",
        action: "Volte à lista e selecione uma publicação novamente.",
      });
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await apiRequest<PublicationDetail>(
        `/publications/${encodeURIComponent(publicationId)}`,
      );
      setPublication(result);
    } catch (requestError) {
      setPublication(null);
      setError(getErrorDetails(requestError));
    } finally {
      setLoading(false);
    }
  }, [publicationId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadPublication();
    }, 0);

    return () => clearTimeout(timer);
  }, [loadPublication]);

  async function resolvePublication() {
    if (!publicationId) return;

    setActionLoading(true);
    setError(null);

    try {
      await apiRequest<{ id: string; status: string }>(
        `/publications/${encodeURIComponent(publicationId)}/resolve`,
        { method: "PATCH" },
      );

      setPublication((current) =>
        current ? { ...current, status: "RESOLVED" } : current,
      );
      setRetryAction(null);
      Alert.alert(
        "Publicacao resolvida",
        "A publicacao foi marcada como resolvida.",
      );
    } catch (requestError) {
      setRetryAction(() => resolvePublication);
      setError(getErrorDetails(requestError));
    } finally {
      setActionLoading(false);
    }
  }

  async function deletePublication() {
    if (!publicationId) return;

    setActionLoading(true);
    setError(null);

    try {
      await apiRequest<{ message: string }>(
        `/publications/${encodeURIComponent(publicationId)}`,
        { method: "DELETE" },
      );

      setRetryAction(null);
      Alert.alert(
        "Publicacao excluida",
        "A publicacao foi removida com sucesso.",
        [
          {
            text: "OK",
            onPress: () => router.replace("/(app)/procurar" as never),
          },
        ],
      );
    } catch (requestError) {
      setRetryAction(() => deletePublication);
      setError(getErrorDetails(requestError));
    } finally {
      setActionLoading(false);
    }
  }

  function confirmResolve() {
    Alert.alert(
      "Resolver publicacao?",
      "Deseja realmente marcar esta publicacao como resolvida?",
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Resolver", onPress: () => void resolvePublication() },
      ],
    );
  }

  function confirmDelete() {
    Alert.alert(
      "Excluir publicação?",
      "Esta ação não poderá ser desfeita. Deseja realmente excluir?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: () => void deletePublication(),
        },
      ],
    );
  }

  function goBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(app)/procurar" as never);
    }
  }

  const photoUri = getPhotoUri(publication?.photoPath);

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.header}>
        <Pressable
          onPress={goBack}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Voltar para as publicações"
        >
          <Text style={styles.backText}>‹ Voltar</Text>
        </Pressable>
        <Text style={styles.headerTitle}>Detalhes da publicação</Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#3157A4" />
          <Text style={styles.loadingText}>Carregando detalhes...</Text>
        </View>
      ) : publication ? (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {photoUri ? (
            <Image
              source={{ uri: photoUri }}
              style={styles.photo}
              resizeMode="cover"
              accessibilityLabel={`Foto de ${publication.title}`}
            />
          ) : (
            <View style={styles.photoPlaceholder}>
              <Text style={styles.photoPlaceholderText}>
                Foto não disponível
              </Text>
            </View>
          )}

          <View style={styles.typeBadge}>
            <Text style={styles.typeText}>
              {publication.type === "FOUND" ? "Encontrado" : "Perdido"}
            </Text>
          </View>

          <Text style={styles.title}>{formatText(publication.title)}</Text>
          <Text style={styles.description}>
            {formatText(publication.description)}
          </Text>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Informações do objeto</Text>
            <DetailRow
              label="Categoria"
              value={formatText(publication.category)}
            />
            <DetailRow label="Local" value={formatText(publication.location)} />
            <DetailRow
              label="Data da ocorrência"
              value={formatDate(publication.occurredAt)}
            />
            <DetailRow
              label="Publicado em"
              value={formatDate(publication.createdAt)}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Ponto de recepção</Text>
            <DetailRow
              label="Nome"
              value={formatText(publication.receptionName)}
            />
            <DetailRow
              label="Instruções"
              value={formatText(publication.receptionInstructions)}
            />
          </View>
          {publication.isOwner && publication.status === "ACTIVE" && (
            <View style={styles.actions}>
              <Pressable
                style={[
                  styles.resolveButton,
                  actionLoading && styles.disabledButton,
                ]}
                onPress={confirmResolve}
                disabled={actionLoading}
              >
                <Text style={styles.actionText}>
                  {actionLoading ? "Aguarde..." : "Marcar como resolvida"}
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.deleteButton,
                  actionLoading && styles.disabledButton,
                ]}
                onPress={confirmDelete}
                disabled={actionLoading}
              >
                <Text style={styles.actionText}>Excluir publicacao</Text>
              </Pressable>
            </View>
          )}
        </ScrollView>
      ) : (
        <View style={styles.center}>
          <Text style={styles.emptyTitle}>Detalhes indisponíveis</Text>
          <Text style={styles.emptyText}>
            Não foi possível mostrar esta publicação. Tente novamente.
          </Text>
          <Pressable
            style={styles.retryButton}
            onPress={() => void loadPublication()}
          >
            <Text style={styles.retryText}>Tentar novamente</Text>
          </Pressable>
        </View>
      )}

      <ErrorModal
        visible={error !== null}
        title="Não foi possível carregar"
        message={error?.message ?? ""}
        action={error?.action}
        onClose={() => {
          setError(null);
          setRetryAction(null);
        }}
        onRetry={() => {
          if (retryAction) void retryAction();
          else void loadPublication();
        }}
      />
    </SafeAreaView>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#F5F7FB" },
  header: {
    minHeight: 58,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E5EAF2",
  },
  backButton: { paddingVertical: 8 },
  backText: { color: "#3157A4", fontSize: 16, fontWeight: "600" },
  headerTitle: { flex: 1, color: "#18243A", fontSize: 17, fontWeight: "700" },
  content: { padding: 20, paddingBottom: 36, gap: 16 },
  photo: {
    width: "100%",
    height: 240,
    borderRadius: 16,
    backgroundColor: "#E5EAF2",
  },
  photoPlaceholder: {
    width: "100%",
    height: 180,
    borderRadius: 16,
    backgroundColor: "#E5EAF2",
    alignItems: "center",
    justifyContent: "center",
  },
  photoPlaceholderText: { color: "#65738A", fontSize: 14 },
  typeBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#E5ECFA",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  typeText: { color: "#3157A4", fontSize: 13, fontWeight: "700" },
  title: { color: "#18243A", fontSize: 25, fontWeight: "700" },
  description: { color: "#526078", fontSize: 16, lineHeight: 24 },
  section: {
    padding: 16,
    gap: 14,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5EAF2",
  },
  sectionTitle: {
    color: "#18243A",
    fontSize: 17,
    fontWeight: "700",
    marginBottom: 2,
  },
  detailRow: { gap: 4 },
  detailLabel: { color: "#65738A", fontSize: 13, fontWeight: "600" },
  detailValue: { color: "#26354D", fontSize: 15, lineHeight: 22 },
  center: {
    flex: 1,
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  loadingText: { color: "#526078", fontSize: 15 },
  emptyTitle: { color: "#18243A", fontSize: 19, fontWeight: "700" },
  emptyText: { color: "#526078", textAlign: "center", lineHeight: 22 },
  retryButton: {
    marginTop: 8,
    borderRadius: 10,
    paddingHorizontal: 18,
    paddingVertical: 12,
    backgroundColor: "#3157A4",
  },
  retryText: { color: "#FFFFFF", fontWeight: "700" },
  actions: { gap: 10, marginTop: 4 },
  resolveButton: {
    backgroundColor: "#087E8B",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
  },
  deleteButton: {
    backgroundColor: "#B42318",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
  },
  actionText: { color: "#FFFFFF", fontWeight: "700", fontSize: 14 },
  disabledButton: { opacity: 0.5 },
});
