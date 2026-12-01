import { AppError } from "@/common/errors/app-error";
import { HttpStatus } from "@nestjs/common";

export class InvalidPhotoError extends AppError {
  constructor() {
    super(
      "UploadError",
      "A foto enviada é inválida.",
      "Envie uma imagem JPEG, PNG ou WebP de até 5 MB.",
      HttpStatus.BAD_REQUEST,
    );
  }
}
