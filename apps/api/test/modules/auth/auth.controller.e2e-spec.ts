import { AppModule } from "@/app.module";
import { PrismaService } from "@/modules/prisma/prisma.service";
import { UsersService } from "@/modules/users/users.service";
import { beforeEach, describe } from "@jest/globals";
import { INestApplication } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Test, TestingModule } from "@nestjs/testing";
import request from "supertest";
import { App } from "supertest/types";
import { version as uuidVersion } from "uuid";
import orchestrator from "@/test/orchestrator";

interface PublicUser {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

interface LoginResponse {
  token: string;
  user: PublicUser;
}

describe("Autenticação", () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let jwtService: JwtService;
  let usersService: UsersService;
  let userId: string;

  beforeAll(async () => {
    await orchestrator.waitForAllServices();
    orchestrator.runPendingMigrations();

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    prisma = app.get(PrismaService);
    jwtService = app.get(JwtService);
    usersService = app.get(UsersService);
  });

  beforeEach(async () => {
    await orchestrator.clearDatabase();

    const response = await request(app.getHttpServer()).post("/users").send({
      name: "Usuário de teste",
      email: "usuario@teste.com",
      password: "senha-forte-123",
    });

    userId = (response.body as PublicUser).id;
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  afterAll(async () => {
    await app.close();
  });

  async function loginAndGetToken() {
    const response = await request(app.getHttpServer())
      .post("/auth/login")
      .send({ email: "usuario@teste.com", password: "senha-forte-123" });

    return (response.body as LoginResponse).token;
  }

  describe("POST /auth/login", () => {
    it("Retorna token e dados públicos com credenciais válidas", async () => {
      const response = await request(app.getHttpServer())
        .post("/auth/login")
        .send({ email: "usuario@teste.com", password: "senha-forte-123" });

      expect(response.status).toBe(200);

      const responseBody = response.body as LoginResponse;

      expect(responseBody).toEqual({
        token: responseBody.token,
        user: {
          id: userId,
          name: "Usuário de teste",
          email: "usuario@teste.com",
          createdAt: responseBody.user.createdAt,
          updatedAt: responseBody.user.updatedAt,
        },
      });

      expect(uuidVersion(responseBody.user.id)).toBe(4);

      const tokenPayload = jwtService.verify<{ sub: string; exp: number }>(
        responseBody.token,
      );

      expect(tokenPayload.sub).toBe(userId);
      expect(tokenPayload.exp).toBeGreaterThan(Date.now() / 1000);

      const userInDatabase = await prisma.user.findUniqueOrThrow({
        where: { id: userId },
      });
      const responseText = JSON.stringify(responseBody);

      expect(responseText).not.toContain("senha-forte-123");
      expect(responseText).not.toContain(userInDatabase.passwordHash);
      expect(responseText).not.toContain(process.env.PASSWORD_PEPPER);
      expect(responseText).not.toContain(process.env.JWT_SECRET);
    });

    it("Aceita email com letras maiúsculas e espaços", async () => {
      const response = await request(app.getHttpServer())
        .post("/auth/login")
        .send({ email: "  USUARIO@Teste.com ", password: "senha-forte-123" });

      expect(response.status).toBe(200);

      const responseBody = response.body as LoginResponse;

      expect(responseBody.user.id).toBe(userId);
    });

    it("Retorna 401 para email que não existe", async () => {
      const response = await request(app.getHttpServer())
        .post("/auth/login")
        .send({ email: "outro@teste.com", password: "senha-forte-123" });

      expect(response.status).toBe(401);

      expect(response.body).toEqual({
        name: "AuthenticationError",
        message: "E-mail ou senha inválidos.",
        action: "Verifique suas credenciais e tente novamente.",
        status_code: 401,
      });
    });

    it("Retorna o mesmo 401 para senha errada", async () => {
      const response = await request(app.getHttpServer())
        .post("/auth/login")
        .send({ email: "usuario@teste.com", password: "senha-errada-456" });

      expect(response.status).toBe(401);

      expect(response.body).toEqual({
        name: "AuthenticationError",
        message: "E-mail ou senha inválidos.",
        action: "Verifique suas credenciais e tente novamente.",
        status_code: 401,
      });
    });

    it("Retorna 400 quando falta a senha", async () => {
      const response = await request(app.getHttpServer())
        .post("/auth/login")
        .send({ email: "usuario@teste.com" });

      expect(response.status).toBe(400);

      expect(response.body).toEqual({
        name: "ValidationError",
        message: "Os dados informados são inválidos.",
        action: "Revise os campos enviados e tente novamente.",
        status_code: 400,
      });
    });

    it("Retorna 400 para email inválido", async () => {
      const response = await request(app.getHttpServer())
        .post("/auth/login")
        .send({ email: "usuario", password: "senha-forte-123" });

      expect(response.status).toBe(400);

      expect(response.body).toEqual({
        name: "ValidationError",
        message: "Os dados informados são inválidos.",
        action: "Revise os campos enviados e tente novamente.",
        status_code: 400,
      });
    });
  });

  describe("GET /auth/me", () => {
    it("Retorna o usuário logado com token válido", async () => {
      const token = await loginAndGetToken();

      const response = await request(app.getHttpServer())
        .get("/auth/me")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(200);

      const responseBody = response.body as PublicUser;

      expect(responseBody).toEqual({
        id: userId,
        name: "Usuário de teste",
        email: "usuario@teste.com",
        createdAt: responseBody.createdAt,
        updatedAt: responseBody.updatedAt,
      });

      const responseText = JSON.stringify(responseBody);

      expect(responseText).not.toContain(process.env.PASSWORD_PEPPER);
      expect(responseText).not.toContain(process.env.JWT_SECRET);
    });

    it("Retorna 401 sem token e não busca o usuário", async () => {
      const findPublicById = jest.spyOn(usersService, "findPublicById");

      const response = await request(app.getHttpServer()).get("/auth/me");

      expect(response.status).toBe(401);

      expect(response.body).toEqual({
        name: "AuthenticationError",
        message: "Autenticação necessária.",
        action: "Faça login para acessar esse recurso.",
        status_code: 401,
      });

      expect(findPublicById).not.toHaveBeenCalled();
    });

    it("Retorna 401 para token que não é um JWT", async () => {
      const findPublicById = jest.spyOn(usersService, "findPublicById");

      const response = await request(app.getHttpServer())
        .get("/auth/me")
        .set("Authorization", "Bearer token-que-nao-e-jwt");

      expect(response.status).toBe(401);

      expect(response.body).toEqual({
        name: "AuthenticationError",
        message: "Token inválido ou expirado.",
        action: "Faça login novamente para continuar.",
        status_code: 401,
      });

      expect(findPublicById).not.toHaveBeenCalled();
    });

    it("Retorna 401 para header sem o prefixo Bearer", async () => {
      const token = await loginAndGetToken();

      const response = await request(app.getHttpServer())
        .get("/auth/me")
        .set("Authorization", token);

      expect(response.status).toBe(401);

      expect(response.body).toEqual({
        name: "AuthenticationError",
        message: "Token inválido ou expirado.",
        action: "Faça login novamente para continuar.",
        status_code: 401,
      });
    });

    it("Retorna 401 para token assinado com outro segredo", async () => {
      const findPublicById = jest.spyOn(usersService, "findPublicById");
      const fakeToken = jwtService.sign(
        { sub: userId },
        { secret: "outro-segredo" },
      );

      const response = await request(app.getHttpServer())
        .get("/auth/me")
        .set("Authorization", `Bearer ${fakeToken}`);

      expect(response.status).toBe(401);

      expect(response.body).toEqual({
        name: "AuthenticationError",
        message: "Token inválido ou expirado.",
        action: "Faça login novamente para continuar.",
        status_code: 401,
      });

      expect(findPublicById).not.toHaveBeenCalled();
    });

    it("Retorna 401 para token expirado", async () => {
      const findPublicById = jest.spyOn(usersService, "findPublicById");
      const expiredToken = jwtService.sign({ sub: userId }, { expiresIn: -60 });

      const response = await request(app.getHttpServer())
        .get("/auth/me")
        .set("Authorization", `Bearer ${expiredToken}`);

      expect(response.status).toBe(401);

      expect(response.body).toEqual({
        name: "AuthenticationError",
        message: "Token inválido ou expirado.",
        action: "Faça login novamente para continuar.",
        status_code: 401,
      });

      expect(findPublicById).not.toHaveBeenCalled();
    });

    it("Retorna 401 quando o usuário do token foi removido", async () => {
      const token = await loginAndGetToken();

      await prisma.user.delete({ where: { id: userId } });

      const response = await request(app.getHttpServer())
        .get("/auth/me")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(401);

      expect(response.body).toEqual({
        name: "AuthenticationError",
        message: "Token inválido ou expirado.",
        action: "Faça login novamente para continuar.",
        status_code: 401,
      });
    });
  });
});
