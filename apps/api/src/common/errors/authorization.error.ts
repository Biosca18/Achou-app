import { AppError } from "./app-error";

export class AuthorizationError extends AppError {
  constructor() {
    super(
      "AuthorizationError",
      "Você não tem permissão para realizar esta ação nesta publicação.",
      "Acesse apenas as suas próprias publicações.",
      403,
    );
  }
}
