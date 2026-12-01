import { AppModule } from "@/app.module";
import { AppError } from "@/common/errors/app-error";
import { afterEach, beforeEach, describe } from "@jest/globals";
import { Controller, Get, HttpStatus, INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import request from "supertest";
import { App } from "supertest/types";

@Controller("teste")
class TestErrorController {
  @Get("app-error")
  throwAppError() {
    throw new AppError(
      "TestError",
      "Erro previsto de teste",
      "faça alguma coisa.",
      HttpStatus.CONFLICT,
    );
  }
  @Get("unexpected-error")
  throwUnexpectedError() {
    throw new Error("senha=123456 banco=postgres query=select * from users");
  }
}

describe("Testa erros globais da aplicação", () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
      controllers: [TestErrorController],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it("Requisição para rota inexistente retorna 404", async () => {
    const response = await request(app.getHttpServer()).get(
      "/rota-inexistente",
    );

    expect(response.status).toBe(404);

    expect(response.body).toEqual({
      name: "NotFoundError",
      message: "Rota não encontrada.",
      action: "Verifique o endereço e o método HTTP utilizados.",
      status_code: 404,
    });
  });

  it("AppError retorna contrato de erro padronizado", async () => {
    const response = await request(app.getHttpServer()).get("/teste/app-error");

    expect(response.status).toBe(409);

    expect(response.body).toEqual({
      name: "TestError",
      message: "Erro previsto de teste",
      action: "faça alguma coisa.",
      status_code: 409,
    });
  });

  it("Error inesperado retorna resposta segura", async () => {
    const response = await request(app.getHttpServer()).get(
      "/teste/unexpected-error",
    );

    expect(response.status).toBe(500);

    expect(response.body).toEqual({
      name: "InternalServerError",
      message: "Não foi possível concluir a operação agora.",
      action: "Tente novamente em alguns instantes.",
      status_code: 500,
    });
  });

  afterEach(async () => {
    await app.close();
  });
});
