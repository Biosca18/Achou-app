import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { AppModule } from "./app.module";
import { PHOTOS_DIRECTORY } from "@/modules/publications/publications.service";

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.enableCors({
    origin: ["http://localhost:8081", "http://localhost:8082"],
  });

  // As publicações guardam a foto como "uploads/<arquivo>"; o app monta a URL
  // da imagem a partir desse caminho.
  app.useStaticAssets(PHOTOS_DIRECTORY, { prefix: "/uploads/" });

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap().catch((err) => {
  console.error("Error starting the server:", err);
  process.exit(1);
});
