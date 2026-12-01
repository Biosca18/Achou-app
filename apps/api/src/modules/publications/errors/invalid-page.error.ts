// errors/invalid-page.error.ts
import { AppError } from "@/common/errors/app-error";
import { HttpStatus } from "@nestjs/common";

export class InvalidPageError extends AppError {
  constructor() {
    super(
      "ValidationError",
      "A página deve ser um número inteiro maior ou igual a 1.",
      "Revise a página solicitada e tente novamente.",
      HttpStatus.BAD_REQUEST,
    );
  }
}
