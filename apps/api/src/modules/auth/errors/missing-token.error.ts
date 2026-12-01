import { AppError } from "@/common/errors/app-error";
import { HttpStatus } from "@nestjs/common";

export class MissingTokenError extends AppError {
  constructor() {
    super(
      "AuthenticationError",
      "Autenticação necessária.",
      "Faça login para acessar esse recurso.",
      HttpStatus.UNAUTHORIZED,
    );
  }
}
