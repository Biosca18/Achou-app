import { AppError } from "@/common/errors/app-error";
import { PublicationType } from "@/generated/prisma/enums";
import { JwtAuthGuard } from "@/modules/auth/jwt-auth.guard";
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseEnumPipe,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import type { Request } from "express";
import { CreatePublicationDto } from "./dto/create-publication.dto";
import { UpdatePublicationDto } from "./dto/update-publication.dto";
import { PublicationNotFoundError } from "./errors/publication-not-found.error";
import { PhotoUploadInterceptor } from "./photo-upload.interceptor";
import { PublicationsService } from "./publications.service";
import type { UploadedPhoto } from "./publications.service";
import { parsePagination } from "./pagination";

// Um identificador malformado não corresponde a nenhuma publicação.
const publicationIdPipe = new ParseUUIDPipe({
  exceptionFactory: () => new PublicationNotFoundError(),
});

type AuthenticatedRequest = Request & {
  user: {
    id: string;
  };
};

@Controller("publications")
@UseGuards(JwtAuthGuard)
export class PublicationsController {
  constructor(private readonly publicationsService: PublicationsService) {}

  @Get()
  async findAll(
    @Query("limit") limit?: string,
    @Query("page") page?: string,
    @Query("search") search?: string,
    @Query(
      "type",
      new ParseEnumPipe(PublicationType, {
        optional: true,
        exceptionFactory() {
          return new AppError(
            "ValidationError",
            "O tipo deve ser LOST ou FOUND.",
            "Revise o filtro de tipo e tente novamente.",
            400,
          );
        },
      }),
    )
    type?: PublicationType,
  ) {
    const currentPage = page === undefined ? 1 : Number(page);
    const requestedLimit = limit === undefined ? 20 : Number(limit);

    if (!Number.isInteger(currentPage) || currentPage < 1) {
      throw new AppError(
        "ValidationError",
        "A página deve ser um número inteiro maior ou igual a 1.",
        "Revise a página solicitada e tente novamente.",
        400,
      );
    }

    if (!Number.isInteger(requestedLimit) || requestedLimit < 1) {
      throw new AppError(
        "ValidationError",
        "O limite deve ser um número inteiro maior ou igual a 1.",
        "Revise a quantidade de itens por página e tente novamente.",
        400,
      );
    }

    const take = Math.min(requestedLimit, 50);
    const skip = (currentPage - 1) * take;

    return this.publicationsService.findAll({
      take,
      skip,
      search: search?.trim() || undefined,
      type,
    });
  }

  @Get("mine")
  findMine(
    @Req() request: AuthenticatedRequest,
    @Query("page") page?: string,
    @Query("limit") limit?: string,
  ) {
    return this.publicationsService.findMine(
      request.user.id,
      parsePagination(page, limit),
    );
  }

  @Get(":id")
  async findById(
    @Param("id", publicationIdPipe) id: string,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.publicationsService.findById(id, request.user.id);
  }

  @Post()
  @UseInterceptors(PhotoUploadInterceptor)
  create(
    @Req() request: AuthenticatedRequest,
    @Body() createPublicationDto: CreatePublicationDto,
    @UploadedFile() photo?: UploadedPhoto,
  ) {
    return this.publicationsService.create(
      request.user.id,
      createPublicationDto,
      photo,
    );
  }

  @Patch(":id")
  @UseInterceptors(PhotoUploadInterceptor)
  update(
    @Param("id", publicationIdPipe) id: string,
    @Req() request: AuthenticatedRequest,
    @Body() updatePublicationDto: UpdatePublicationDto,
    @UploadedFile() photo?: UploadedPhoto,
  ) {
    return this.publicationsService.update(
      id,
      request.user.id,
      updatePublicationDto,
      photo,
    );
  }

  @Patch(":id/resolve")
  resolve(@Param("id") id: string, @Req() request: AuthenticatedRequest) {
    return this.publicationsService.resolve(id, request.user.id);
  }

  @Delete(":id")
  remove(
    @Param("id", publicationIdPipe) id: string,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.publicationsService.remove(id, request.user.id);
  }
}
