import { PublicationType } from "@/generated/prisma/enums";
import { normalizeText } from "@/modules/publications/dto/create-publication.dto";
import { Transform } from "class-transformer";
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from "class-validator";

export class UpdatePublicationDto {
  @IsOptional()
  @IsEnum(PublicationType)
  readonly type?: PublicationType;

  @IsOptional()
  @Transform(normalizeText)
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  readonly title?: string;

  @IsOptional()
  @Transform(normalizeText)
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  readonly description?: string;

  @IsOptional()
  @Transform(normalizeText)
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  readonly category?: string;

  @IsOptional()
  @Transform(normalizeText)
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  readonly location?: string;
}
