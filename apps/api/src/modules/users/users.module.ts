import { Module } from "@nestjs/common";
import { UsersService } from "@/modules/users/users.service";
import { PrismaModule } from "@/modules/prisma/prisma.module";
import { PasswordModule } from "@/modules/password/password.module";
import { UsersController } from "./users.controller";

@Module({
  imports: [PrismaModule, PasswordModule],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
