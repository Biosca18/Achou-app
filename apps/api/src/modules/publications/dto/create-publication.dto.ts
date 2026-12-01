import { PublicationType } from "@/generated/prisma/enums";
import { Transform } from "class-transformer";
import { IsEnum, IsNotEmpty, IsString, MaxLength } from "class-validator";

export const normalizeText = ({ value }: { value: unknown }) =>
  typeof value === "string" ? value.trim().toLowerCase() : value;

export class CreatePublicationDto {
  @IsEnum(PublicationType)
  readonly type!: PublicationType;

  @Transform(normalizeText)
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  readonly title!: string;

  @Transform(normalizeText)
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  readonly description!: string;

  @Transform(normalizeText)
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  readonly category!: string;

  @Transform(normalizeText)
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  readonly location!: string;
}
