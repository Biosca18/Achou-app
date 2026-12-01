import { Image, TouchableOpacity, Text } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { imagePickerFieldStyles as styles } from "@/styles/form/image-picker-field.styles";

export type PickedPhoto = { uri: string; mimeType: string; fileSize: number };

const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

type ImagePickerFieldProps = {
  value: PickedPhoto | null;
  onChange: (photo: PickedPhoto | null) => void;
  onError: (message: string | string) => void;
};

export function ImagePickerField({
  value,
  onChange,
  onError,
}: ImagePickerFieldProps) {
  async function pick() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      onError("Permita o acesso às fotos para anexar uma imagem.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (result.canceled) return;

    const asset = result.assets[0];
    const mimetype = asset.mimeType ?? "";
    const fileSize = asset.fileSize ?? 0;

    if (!ALLOWED_TYPES.includes(mimetype)) {
      onError("Envie uma foto em JPEG, PNG ou WEBP.");
      return;
    }
    if (fileSize > MAX_SIZE_BYTES) {
      onError("Envie uma foto com tamanho máximo de 5MB.");
      return;
    }

    onChange({ uri: asset.uri, mimeType: mimetype, fileSize });
  }

  return (
    <TouchableOpacity style={styles.box} onPress={pick}>
      {value ? (
        <Image source={{ uri: value.uri }} style={styles.preview} />
      ) : (
        <>
          <Text style={styles.icon}>🖼️</Text>
          <Text style={styles.text}>Anexo</Text>
        </>
      )}
    </TouchableOpacity>
  );
}
