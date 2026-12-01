import { InvalidPhotoError } from "@/modules/publications/errors/invalid-photo.error";
import { PhotoRequiredError } from "@/modules/publications/errors/photo-required.error";
import { PhotoTooLargeError } from "@/modules/publications/errors/photo-too-large.error";
import type { Request } from "express";
import {
  BadRequestException,
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  PayloadTooLargeException,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";

const MAX_PHOTO_SIZE_BYTES = 5 * 1024 * 1024;

type RequestWithFile = Request & {
  file?: {
    size: number;
  };
};

function isUnexpectedField(error: unknown): boolean {
  if (typeof error !== "object" || error === null) {
    return false;
  }

  const details = error as {
    code?: unknown;
    message?: unknown;
    cause?: unknown;
  };

  if (details.code === "LIMIT_UNEXPECTED_FILE") {
    return true;
  }

  if (
    typeof details.message === "string" &&
    /Unexpected (?:file )?field/i.test(details.message)
  ) {
    return true;
  }

  if (details.cause && isUnexpectedField(details.cause)) {
    return true;
  }

  if (error instanceof BadRequestException) {
    const response = error.getResponse();
    const responseText =
      typeof response === "string" ? response : JSON.stringify(response);

    return /Unexpected (?:file )?field/i.test(responseText);
  }

  return false;
}

function toPublicationError(error: unknown): unknown {
  if (error instanceof PayloadTooLargeException) {
    return new PhotoTooLargeError();
  }

  if (isUnexpectedField(error)) {
    return new PhotoRequiredError();
  }

  if (error instanceof BadRequestException) {
    return new InvalidPhotoError();
  }

  if (
    error instanceof Error &&
    /^(Multipart|Unexpected end of form)/.test(error.message)
  ) {
    return new InvalidPhotoError();
  }

  return error;
}

@Injectable()
export class PhotoUploadInterceptor implements NestInterceptor {
  private readonly upload = new (FileInterceptor("photo", {
    limits: {
      fileSize: MAX_PHOTO_SIZE_BYTES + 1,
      files: 1,
      fields: 10,
      parts: 12,
    },
  }))();

  async intercept(context: ExecutionContext, next: CallHandler) {
    try {
      const result = await this.upload.intercept(context, next);
      const request = context.switchToHttp().getRequest<RequestWithFile>();

      if (request.file && request.file.size > MAX_PHOTO_SIZE_BYTES) {
        throw new PhotoTooLargeError();
      }

      return result;
    } catch (error) {
      throw toPublicationError(error);
    }
  }
}
