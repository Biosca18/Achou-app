export function formatDateOnly(value: string | null | undefined): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value ?? "");

  if (!match) {
    return "Não informado";
  }

  return `${match[3]}/${match[2]}/${match[1]}`;
}
