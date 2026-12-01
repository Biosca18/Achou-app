import { AppError } from "@/common/errors/app-error";
import { HttpStatus } from "@nestjs/common";

export class InvalidTokenError extends AppError {
  constructor() {
    super(
      "AuthenticationError",
      "Token inválido ou expirado.",
      "Faça login novamente para continuar.",
      HttpStatus.UNAUTHORIZED,
    );
  }
}
