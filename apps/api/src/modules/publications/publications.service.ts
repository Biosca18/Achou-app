import { AuthorizationError } from "@/common/errors/authorization.error";
import { InvalidTokenError } from "@/modules/auth/errors/invalid-token.error";
import { PrismaService } from "@/modules/prisma/prisma.service";
import { CreatePublicationDto } from "@/modules/publications/dto/create-publication.dto";
import { UpdatePublicationDto } from "@/modules/publications/dto/update-publication.dto";
import { InvalidPhotoError } from "@/modules/publications/errors/invalid-photo.error";
import { PhotoRequiredError } from "@/modules/publications/errors/photo-required.error";
import { PhotoStorageError } from "@/modules/publications/errors/photo-storage.error";
import { InvalidPublicationStateError } from "@/modules/publications/errors/invalid-publication-state.error";
import { ConfigService } from "@nestjs/config";
import { Injectable } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import { mkdir, rm, writeFile } from "node:fs/promises";
import * as path from "path";
import { PublicationNotFoundError } from "./errors/publication-not-found.error";
import { PublicationNotEditableError } from "./errors/publication-not-editable.error";
import type { Pagination } from "@/modules/publications/pagination";

export type UploadedPhoto = { buffer: Buffer };

type PhotoExtension = "jpg" | "png" | "webp";

export const PHOTOS_DIRECTORY = path.resolve(process.cwd(), "uploads");

const JPEG_SIGNATURE = [0xff, 0xd8, 0xff];
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function startsWith(buffer: Buffer, bytes: number[]) {
  return bytes.every((byte, index) => buffer[index] === byte);
}

function readAscii(buffer: Buffer, start: number, end: number) {
  return buffer.subarray(start, end).toString("latin1");
}

function detectPhotoExtension(buffer: Buffer): PhotoExtension | null {
  if (buffer.length >= 3 && startsWith(buffer, JPEG_SIGNATURE)) {
    return "jpg";
  }

  if (
    buffer.length >= 16 &&
    startsWith(buffer, PNG_SIGNATURE) &&
    readAscii(buffer, 12, 16) === "IHDR"
  ) {
    return "png";
  }

  if (
    buffer.length >= 12 &&
    readAscii(buffer, 0, 4) === "RIFF" &&
    readAscii(buffer, 8, 12) === "WEBP"
  ) {
    return "webp";
  }

  return null;
}

function todayAsDate() {
  const now = new Date();

  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
}

@Injectable()
export class PublicationsService {
  private readonly receptionName: string;
  private readonly receptionInstructions: string;

  constructor(
    private readonly prisma: PrismaService,
    configService: ConfigService,
  ) {
    this.receptionName = configService.getOrThrow<string>("RECEPTION_NAME");
    this.receptionInstructions = configService.getOrThrow<string>(
      "RECEPTION_INSTRUCTIONS",
    );
  }

  async create(
    authorId: string,
    data: CreatePublicationDto,
    photo?: UploadedPhoto,
  ) {
    if (!photo) {
      throw new PhotoRequiredError();
    }

    const extension = detectPhotoExtension(photo.buffer);

    if (!extension) {
      throw new InvalidPhotoError();
    }

    const author = await this.prisma.user.findUnique({
      where: { id: authorId },
      select: { id: true },
    });

    if (!author) {
      throw new InvalidTokenError();
    }

    const photoPath = await this.savePhoto(photo.buffer, extension);

    try {
      return await this.prisma.publication.create({
        data: {
          type: data.type,
          title: data.title,
          description: data.description,
          category: data.category,
          location: data.location,
          occurredAt: todayAsDate(),
          photoPath,
          receptionName: this.receptionName,
          receptionInstructions: this.receptionInstructions,
          authorId,
        },
        select: {
          id: true,
          type: true,
          status: true,
          title: true,
          description: true,
          category: true,
          location: true,
          occurredAt: true,
          photoPath: true,
          receptionName: true,
          receptionInstructions: true,
          createdAt: true,
          updatedAt: true,
        },
      });
    } catch (error) {
      await this.removePhoto(photoPath);
      throw error;
    }
  }

