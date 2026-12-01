import { AppModule } from "@/app.module";
import { PasswordService } from "@/modules/password/password.service";
import { PrismaService } from "@/modules/prisma/prisma.service";
import { beforeEach, describe } from "@jest/globals";
import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import request from "supertest";
import { App } from "supertest/types";
import { version as uuidVersion } from "uuid";
import orchestrator from "@/test/orchestrator";

export interface CreateUserResponse {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

describe("POST /users", () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let password: PasswordService;

  beforeAll(async () => {
    await orchestrator.waitForAllServices();
    orchestrator.runPendingMigrations();

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    prisma = app.get(PrismaService);
    password = app.get(PasswordService);
  });

  beforeEach(async () => {
    await orchestrator.clearDatabase();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  afterAll(async () => {
    await app.close();
  });

  describe("Anonymous user", () => {
    it("Cria usuário com dados válidos", async () => {
      const response = await request(app.getHttpServer()).post("/users").send({
        name: "Usuário de teste",
        email: "usuario@teste.com",
        password: "senha-forte-123",
      });

      expect(response.status).toBe(201);

      const responseBody = response.body as CreateUserResponse;

      expect(responseBody).toEqual({
        id: responseBody.id,
        name: "Usuário de teste",
        email: "usuario@teste.com",
        createdAt: responseBody.createdAt,
        updatedAt: responseBody.updatedAt,
      });

      expect(uuidVersion(responseBody.id)).toBe(4);
      expect(Date.parse(responseBody.createdAt)).not.toBeNaN();
      expect(Date.parse(responseBody.updatedAt)).not.toBeNaN();

      const userInDatabase = await prisma.user.findUniqueOrThrow({
        where: { id: responseBody.id },
      });

      expect(userInDatabase.passwordHash).not.toBe("senha-forte-123");

      const correctPasswordMatch = await password.compare(
        "senha-forte-123",
        userInDatabase.passwordHash,
      );

      const incorrectPasswordMatch = await password.compare(
        "senhaErrada",
        userInDatabase.passwordHash,
      );

      expect(correctPasswordMatch).toBe(true);
      expect(incorrectPasswordMatch).toBe(false);
    });

    it("Salva o email em minúsculas e sem espaços", async () => {
      const response = await request(app.getHttpServer()).post("/users").send({
        name: "Usuário de teste",
        email: "  USUARIO@Teste.com ",
        password: "senha-forte-123",
      });

      expect(response.status).toBe(201);

      const responseBody = response.body as CreateUserResponse;

      expect(responseBody.email).toBe("usuario@teste.com");
    });

    it("Retorna 400 para email já cadastrado", async () => {
      const response = await request(app.getHttpServer()).post("/users").send({
        name: "Usuário de teste",
        email: "usuario@teste.com",
        password: "senha-forte-123",
      });

      expect(response.status).toBe(201);

      const response2 = await request(app.getHttpServer()).post("/users").send({
        name: "Outro usuário",
        email: "Usuario@teste.com",
        password: "senha-forte-123",
      });

      expect(response2.status).toBe(400);

      expect(response2.body).toEqual({
        name: "ValidationError",
        message: "O e-mail informado já está sendo utilizado.",
        action: "Utilize outro e-mail para realizar esta operação.",
        status_code: 400,
      });
    });

    it("Retorna 400 quando não envia nenhum dado", async () => {
      const response = await request(app.getHttpServer()).post("/users");

      expect(response.status).toBe(400);

      expect(response.body).toEqual({
        name: "ValidationError",
        message: "Os dados informados são inválidos.",
        action: "Revise os campos enviados e tente novamente.",
        status_code: 400,
      });
    });

    it("Retorna 400 para nome com menos de 3 caracteres", async () => {
      const response = await request(app.getHttpServer()).post("/users").send({
        name: "ab",
        email: "usuario@teste.com",
        password: "senha-forte-123",
      });

      expect(response.status).toBe(400);

      expect(response.body).toEqual({
        name: "ValidationError",
        message: "Os dados informados são inválidos.",
        action: "Revise os campos enviados e tente novamente.",
        status_code: 400,
      });
    });

    it("Retorna 400 para email inválido", async () => {
      const response = await request(app.getHttpServer()).post("/users").send({
        name: "Usuário de teste",
        email: "usuario-sem-arroba",
        password: "senha-forte-123",
      });

      expect(response.status).toBe(400);

      expect(response.body).toEqual({
        name: "ValidationError",
        message: "Os dados informados são inválidos.",
        action: "Revise os campos enviados e tente novamente.",
        status_code: 400,
      });
    });

    it("Retorna 400 para senha com menos de 8 caracteres", async () => {
      const response = await request(app.getHttpServer()).post("/users").send({
        name: "Usuário de teste",
        email: "usuario@teste.com",
        password: "1234567",
      });

      expect(response.status).toBe(400);

      expect(response.body).toEqual({
        name: "ValidationError",
        message: "Os dados informados são inválidos.",
        action: "Revise os campos enviados e tente novamente.",
        status_code: 400,
      });
    });

    it("Retorna 400 para campo que não existe no cadastro", async () => {
      const response = await request(app.getHttpServer()).post("/users").send({
        name: "Usuário de teste",
        email: "usuario@teste.com",
        password: "senha-forte-123",
        role: "admin",
      });

      expect(response.status).toBe(400);

      expect(response.body).toEqual({
        name: "ValidationError",
        message: "Os dados informados são inválidos.",
        action: "Revise os campos enviados e tente novamente.",
        status_code: 400,
      });

      const usersInDatabase = await prisma.user.count();

      expect(usersInDatabase).toBe(0);
    });

    it("Retorna 404 para método GET", async () => {
      const response = await request(app.getHttpServer()).get("/users");

      expect(response.status).toBe(404);

      expect(response.body).toEqual({
        name: "NotFoundError",
        message: "Rota não encontrada.",
        action: "Verifique o endereço e o método HTTP utilizados.",
        status_code: 404,
      });
    });

    it("Retorna 500 sem expor detalhes quando o banco falha", async () => {
      jest
        .spyOn(prisma.user, "create")
        .mockRejectedValueOnce(new Error("connection refused"));

      const response = await request(app.getHttpServer()).post("/users").send({
        name: "Usuário de teste",
        email: "usuario@teste.com",
        password: "senha-forte-123",
      });

      expect(response.status).toBe(500);

      expect(response.body).toEqual({
        name: "InternalServerError",
        message: "Não foi possível concluir a operação agora.",
        action: "Tente novamente em alguns instantes.",
        status_code: 500,
      });
    });
  });
});
