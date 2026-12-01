import { AppError } from "@/common/errors/app-error";
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import { HttpAdapterHost } from "@nestjs/core";
import { Response } from "express";

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  constructor(private readonly httpAdapterHost: HttpAdapterHost) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const { httpAdapter } = this.httpAdapterHost;
    const context = host.switchToHttp();
    const response = context.getResponse<Response>();

    if (exception instanceof AppError) {
      const body = {
        name: exception.name,
        message: exception.message,
        action: exception.action,
        status_code: exception.statusCode,
      };

      httpAdapter.reply(response, body, exception.statusCode);
      return;
    }

    if (exception instanceof NotFoundException) {
      const body = {
        name: "NotFoundError",
        message: "Rota não encontrada.",
        action: "Verifique o endereço e o método HTTP utilizados.",
        status_code: HttpStatus.NOT_FOUND,
      };

      httpAdapter.reply(response, body, HttpStatus.NOT_FOUND);
      return;
    }

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const body = {
        name: exception.name,
        message: exception.message,
        action: "Verifique os parâmetros enviados e tente novamente",
        status_code: status,
      };

      httpAdapter.reply(response, body, status);
      return;
    }

    this.logger.error(
      "Erro inesperado capturado pelo filtro global",
      exception instanceof Error ? exception.stack : String(exception),
    );

    const body = {
      name: "InternalServerError",
      message: "Não foi possível concluir a operação agora.",
      action: "Tente novamente em alguns instantes.",
      status_code: HttpStatus.INTERNAL_SERVER_ERROR,
    };

    httpAdapter.reply(response, body, HttpStatus.INTERNAL_SERVER_ERROR);
  }
}
