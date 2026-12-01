// errors/invalid-limit.error.ts
import { AppError } from "@/common/errors/app-error";
import { HttpStatus } from "@nestjs/common";

export class InvalidLimitError extends AppError {
  constructor() {
    super(
      "ValidationError",
      "O limite deve ser um número inteiro maior ou igual a 1.",
      "Revise a quantidade de itens por página e tente novamente.",
      HttpStatus.BAD_REQUEST,
    );
  }
}
