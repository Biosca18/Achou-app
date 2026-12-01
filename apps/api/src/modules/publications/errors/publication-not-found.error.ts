import { AppError } from "@/common/errors/app-error";
import { HttpStatus } from "@nestjs/common";

export class PublicationNotFoundError extends AppError {
  constructor() {
    super(
      "NotFoundError",
      "Publicação não encontrada ou indisponível.",
      "Verifique o identificador e tente novamente.",
      HttpStatus.NOT_FOUND,
    );
  }
}
