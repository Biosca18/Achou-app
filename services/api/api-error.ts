export class ApiError extends Error {
  action: string;
  statusCode: number;

  constructor(
    name: string,
    message: string,
    action: string,
    statusCode: number,
  ) {
    super(message);
    this.name = name;
    this.action = action;
    this.statusCode = statusCode;
  }
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  return new ApiError(
    "UnexpectedError",
    "Não foi possível concluir a operação agora.",
    "Tente novamente em alguns instantes.",
    0,
  );
}
