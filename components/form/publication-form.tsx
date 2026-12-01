import { ScrollView, Text, TouchableOpacity } from "react-native";
import { novaPublicacaoStyles as styles } from "@/styles/form/screens/nova-publicacao.styles";
import { LabeledInput } from "@/components/form/labeled-input";
import { CategorySelect } from "@/components/form/category-select";
import { TypeToggle } from "@/components/form/type-toggle";
import {
  ImagePickerField,
  PickedPhoto,
} from "@/components/form/image-picker-field";
import { NewPublicationForm } from "@/types/publication";

const CATEGORIAS = [
  "Materiais",
  "Acessórios",
  "Eletrônicos",
  "Documentos",
  "Roupas",
  "Outros",
];

type PublicationFormProps = {
  form: NewPublicationForm;
  onChangeField: <K extends keyof NewPublicationForm>(
    key: K,
    value: NewPublicationForm[K],
  ) => void;
  photo: PickedPhoto | null;
  onChangePhoto: (photo: PickedPhoto | null) => void;
  onPhotoError: (message: string) => void;
  submitLabel: string;
  submittingLabel: string;
  isSubmitting: boolean;
  canSubmit: boolean;
  onSubmit: () => void;
};

export function PublicationForm({
  form,
  onChangeField,
  photo,
  onChangePhoto,
  onPhotoError,
  submitLabel,
  submittingLabel,
  isSubmitting,
  canSubmit,
  onSubmit,
}: PublicationFormProps) {
  const disabled = !canSubmit || isSubmitting;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <TypeToggle
        value={form.type}
        onChange={(type) => onChangeField("type", type)}
      />

      <LabeledInput
        label="Titulo do Objeto"
        placeholder="Ex: Caderno vermelho"
        value={form.title}
        onChangeText={(text) => onChangeField("title", text)}
      />

      <LabeledInput
        label="Descrição"
        placeholder="Ex: Descreva o Objeto encontrado"
        value={form.description}
        onChangeText={(text) => onChangeField("description", text)}
        multiline
        style={styles.textarea}
      />

      <CategorySelect
        label="Categoria"
        placeholder="Selecione uma Categoria"
        options={CATEGORIAS}
        value={form.category}
        onChange={(category) => onChangeField("category", category)}
      />

      <LabeledInput
        label="Último local visto"
        placeholder="Último local visto"
        value={form.location}
        onChangeText={(text) => onChangeField("location", text)}
      />

      <ImagePickerField
        value={photo}
        onChange={onChangePhoto}
        onError={onPhotoError}
      />

      <TouchableOpacity
        style={[styles.button, disabled && styles.buttonDisabled]}
        disabled={disabled}
        onPress={onSubmit}
      >
        <Text style={styles.buttonText}>
          {isSubmitting ? submittingLabel : submitLabel}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
