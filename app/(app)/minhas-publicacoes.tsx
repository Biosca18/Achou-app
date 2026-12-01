import { useState } from "react";
import { FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { minhasPublicacoesStyles as styles } from "@/styles/publications/screens/minhas-publicacoes.styles";
import { ScreenHeader } from "@/components/navigation/screen-header";
import { ErrorModal } from "@/components/feedback/error-modal";
import { StateMessage } from "@/components/feedback/state-message";
import { MyPublicationCard } from "@/components/publications/my-publication-card";
import { useMyPublications } from "@/features/publications/use-my-publications";

export default function MinhasPublicacoesScreen() {
  const router = useRouter();
  const { state, reload } = useMyPublications();
  const [showError, setShowError] = useState(true);

  const error = state.status === "error" ? state.error : null;

  function handleRetry() {
    setShowError(true);
    reload();
  }

  function openPublication(id: string) {
    router.push({ pathname: "/publicacao/[id]", params: { id } });
  }

  function renderBody() {
    if (state.status === "loading") {
      return (
        <StateMessage
          loading
          title="Carregando"
          message="Buscando as suas publicações."
        />
      );
    }

    if (state.status === "error") {
      return (
        <StateMessage
          title="Não foi possível carregar"
          message="Suas publicações não foram carregadas."
          actionLabel="Tentar novamente"
          onAction={handleRetry}
        />
      );
    }

    if (state.publications.length === 0) {
      return (
        <StateMessage
          title="Você ainda não publicou nenhum objeto"
          message="Quando você publicar um objeto perdido ou encontrado, ele aparece aqui."
        />
      );
    }

    return (
      <FlatList
        data={state.publications}
        keyExtractor={(publication) => publication.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <MyPublicationCard
            publication={item}
            onPress={() => openPublication(item.id)}
            onEdit={() =>
              router.push({
                pathname: "/editar-publicacao/[id]",
                params: { id: item.id },
              })
            }
          />
        )}
      />
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScreenHeader title="Minhas publicações" />

      {renderBody()}

      <ErrorModal
        visible={error !== null && showError}
        title="Não foi possível carregar"
        message={error?.message ?? ""}
        action={error?.action}
        onClose={() => setShowError(false)}
        onRetry={handleRetry}
      />
    </SafeAreaView>
  );
}
