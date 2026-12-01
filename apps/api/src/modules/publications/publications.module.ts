import { AuthModule } from "@/modules/auth/auth.module";
import { PrismaModule } from "@/modules/prisma/prisma.module";
import { Module } from "@nestjs/common";
import { PublicationsController } from "./publications.controller";
import { PublicationsService } from "./publications.service";

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [PublicationsController],
  providers: [PublicationsService],
})
export class PublicationsModule {}
