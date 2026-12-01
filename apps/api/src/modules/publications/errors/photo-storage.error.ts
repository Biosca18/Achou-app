import { AppError } from "@/common/errors/app-error";
import { HttpStatus } from "@nestjs/common";

export class PhotoStorageError extends AppError {
  constructor() {
    super(
      "StorageError",
      "Não foi possível salvar a foto da publicação.",
      "Tente novamente mais tarde.",
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
  }
}
