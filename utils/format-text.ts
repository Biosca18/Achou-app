export function formatText(value: string | null | undefined): string {
  const text = value?.trim() ?? "";

  if (!text) {
    return "Não informado";
  }

  return text.charAt(0).toLocaleUpperCase("pt-BR") + text.slice(1);
}
