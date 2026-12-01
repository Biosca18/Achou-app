import { AppError } from "@/common/errors/app-error";
import { HttpStatus } from "@nestjs/common";

export class EmailAlreadyInUseError extends AppError {
  constructor() {
    super(
      "ValidationError",
      "O e-mail informado já está sendo utilizado.",
      "Utilize outro e-mail para realizar esta operação.",
      HttpStatus.BAD_REQUEST,
    );
  }
}
