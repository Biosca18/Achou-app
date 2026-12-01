import { useCallback, useEffect, useRef, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { novaPublicacaoStyles as styles } from "@/styles/form/screens/nova-publicacao.styles";
import { ScreenHeader } from "@/components/navigation/screen-header";
import { PickedPhoto } from "@/components/form/image-picker-field";
import { PublicationForm } from "@/components/form/publication-form";
import { ErrorModal } from "@/components/feedback/error-modal";
import { FeedbackToast } from "@/components/feedback/feedback-toast";
import { StateMessage } from "@/components/feedback/state-message";
import { ApiError, toApiError } from "@/services/api/api-error";
import { getPublication, updatePublication } from "@/services/api/publications";
import { NewPublicationForm, Publication } from "@/types/publication";
import { formatText } from "@/utils/format-text";

type FormError = { message: string; action?: string };

function getPhotoUri(photoPath: string) {
  const apiUrl = process.env.EXPO_PUBLIC_API_URL ?? "";
  return `${apiUrl.replace(/\/+$/, "")}/${photoPath.replace(/^\/+/, "")}`;
}

export default function EditarPublicacaoScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [publication, setPublication] = useState<Publication | null>(null);
  const [loadError, setLoadError] = useState<ApiError | null>(null);
  const [form, setForm] = useState<NewPublicationForm>({
    type: "LOST",
    title: "",
    description: "",
    category: "",
    location: "",
  });
  const [photo, setPhoto] = useState<PickedPhoto | null>(null);
  const [error, setError] = useState<FormError | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadPublication = useCallback(async () => {
    setLoadError(null);

    try {
      const data = await getPublication(id);
      setPublication(data);
      setForm({
        type: data.type,
        title: formatText(data.title),
        description: formatText(data.description),
        category: formatText(data.category),
        location: formatText(data.location),
      });
      setPhoto({ uri: getPhotoUri(data.photoPath), mimeType: "", fileSize: 0 });
    } catch (fetchError) {
      setLoadError(toApiError(fetchError));
    }
  }, [id]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadPublication();
    }, 0);

    return () => {
      clearTimeout(timer);
      if (toastTimeout.current) clearTimeout(toastTimeout.current);
    };
  }, [loadPublication]);

  const isValid =
    form.title.trim().length > 0 &&
    form.description.trim().length > 0 &&
    form.location.trim().length > 0 &&
    form.category.trim().length > 0;

  function updateField<K extends keyof NewPublicationForm>(
    key: K,
    value: NewPublicationForm[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit() {
    if (!publication || !isValid || isSubmitting) return;

    // A foto só é enviada quando o usuário escolheu uma nova.
    const isNewPhoto =
      photo !== null && photo.uri !== getPhotoUri(publication.photoPath);

    setIsSubmitting(true);

    try {
      await updatePublication(
        publication.id,
        form,
        isNewPhoto ? photo : undefined,
      );
      setToastMessage("Publicação atualizada!");
      toastTimeout.current = setTimeout(() => {
        setToastMessage(null);
        router.back();
      }, 1200);
    } catch (submitError) {
      setError(toApiError(submitError));
      setIsSubmitting(false);
    }
  }

  function renderBody() {
    if (loadError) {
      return (
        <StateMessage
          title="Não foi possível carregar"
          message={loadError.message}
          actionLabel="Tentar novamente"
          onAction={() => void loadPublication()}
        />
      );
    }

    if (!publication) {
      return (
        <StateMessage
          loading
          title="Carregando"
          message="Buscando a publicação."
        />
      );
    }

    if (publication.status === "RESOLVED") {
      return (
        <StateMessage
          title="Publicação resolvida"
          message="Esta publicação já foi resolvida e não pode mais ser editada."
        />
      );
    }

    return (
      <PublicationForm
        form={form}
        onChangeField={updateField}
        photo={photo}
        onChangePhoto={setPhoto}
        onPhotoError={(message) => setError({ message })}
        submitLabel="Salvar alterações"
        submittingLabel="Salvando..."
        isSubmitting={isSubmitting}
        canSubmit={isValid}
        onSubmit={handleSubmit}
      />
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScreenHeader title="Editar publicação" />

      {renderBody()}

      <FeedbackToast
        visible={toastMessage !== null}
        message={toastMessage ?? ""}
      />

      <ErrorModal
        visible={error !== null}
        title="Não foi possível salvar"
        message={error?.message ?? ""}
        action={error?.action}
        onClose={() => setError(null)}
      />
    </SafeAreaView>
  );
}
