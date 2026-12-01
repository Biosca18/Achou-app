import { AuthModule } from "@/modules/auth/auth.module";
import { PrismaModule } from "@/modules/prisma/prisma.module";
import { PublicationsModule } from "@/modules/publications/publications.module";
import { UsersModule } from "@/modules/users/users.module";
import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_FILTER, APP_PIPE } from "@nestjs/core";
import * as path from "path";
import { AppController } from "@/app.controller";
import { PasswordModule } from "@/modules/password/password.module";
import { AppService } from "@/app.service";
import { GlobalExceptionFilter } from "@/common/filters/global-exception.filter";
import { ValidationPipe, HttpStatus } from "@nestjs/common";
import { AppError } from "@/common/errors/app-error";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: path.resolve(process.cwd(), "..", "..", ".env"),
      ignoreEnvFile: false,
    }),
    UsersModule,
    AuthModule,
    PublicationsModule,
    PrismaModule,
    PasswordModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
        exceptionFactory: () =>
          new AppError(
            "ValidationError",
            "Os dados informados são inválidos.",
            "Revise os campos enviados e tente novamente.",
            HttpStatus.BAD_REQUEST,
          ),
      }),
    },
  ],
})
export class AppModule {}
