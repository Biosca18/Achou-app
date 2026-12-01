import { AppError } from "@/common/errors/app-error";
import { HttpStatus } from "@nestjs/common";

export class InvalidPublicationStateError extends AppError {
  constructor() {
    super(
      "InvalidPublicationStateError",
      "Esta publicação não está mais ativa.",
      "Atualize a publicação e tente novamente.",
      HttpStatus.CONFLICT,
    );
  }
}
