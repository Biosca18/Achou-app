import { AppError } from "@/common/errors/app-error";
import { HttpStatus } from "@nestjs/common";

export class PublicationNotEditableError extends AppError {
  constructor() {
    super(
      "PublicationNotEditableError",
      "Esta publicação já foi resolvida e não pode mais ser editada.",
      "Edite apenas publicações que ainda estão ativas.",
      HttpStatus.CONFLICT,
    );
  }
}