  private async savePhoto(buffer: Buffer, extension: PhotoExtension) {
    const fileName = `${randomUUID()}.${extension}`;

    try {
      await mkdir(PHOTOS_DIRECTORY, { recursive: true });
      await writeFile(path.join(PHOTOS_DIRECTORY, fileName), buffer, {
        flag: "wx",
      });
    } catch {
      throw new PhotoStorageError();
    }

    return `uploads/${fileName}`;
  }

  private async removePhoto(photoPath: string) {
    await rm(path.join(PHOTOS_DIRECTORY, path.basename(photoPath)), {
      force: true,
    }).catch(() => undefined);
  }

  async findAll({
    take,
    skip,
    search,
    type,
  }: {
    take: number;
    skip: number;
    search?: string;
    type?: "LOST" | "FOUND";
  }) {
    return this.prisma.publication.findMany({
      where: {
        status: "ACTIVE",

        ...(type && {
          type,
        }),

        ...(search && {
          OR: [
            {
              title: {
                contains: search,
                mode: "insensitive",
              },
            },
            {
              description: {
                contains: search,
                mode: "insensitive",
              },
            },
            {
              category: {
                contains: search,
                mode: "insensitive",
              },
            },
            {
              location: {
                contains: search,
                mode: "insensitive",
              },
            },
          ],
        }),
      },

      orderBy: {
        createdAt: "desc",
      },

      skip,
      take,

      select: {
        id: true,
        type: true,
        status: true,
        title: true,
        description: true,
        category: true,
        location: true,
        occurredAt: true,
        photoPath: true,
        receptionName: true,
        receptionInstructions: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  findMine(authorId: string, { take, skip }: Pagination) {
    if (!authorId) {
      throw new InvalidTokenError();
    }

    return this.prisma.publication.findMany({
      where: { authorId },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip,
      take,
      select: {
        id: true,
        type: true,
        status: true,
        title: true,
        description: true,
        category: true,
        location: true,
        occurredAt: true,
        photoPath: true,
        receptionName: true,
        receptionInstructions: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async findById(id: string, userId: string) {
    const publication = await this.prisma.publication.findUnique({
      where: { id },
    });

    if (!publication) {
      throw new PublicationNotFoundError();
    }

    if (publication.status !== "ACTIVE" && publication.authorId !== userId) {
      throw new PublicationNotFoundError();
    }

    const publicData = {
      ...publication,
      isOwner: publication.authorId === userId,
    };

    Reflect.deleteProperty(publicData, "authorId");

    return publicData;
  }
  async update(
    id: string,
    userId: string,
    data: UpdatePublicationDto,
    photo?: UploadedPhoto,
  ) {
    const publication = await this.prisma.publication.findUnique({
      where: { id },
    });

    if (!publication) {
      throw new PublicationNotFoundError();
    }

    if (publication.authorId !== userId) {
      throw new AuthorizationError();
    }

    if (publication.status !== "ACTIVE") {
      throw new PublicationNotEditableError();
    }

    let photoPath: string | undefined;

    if (photo) {
      const extension = detectPhotoExtension(photo.buffer);

      if (!extension) {
        throw new InvalidPhotoError();
      }

      photoPath = await this.savePhoto(photo.buffer, extension);
    }

    const updatedPublication = await this.prisma.publication.update({
      where: { id },
      data: { ...data, photoPath },
      omit: { authorId: true },
    });

    if (photoPath) {
      await this.removePhoto(publication.photoPath);
    }

    return updatedPublication;
  }

  async resolve(id: string, userId: string) {
    const publication = await this.prisma.publication.findUnique({
      where: { id },
    });

    if (!publication) {
      throw new PublicationNotFoundError();
    }

    if (publication.authorId !== userId) {
      throw new AuthorizationError();
    }

    if (publication.status !== "ACTIVE") {
      throw new InvalidPublicationStateError();
    }

    return this.prisma.publication.update({
      where: { id },
      data: { status: "RESOLVED" },
    });
  }

  async remove(id: string, userId: string) {
    const publication = await this.prisma.publication.findUnique({
      where: { id },
    });

    if (!publication) {
      throw new PublicationNotFoundError();
    }

    if (publication.authorId !== userId) {
      throw new AuthorizationError();
    }

    await this.prisma.publication.delete({
      where: { id },
    });

    await this.removePhoto(publication.photoPath);

    return { message: "Publicação excluída com sucesso." };
  }
}
