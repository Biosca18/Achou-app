import { AppError } from "@/common/errors/app-error";
import { HttpStatus } from "@nestjs/common";

export class AuthenticationError extends AppError {
  constructor() {
    super(
      "AuthenticationError",
      "E-mail ou senha inválidos.",
      "Verifique suas credenciais e tente novamente.",
      HttpStatus.UNAUTHORIZED,
    );
  }
}
