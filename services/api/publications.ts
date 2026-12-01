import { File } from "expo-file-system";
import type { PickedPhoto } from "@/components/form/image-picker-field";
import apiRequest from "@/services/api/client";
import { NewPublicationForm, Publication } from "@/types/publication";

// A API devolve no máximo 50 itens por página; o MVP mostra a primeira página.
const MY_PUBLICATIONS_LIMIT = 50;

export async function listMyPublications(): Promise<Publication[]> {
  return apiRequest<Publication[]>(
    `/publications/mine?limit=${MY_PUBLICATIONS_LIMIT}`,
    { method: "GET" },
  );
}

function toFormData(form: NewPublicationForm, photo: PickedPhoto) {
  const body = new FormData();
  body.append("type", form.type);
  body.append("title", form.title);
  body.append("description", form.description);
  body.append("category", form.category);
  body.append("location", form.location);
  // O fetch do Expo (SDK 58) não aceita o formato { uri, name, type } no
  // FormData; o arquivo local precisa ser anexado como File do expo-file-system.
  body.append("photo", new File(photo.uri) as unknown as Blob);
  return body;
}

export async function createPublication(
  form: NewPublicationForm,
  photo: PickedPhoto,
): Promise<Publication> {
  return apiRequest<Publication>("/publications", {
    method: "POST",
    body: toFormData(form, photo),
  });
}

export async function getPublication(id: string): Promise<Publication> {
  return apiRequest<Publication>(`/publications/${id}`, { method: "GET" });
}

export async function updatePublication(
  id: string,
  form: NewPublicationForm,
  photo?: PickedPhoto,
): Promise<Publication> {
  return apiRequest<Publication>(`/publications/${id}`, {
    method: "PATCH",
    body: photo ? toFormData(form, photo) : JSON.stringify(form),
  });
}
