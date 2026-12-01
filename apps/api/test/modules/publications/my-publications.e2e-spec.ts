import { AppModule } from "@/app.module";
import { PrismaService } from "@/modules/prisma/prisma.service";
import orchestrator from "@/test/orchestrator";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
} from "@jest/globals";
import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import request from "supertest";
import { App } from "supertest/types";

type PublicationResponse = {
  id: string;
  title: string;
  status: string;
};

type TestUser = { id: string; token: string };

const missingTokenError = {
  name: "AuthenticationError",
  message: "Autenticação necessária.",
  action: "Faça login para acessar esse recurso.",
  status_code: 401,
};

const invalidTokenError = {
  name: "AuthenticationError",
  message: "Token inválido ou expirado.",
  action: "Faça login novamente para continuar.",
  status_code: 401,
};

const invalidPageError = {
  name: "ValidationError",
  message: "A página deve ser um número inteiro maior ou igual a 1.",
  action: "Revise a página solicitada e tente novamente.",
  status_code: 400,
};

const invalidLimitError = {
  name: "ValidationError",
  message: "O limite deve ser um número inteiro maior ou igual a 1.",
  action: "Revise a quantidade de itens por página e tente novamente.",
  status_code: 400,
};

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe("GET /publications/mine", () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let author: TestUser;
  let otherUser: TestUser;

  async function createUser(email: string): Promise<TestUser> {
    await request(app.getHttpServer())
      .post("/users")
      .send({ name: "Pessoa de teste", email, password: "senha-forte-123" })
      .expect(201);

    const login = await request(app.getHttpServer())
      .post("/auth/login")
      .send({ email, password: "senha-forte-123" })
      .expect(200);

    const user = await prisma.user.findUniqueOrThrow({
      where: { email },
      select: { id: true },
    });

    return { id: user.id, token: (login.body as { token: string }).token };
  }

  function createPublication(data: {
    title: string;
    authorId: string | null;
    status?: "ACTIVE" | "RESOLVED";
    createdAt?: Date;
  }) {
    return prisma.publication.create({
      data: {
        type: "LOST",
        status: data.status ?? "ACTIVE",
        title: data.title,
        description: "descrição de teste",
        category: "objetos",
        location: "bloco a",
        occurredAt: new Date("2026-10-01T00:00:00.000Z"),
        photoPath: "uploads/teste.jpg",
        receptionName: "recepção",
        receptionInstructions: "procurar a equipe",
        authorId: data.authorId,
        ...(data.createdAt ? { createdAt: data.createdAt } : {}),
      },
    });
  }

  function getMine(token: string) {
    return request(app.getHttpServer())
      .get("/publications/mine")
      .set("Authorization", `Bearer ${token}`);
  }

  function titles(body: unknown) {
    return (body as PublicationResponse[]).map((item) => item.title);
  }

  beforeAll(async () => {
    await orchestrator.waitForAllServices();
    orchestrator.runPendingMigrations();

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
    prisma = app.get(PrismaService);
  });

  beforeEach(async () => {
    await orchestrator.clearDatabase();
    author = await createUser("autor@achou.test");
    otherUser = await createUser("outra@achou.test");
  });

  afterAll(async () => {
    await app.close();
  });

  describe("Autenticação", () => {
    it("Sem token retorna o MissingTokenError completo", async () => {
      const response = await request(app.getHttpServer()).get(
        "/publications/mine",
      );

      expect(response.status).toBe(401);
      expect(response.body).toEqual(missingTokenError);
    });

    it("Token inválido retorna o InvalidTokenError completo", async () => {
      const response = await getMine("token-invalido");

      expect(response.status).toBe(401);
      expect(response.body).toEqual(invalidTokenError);
    });
  });

  describe("Conteúdo da lista", () => {
    it("Retorna lista vazia quando o usuário ainda não publicou", async () => {
      await createPublication({
        title: "da outra pessoa",
        authorId: otherUser.id,
      });

      const response = await getMine(author.token);

      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });

    it("Retorna o corpo público completo das próprias publicações, ativas e resolvidas", async () => {
      const active = await createPublication({
        title: "ativa",
        authorId: author.id,
        createdAt: new Date("2026-10-02T10:00:00.000Z"),
      });
      const resolved = await createPublication({
        title: "resolvida",
        authorId: author.id,
        status: "RESOLVED",
        createdAt: new Date("2026-10-01T10:00:00.000Z"),
      });

      const response = await getMine(author.token);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(
        [active, resolved].map((publication) => ({
          id: publication.id,
          type: publication.type,
          status: publication.status,
          title: publication.title,
          description: publication.description,
          category: publication.category,
          location: publication.location,
          occurredAt: publication.occurredAt.toISOString(),
          photoPath: publication.photoPath,
          receptionName: publication.receptionName,
          receptionInstructions: publication.receptionInstructions,
          createdAt: publication.createdAt.toISOString(),
          updatedAt: publication.updatedAt.toISOString(),
        })),
      );

      for (const item of response.body as PublicationResponse[]) {
        expect(item.id).toMatch(UUID_PATTERN);
        expect(item).not.toHaveProperty("authorId");
        expect(item).not.toHaveProperty("author");
      }
    });

    it("Não retorna publicações de outro usuário nem as sem autor", async () => {
      await createPublication({ title: "minha", authorId: author.id });
      await createPublication({
        title: "de outra pessoa",
        authorId: otherUser.id,
      });
      await createPublication({ title: "conta excluída", authorId: null });

      const response = await getMine(author.token);

      expect(response.status).toBe(200);
      expect(titles(response.body)).toEqual(["minha"]);
    });

    it("Cada token vê somente as próprias publicações", async () => {
      await createPublication({ title: "do autor", authorId: author.id });
      await createPublication({
        title: "da outra pessoa",
        authorId: otherUser.id,
      });

      const response = await getMine(otherUser.token);

      expect(titles(response.body)).toEqual(["da outra pessoa"]);
    });

    it("Ignora userId e authorId enviados pelo cliente", async () => {
      await createPublication({ title: "minha", authorId: author.id });
      await createPublication({
        title: "de outra pessoa",
        authorId: otherUser.id,
      });

      const response = await getMine(author.token).query({
        userId: otherUser.id,
        authorId: otherUser.id,
      });

      expect(response.status).toBe(200);
      expect(titles(response.body)).toEqual(["minha"]);
    });

    it("Publicação de conta excluída deixa de aparecer para todos", async () => {
      await createPublication({ title: "preservada", authorId: author.id });
      await prisma.user.delete({ where: { id: author.id } });

      const response = await getMine(otherUser.token);

      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });
  });

  describe("Ordenação e paginação", () => {
    it("Ordena da publicação mais recente para a mais antiga", async () => {
      await createPublication({
        title: "antiga",
        authorId: author.id,
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
      });
      await createPublication({
        title: "recente",
        authorId: author.id,
        createdAt: new Date("2026-02-01T00:00:00.000Z"),
      });

      const response = await getMine(author.token);

      expect(titles(response.body)).toEqual(["recente", "antiga"]);
    });

    it("Usa limite padrão de 20 publicações", async () => {
      for (let day = 1; day <= 21; day += 1) {
        await createPublication({
          title: `publicação ${day}`,
          authorId: author.id,
          createdAt: new Date(Date.UTC(2026, 0, day)),
        });
      }

      const response = await getMine(author.token);

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(20);
    });

    it("Limita a no máximo 50 publicações por página", async () => {
      for (let day = 1; day <= 51; day += 1) {
        await createPublication({
          title: `publicação ${day}`,
          authorId: author.id,
          createdAt: new Date(Date.UTC(2026, 0, day)),
        });
      }

      const response = await getMine(author.token).query({ limit: 100 });

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(50);
    });

    it("Retorna a segunda página", async () => {
      for (let day = 1; day <= 3; day += 1) {
        await createPublication({
          title: `publicação ${day}`,
          authorId: author.id,
          createdAt: new Date(Date.UTC(2026, 0, day)),
        });
      }

      const response = await getMine(author.token).query({ page: 2, limit: 2 });

      expect(response.status).toBe(200);
      expect(titles(response.body)).toEqual(["publicação 1"]);
    });

    it.each([
      ["page", "0", invalidPageError],
      ["page", "abc", invalidPageError],
      ["limit", "0", invalidLimitError],
      ["limit", "1.5", invalidLimitError],
    ])(
      "Rejeita parâmetro inválido %s=%s",
      async (parameter, value, expectedBody) => {
        const response = await getMine(author.token).query({
          [parameter]: value,
        });

        expect(response.status).toBe(400);
        expect(response.body).toEqual(expectedBody);
      },
    );
  });
});
