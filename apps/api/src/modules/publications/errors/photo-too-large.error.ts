import { AppError } from "@/common/errors/app-error";
import { HttpStatus } from "@nestjs/common";

export class PhotoTooLargeError extends AppError {
  constructor() {
    super(
      "UploadError",
      "A foto excede o tamanho máximo de 5 MB.",
      "Escolha uma foto menor e tente novamente.",
      HttpStatus.PAYLOAD_TOO_LARGE,
    );
  }
}
