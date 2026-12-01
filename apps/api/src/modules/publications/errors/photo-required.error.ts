import { AppError } from "@/common/errors/app-error";
import { HttpStatus } from "@nestjs/common";

export class PhotoRequiredError extends AppError {
  constructor() {
    super(
      "ValidationError",
      "A foto da publicação é obrigatória.",
      "Selecione uma foto e tente novamente.",
      HttpStatus.BAD_REQUEST,
    );
  }
}
