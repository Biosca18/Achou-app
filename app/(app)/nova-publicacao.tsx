import { useEffect, useRef, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { novaPublicacaoStyles as styles } from "@/styles/form/screens/nova-publicacao.styles";
import { ScreenHeader } from "@/components/navigation/screen-header";
import { PickedPhoto } from "@/components/form/image-picker-field";
import { PublicationForm } from "@/components/form/publication-form";
import { NewPublicationForm } from "@/types/publication";
import { ErrorModal } from "@/components/feedback/error-modal";
import { FeedbackToast } from "@/components/feedback/feedback-toast";
import { toApiError } from "@/services/api/api-error";
import { createPublication } from "@/services/api/publications";
import { useSession } from "@/features/auth/session-context";

type FormError = { message: string; action?: string };

export default function NovaPublicacaoScreen() {
  const router = useRouter();
  const { signOut } = useSession();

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

  useEffect(() => {
    return () => {
      if (toastTimeout.current) clearTimeout(toastTimeout.current);
    };
  }, []);

  const isValid =
    form.title.trim().length > 0 &&
    form.description.trim().length > 0 &&
    form.location.trim().length > 0 &&
    form.category.trim().length > 0 &&
    photo !== null;

  function updateField<K extends keyof NewPublicationForm>(
    key: K,
    value: NewPublicationForm[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit() {
    if (!isValid || !photo || isSubmitting) return;

    setIsSubmitting(true);

    try {
      await createPublication(form, photo);
      setToastMessage("Publicação criada com sucesso!");
      toastTimeout.current = setTimeout(() => {
        setToastMessage(null);
        router.back();
      }, 1200);
    } catch (submitError) {
      setError(toApiError(submitError));
      setIsSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScreenHeader
        title={
          form.type === "FOUND"
            ? "Publicar objeto encontrado"
            : "Publicar objeto perdido"
        }
        rightAction={{
          icon: "log-out-outline",
          accessibilityLabel: "Sair",
          onPress: () => void signOut(),
        }}
      />

      <PublicationForm
        form={form}
        onChangeField={updateField}
        photo={photo}
        onChangePhoto={setPhoto}
        onPhotoError={(message) => setError({ message })}
        submitLabel="Publicar"
        submittingLabel="Publicando..."
        isSubmitting={isSubmitting}
        canSubmit={isValid}
        onSubmit={handleSubmit}
      />

      <FeedbackToast
        visible={toastMessage !== null}
        message={toastMessage ?? ""}
      />

      <ErrorModal
        visible={error !== null}
        title="Não foi possível publicar"
        message={error?.message ?? ""}
        action={error?.action}
        onClose={() => setError(null)}
      />
    </SafeAreaView>
  );
}
