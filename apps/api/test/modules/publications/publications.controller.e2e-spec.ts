import { AppModule } from "@/app.module";
import { PrismaService } from "@/modules/prisma/prisma.service";
import orchestrator from "@/test/orchestrator";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from "@jest/globals";
import { INestApplication } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { Test, TestingModule } from "@nestjs/testing";
import { randomUUID } from "node:crypto";
import fsPromises from "node:fs/promises";
import path from "node:path";
import request from "supertest";
import { App } from "supertest/types";

type PublicationResponse = {
  id: string;
  type: string;
  status: string;
  title: string;
  description: string;
  category: string;
  location: string;
  occurredAt: string;
  photoPath: string;
  receptionName: string;
  receptionInstructions: string;
  createdAt: string;
  updatedAt: string;
};

type TestUser = { id: string; token: string };

type Photo = { buffer: Buffer; filename: string; contentType: string };

type SendOptions = {
  token?: string | null;
  fields?: Record<string, string | undefined>;
  photo?: Photo | null;
  photoField?: string;
};

const MAX_PHOTO_SIZE_BYTES = 5 * 1024 * 1024;
const UPLOADS_DIRECTORY = path.resolve(process.cwd(), "uploads");
const PASSWORD = "senha-forte-123";

const validationError = {
  name: "ValidationError",
  message: "Os dados informados são inválidos.",
  action: "Revise os campos enviados e tente novamente.",
  status_code: 400,
};

const invalidPhotoError = {
  name: "UploadError",
  message: "A foto enviada é inválida.",
  action: "Envie uma imagem JPEG, PNG ou WebP de até 5 MB.",
  status_code: 400,
};

const photoRequiredError = {
  name: "ValidationError",
  message: "A foto da publicação é obrigatória.",
  action: "Selecione uma foto e tente novamente.",
  status_code: 400,
};

const invalidTokenError = {
  name: "AuthenticationError",
  message: "Token inválido ou expirado.",
  action: "Faça login novamente para continuar.",
  status_code: 401,
};

const internalError = {
  name: "InternalServerError",
  message: "Não foi possível concluir a operação agora.",
  action: "Tente novamente em alguns instantes.",
  status_code: 500,
};

const validFields = {
  type: "LOST",
  title: "Carteira preta",
  description: "Carteira de couro preta com documentos",
  category: "documentos",
  location: "biblioteca",
};

function makeJpeg(size = 64) {
  return Buffer.concat([
    Buffer.from([0xff, 0xd8, 0xff, 0xe0]),
    Buffer.alloc(size - 4, 0x01),
  ]);
}

function makePng(size = 64) {
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    Buffer.from([0x00, 0x00, 0x00, 0x0d]),
    Buffer.from("IHDR", "latin1"),
    Buffer.alloc(size - 16, 0x01),
  ]);
}

function makeWebp(size = 64) {
  const riffSize = Buffer.alloc(4);
  riffSize.writeUInt32LE(size - 8);

  return Buffer.concat([
    Buffer.from("RIFF", "latin1"),
    riffSize,
    Buffer.from("WEBP", "latin1"),
    Buffer.alloc(size - 12, 0x01),
  ]);
}

function makePdf() {
  return Buffer.from(
    "%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF",
    "latin1",
  );
}

const jpeg = (): Photo => ({
  buffer: makeJpeg(),
  filename: "foto.jpg",
  contentType: "image/jpeg",
});

function todayInUtc() {
  return new Date().toISOString().slice(0, 10);
}

function tomorrowInUtc() {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

async function listUploads() {
  try {
    return await fsPromises.readdir(UPLOADS_DIRECTORY);
  } catch {
    return [];
  }
}

async function fileExists(filePath: string) {
  try {
    await fsPromises.access(filePath);
    return true;
  } catch {
    return false;
  }
}

describe("PublicationsController", () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let token: string;
  let userId: string;

  const getPublications = () =>
    request(app.getHttpServer())
      .get("/publications")
      .set("Authorization", `Bearer ${token}`);

  const getPublicationById = (id: string) =>
    request(app.getHttpServer())
      .get(`/publications/${id}`)
      .set("Authorization", `Bearer ${token}`);

  const createPublication = async (data: {
    title: string;
    description: string;
    category: string;
    location: string;
    type?: "LOST" | "FOUND";
    status?: "ACTIVE" | "RESOLVED";
    createdAt?: Date;
    authorId?: string | null;
  }) => {
    return prisma.publication.create({
      data: {
        type: data.type ?? "LOST",
        status: data.status ?? "ACTIVE",
        title: data.title,
        description: data.description,
        category: data.category,
        location: data.location,
        occurredAt: new Date("2026-10-01T12:00:00.000Z"),
        photoPath: "/uploads/teste.jpg",
        receptionName: "Recepção",
        receptionInstructions: "Procurar a equipe",
        authorId: data.authorId ?? null,
        ...(data.createdAt ? { createdAt: data.createdAt } : {}),
      },
    });
  };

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

    await request(app.getHttpServer())
      .post("/users")
      .send({
        name: "Usuário de teste",
        email: "teste@achou.test",
        password: "senha-forte-123",
      })
      .expect(201);

    const user = await prisma.user.findUniqueOrThrow({
      where: { email: "teste@achou.test" },
      select: { id: true },
    });

    userId = user.id;

    const loginResponse = await request(app.getHttpServer())
      .post("/auth/login")
      .send({
        email: "teste@achou.test",
        password: "senha-forte-123",
      })
      .expect(200);

    token = (loginResponse.body as { token: string }).token;
  });

  afterAll(async () => {
    await app.close();
  });

  describe("GET /publications", () => {
    it("rejeita requisições sem autenticação", async () => {
      const response = await request(app.getHttpServer()).get("/publications");

      expect(response.status).toBe(401);
    });

    it("retorna somente publicações ativas e apenas campos públicos", async () => {
      await createPublication({
        title: "Chave encontrada no bloco A",
        description: "Chave com chaveiro azul",
        category: "Chaves",
        location: "Bloco A",
      });

      await createPublication({
        title: "Mochila resolvida",
        description: "Mochila preta",
        category: "Bolsas",
        location: "Biblioteca",
        type: "FOUND",
        status: "RESOLVED",
      });

      const response = await getPublications();

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(1);
      expect((response.body as PublicationResponse[])[0]).toMatchObject({
        type: "LOST",
        status: "ACTIVE",
        title: "Chave encontrada no bloco A",
        description: "Chave com chaveiro azul",
        category: "Chaves",
        location: "Bloco A",
      });
      expect((response.body as PublicationResponse[])[0]).not.toHaveProperty(
        "author",
      );
      expect((response.body as PublicationResponse[])[0]).not.toHaveProperty(
        "authorId",
      );
      expect((response.body as PublicationResponse[])[0]).not.toHaveProperty(
        "email",
      );
      expect((response.body as PublicationResponse[])[0]).not.toHaveProperty(
        "passwordHash",
      );
    });

    it.each([
      ["título", "Chave"],
      ["descrição", "azul"],
      ["categoria", "Chaves"],
      ["localização", "Bloco A"],
    ])("busca por %s", async (_campo, search) => {
      await createPublication({
        title: "Chave encontrada",
        description: "Chaveiro azul",
        category: "Chaves",
        location: "Bloco A",
      });

      const response = await getPublications().query({ search });

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(1);
      expect((response.body as PublicationResponse[])[0].title).toBe(
        "Chave encontrada",
      );
    });

    it.each([
      ["LOST", "Chave perdida"],
      ["FOUND", "Carteira encontrada"],
    ] as const)("filtra publicações do tipo %s", async (type, title) => {
      await createPublication({
        title: "Chave perdida",
        description: "Chave azul",
        category: "Chaves",
        location: "Bloco A",
        type: "LOST",
      });

      await createPublication({
        title: "Carteira encontrada",
        description: "Carteira preta",
        category: "Carteiras",
        location: "Biblioteca",
        type: "FOUND",
      });

      const response = await getPublications().query({ type });

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(1);
      expect((response.body as PublicationResponse[])[0].title).toBe(title);
      expect((response.body as PublicationResponse[])[0].type).toBe(type);
    });

    it("ordena da publicação mais recente para a mais antiga", async () => {
      await createPublication({
        title: "Mais antiga",
        description: "Descrição antiga",
        category: "Objetos",
        location: "Bloco A",
        createdAt: new Date("2026-01-01T12:00:00.000Z"),
      });

      await createPublication({
        title: "Mais recente",
        description: "Descrição recente",
        category: "Objetos",
        location: "Bloco A",
        createdAt: new Date("2026-02-01T12:00:00.000Z"),
      });

      const response = await getPublications();

      expect(response.status).toBe(200);
      expect(
        (response.body as PublicationResponse[]).map(
          (item: { title: string }) => item.title,
        ),
      ).toEqual(["Mais recente", "Mais antiga"]);
    });

    it("usa limite padrão de 20 publicações", async () => {
      for (let i = 1; i <= 21; i++) {
        await createPublication({
          title: `Publicação ${i}`,
          description: "Teste",
          category: "Objetos",
          location: "Bloco A",
          createdAt: new Date(Date.UTC(2026, 0, i)),
        });
      }

      const response = await getPublications();

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(20);
    });

    it("limita a no máximo 50 publicações por página", async () => {
      for (let i = 1; i <= 51; i++) {
        await createPublication({
          title: `Publicação ${i}`,
          description: "Teste",
          category: "Objetos",
          location: "Bloco A",
          createdAt: new Date(Date.UTC(2026, 0, i)),
        });
      }

      const response = await getPublications().query({ limit: 100 });

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(50);
    });

    it("retorna a segunda página", async () => {
      for (let i = 1; i <= 3; i++) {
        await createPublication({
          title: `Publicação ${i}`,
          description: "Teste",
          category: "Objetos",
          location: "Bloco A",
          createdAt: new Date(Date.UTC(2026, 0, i)),
        });
      }

      const response = await getPublications().query({ page: 2, limit: 2 });

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(1);
      expect((response.body as PublicationResponse[])[0].title).toBe(
        "Publicação 1",
      );
    });

    const invalidPageBody = {
      name: "ValidationError",
      message: "A página deve ser um número inteiro maior ou igual a 1.",
      action: "Revise a página solicitada e tente novamente.",
      status_code: 400,
    };
    const invalidLimitBody = {
      name: "ValidationError",
      message: "O limite deve ser um número inteiro maior ou igual a 1.",
      action: "Revise a quantidade de itens por página e tente novamente.",
      status_code: 400,
    };
    const invalidTypeBody = {
      name: "ValidationError",
      message: "O tipo deve ser LOST ou FOUND.",
      action: "Revise o filtro de tipo e tente novamente.",
      status_code: 400,
    };

    it.each([
      ["page", "0", invalidPageBody],
      ["page", "abc", invalidPageBody],
      ["limit", "0", invalidLimitBody],
      ["limit", "abc", invalidLimitBody],
      ["type", "INVALID", invalidTypeBody],
    ])(
      "rejeita parâmetro inválido %s=%s",
      async (parameter, value, expectedBody) => {
        const response = await getPublications().query({ [parameter]: value });

        expect(response.status).toBe(400);
        expect(response.body).toEqual(expectedBody);
      },
    );
  });

  describe("GET /publications/:id", () => {
    const expectedPublicBody = (
      publication: Awaited<ReturnType<typeof createPublication>>,
      isOwner: boolean,
    ) => ({
      id: publication.id,
      type: publication.type,
      status: publication.status,
      isOwner,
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
    });
    const expectNoPrivateAuthorData = (body: Record<string, unknown>) => {
      for (const field of [
        "author",
        "authorId",
        "authorEmail",
        "email",
        "password",
        "passwordHash",
        "hash",
        "pepper",
        "user",
        "userId",
      ]) {
        expect(body).not.toHaveProperty(field);
      }
    };

    it("rejeita consulta por ID sem autenticacao", async () => {
      const response = await request(app.getHttpServer()).get(
        "/publications/00000000-0000-4000-8000-000000000000",
      );

      expect(response.status).toBe(401);
    });

    it("retorna o corpo publico completo de uma publicacao ativa do proprio autor", async () => {
      const publication = await createPublication({
        title: "Celular encontrado",
        description: "Celular preto",
        category: "Eletrônicos",
        location: "Biblioteca",
        type: "FOUND",
        authorId: userId,
      });

      const response = await getPublicationById(publication.id);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(expectedPublicBody(publication, true));
      expectNoPrivateAuthorData(response.body);
    });

    it("retorna o corpo publico completo de uma publicacao ativa sem autor associado", async () => {
      const publication = await createPublication({
        title: "Chave perdida",
        description: "Chave com chaveiro vermelho",
        category: "Chaves",
        location: "Bloco B",
        authorId: null,
      });

      const response = await getPublicationById(publication.id);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(expectedPublicBody(publication, false));
      expectNoPrivateAuthorData(response.body);
    });

    it("retorna o corpo publico completo de uma publicacao ativa de terceiro", async () => {
      const otherUser = await prisma.user.create({
        data: {
          name: "Outro usuário",
          email: "outro-ativo@achou.test",
          passwordHash: "hash-de-teste",
        },
      });

      const publication = await createPublication({
        title: "Mochila de outra pessoa",
        description: "Mochila azul",
        category: "Bolsas",
        location: "Biblioteca",
        authorId: otherUser.id,
      });

      const response = await getPublicationById(publication.id);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(expectedPublicBody(publication, false));
    });

    it("retorna o NotFoundError completo quando a publicacao nao existe", async () => {
      const response = await getPublicationById(
        "00000000-0000-4000-8000-000000000000",
      );

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        name: "NotFoundError",
        message: "Publicação não encontrada ou indisponível.",
        action: "Verifique o identificador e tente novamente.",
        status_code: 404,
      });
    });

    it("retorna o NotFoundError completo quando o identificador e malformado", async () => {
      const response = await getPublicationById("abc");

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        name: "NotFoundError",
        message: "Publicação não encontrada ou indisponível.",
        action: "Verifique o identificador e tente novamente.",
        status_code: 404,
      });
    });

    it("nao revela publicacao resolvida de terceiro e retorna NotFoundError exato", async () => {
      await request(app.getHttpServer())
        .post("/users")
        .send({
          name: "Outro usuário",
          email: "outro@achou.test",
          password: "senha-forte-456",
        })
        .expect(201);

      const otherUser = await prisma.user.findUniqueOrThrow({
        where: { email: "outro@achou.test" },
        select: { id: true },
      });

      const publication = await createPublication({
        title: "Documento resolvido",
        description: "Documento azul",
        category: "Documentos",
        location: "Secretaria",
        status: "RESOLVED",
        authorId: otherUser.id,
      });

      const response = await getPublicationById(publication.id);

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        name: "NotFoundError",
        message: "Publicação não encontrada ou indisponível.",
        action: "Verifique o identificador e tente novamente.",
        status_code: 404,
      });
      expect(JSON.stringify(response.body)).not.toContain(publication.title);
      expect(JSON.stringify(response.body)).not.toContain(publication.id);
    });

    it("retorna o corpo publico completo da publicacao resolvida do proprio autor", async () => {
      const publication = await createPublication({
        title: "Minha publicação resolvida",
        description: "Objeto já devolvido",
        category: "Objetos",
        location: "Recepção",
        status: "RESOLVED",
        authorId: userId,
      });

      const response = await getPublicationById(publication.id);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(expectedPublicBody(publication, true));
      expectNoPrivateAuthorData(response.body);
    });
  });
});

describe("Testa criacao de publicacoes", () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let author: TestUser;
  let uploadsBefore: string[];
  let publicationsBefore: number;
  const createdUserIds: string[] = [];
  const trackedPublicationIds: string[] = [];

  async function createUser(): Promise<TestUser> {
    const email = `autor-${randomUUID()}@achou.test`;

    const created = await request(app.getHttpServer())
      .post("/users")
      .send({ name: "autor-teste", email, password: PASSWORD });

    const login = await request(app.getHttpServer())
      .post("/auth/login")
      .send({ email, password: PASSWORD });

    const { id } = created.body as { id: string };
    const { token } = login.body as { token: string };

    createdUserIds.push(id);
    return { id, token };
  }

  function send(options: SendOptions = {}) {
    const {
      token = author.token,
      fields = {},
      photo = jpeg(),
      photoField = "photo",
    } = options;

    let req = request(app.getHttpServer()).post("/publications");

    if (token) {
      req = req.set("Authorization", `Bearer ${token}`);
    }

    for (const [name, value] of Object.entries({ ...validFields, ...fields })) {
      if (value !== undefined) {
        req = req.field(name, value);
      }
    }

    if (photo) {
      req = req.attach(photoField, photo.buffer, {
        filename: photo.filename,
        contentType: photo.contentType,
      });
    }

    return req;
  }

  async function newUploads() {
    const current = await listUploads();
    return current.filter((file) => !uploadsBefore.includes(file));
  }

  async function expectNothingPersisted() {
    expect(await prisma.publication.count()).toBe(publicationsBefore);
    expect(await newUploads()).toEqual([]);
  }

  beforeAll(async () => {
    await orchestrator.waitForAllServices();
    orchestrator.runPendingMigrations();

    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication<INestApplication<App>>();
    await app.init();
    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    author = await createUser();
    uploadsBefore = await listUploads();
    publicationsBefore = await prisma.publication.count();
  });

  afterEach(async () => {
    jest.useRealTimers();
    jest.restoreAllMocks();

    for (const file of await newUploads()) {
      await fsPromises.rm(path.join(UPLOADS_DIRECTORY, file), { force: true });
    }

    await prisma.publication.deleteMany({
      where: {
        OR: [
          { authorId: { in: createdUserIds } },
          { id: { in: trackedPublicationIds } },
        ],
      },
    });
    await prisma.user.deleteMany({ where: { id: { in: createdUserIds } } });

    createdUserIds.length = 0;
    trackedPublicationIds.length = 0;
  });

  describe("Autenticacao", () => {
    it("Sem token retorna 401 e nao persiste nada", async () => {
      const response = await send({ token: null });

      expect(response.status).toBe(401);
      expect(response.body).toEqual({
        name: "AuthenticationError",
        message: "Autenticação necessária.",
        action: "Faça login para acessar esse recurso.",
        status_code: 401,
      });
      await expectNothingPersisted();
    });

    it("Token malformado retorna 401", async () => {
      const response = await send({ token: "isto-nao-e-um-jwt" });

      expect(response.status).toBe(401);
      expect(response.body).toEqual(invalidTokenError);
      await expectNothingPersisted();
    });

    it("Token assinado com outro segredo retorna 401", async () => {
      const forged = await new JwtService({
        secret: "outro-segredo",
      }).signAsync({ sub: author.id });

      const response = await send({ token: forged });

      expect(response.status).toBe(401);
      expect(response.body).toEqual(invalidTokenError);
      await expectNothingPersisted();
    });

    it("Token expirado retorna 401", async () => {
      const expired = await app
        .get(JwtService)
        .signAsync({ sub: author.id }, { expiresIn: "-10s" });

      const response = await send({ token: expired });

      expect(response.status).toBe(401);
      expect(response.body).toEqual(invalidTokenError);
      await expectNothingPersisted();
    });

    it("Cabecalho Authorization sem o prefixo Bearer retorna 401", async () => {
      const response = await request(app.getHttpServer())
        .post("/publications")
        .set("Authorization", author.token)
        .field("type", "LOST")
        .attach("photo", makeJpeg(), "foto.jpg");

      expect(response.status).toBe(401);
      expect(response.body).toEqual(invalidTokenError);
      await expectNothingPersisted();
    });

    it("Sem token e com authorId no corpo continua bloqueado como autenticacao", async () => {
      const response = await send({
        token: null,
        fields: { authorId: author.id },
      });

      expect(response.status).toBe(401);
      expect((response.body as { name: string }).name).toBe(
        "AuthenticationError",
      );
      await expectNothingPersisted();
    });

    it("Conta autora removida retorna 401 e nao grava foto", async () => {
      await prisma.user.delete({ where: { id: author.id } });

      const response = await send();

      expect(response.status).toBe(401);
      expect(response.body).toEqual(invalidTokenError);
      await expectNothingPersisted();
    });

    it.each(["authorId", "userId"])(
      "Campo %s enviado pelo cliente e rejeitado",
      async (field) => {
        const other = await createUser();

        const response = await send({ fields: { [field]: other.id } });

        expect(response.status).toBe(400);
        expect(response.body).toEqual(validationError);
        await expectNothingPersisted();
      },
    );
  });

  describe("Criacao valida e autoria", () => {
    it("Persiste no banco exatamente o que a API devolveu, com a autoria do token", async () => {
      const config = app.get(ConfigService);
      const photo = jpeg();

      const response = await send({ photo });
      const body = response.body as PublicationResponse;

      expect(response.status).toBe(201);
      expect(body).toEqual({
        id: expect.stringMatching(/^[0-9a-f-]{36}$/) as unknown,
        type: "LOST",
        status: "ACTIVE",
        title: "carteira preta",
        description: "carteira de couro preta com documentos",
        category: "documentos",
        location: "biblioteca",
        occurredAt: `${todayInUtc()}T00:00:00.000Z`,
        photoPath: expect.stringMatching(
          /^uploads\/[0-9a-f-]{36}\.jpg$/,
        ) as unknown,
        receptionName: config.getOrThrow<string>("RECEPTION_NAME"),
        receptionInstructions: config.getOrThrow<string>(
          "RECEPTION_INSTRUCTIONS",
        ),
        createdAt: expect.any(String) as unknown,
        updatedAt: expect.any(String) as unknown,
      });
      expect(new Date(body.createdAt).toISOString()).toBe(body.createdAt);
      expect(new Date(body.updatedAt).toISOString()).toBe(body.updatedAt);

      const stored = await prisma.publication.findUniqueOrThrow({
        where: { id: body.id },
      });

      expect(stored).toEqual({
        id: body.id,
        type: "LOST",
        status: "ACTIVE",
        title: "carteira preta",
        description: "carteira de couro preta com documentos",
        category: "documentos",
        location: "biblioteca",
        occurredAt: new Date(`${todayInUtc()}T00:00:00.000Z`),
        photoPath: body.photoPath,
        receptionName: config.getOrThrow<string>("RECEPTION_NAME"),
        receptionInstructions: config.getOrThrow<string>(
          "RECEPTION_INSTRUCTIONS",
        ),
        createdAt: new Date(body.createdAt),
        updatedAt: new Date(body.updatedAt),
        authorId: author.id,
      });

      const savedFile = path.join(
        UPLOADS_DIRECTORY,
        path.basename(body.photoPath),
      );
      const savedBytes = await fsPromises.readFile(savedFile);
      expect(savedBytes.equals(photo.buffer)).toBe(true);
    });

    it("Cada publicacao recebe a autoria do dono do token usado", async () => {
      const other = await createUser();

      const fromAuthor = await send({ token: author.token });
      const fromOther = await send({ token: other.token });

      const storedAuthor = await prisma.publication.findUniqueOrThrow({
        where: { id: (fromAuthor.body as PublicationResponse).id },
      });
      const storedOther = await prisma.publication.findUniqueOrThrow({
        where: { id: (fromOther.body as PublicationResponse).id },
      });

      expect(storedAuthor.authorId).toBe(author.id);
      expect(storedOther.authorId).toBe(other.id);
    });

    it("Nao expoe autor, senha, hash ou token na resposta", async () => {
      const response = await send();
      const body = response.body as Record<string, unknown>;

      expect(Object.keys(body).sort()).toEqual(
        [
          "id",
          "type",
          "status",
          "title",
          "description",
          "category",
          "location",
          "occurredAt",
          "photoPath",
          "receptionName",
          "receptionInstructions",
          "createdAt",
          "updatedAt",
        ].sort(),
      );
      expect(JSON.stringify(body)).not.toContain(author.id);
      expect(JSON.stringify(body)).not.toContain(PASSWORD);
    });

    it("Aceita FOUND e grava o tipo", async () => {
      const response = await send({ fields: { type: "FOUND" } });
      const body = response.body as PublicationResponse;

      expect(response.status).toBe(201);

      const stored = await prisma.publication.findUniqueOrThrow({
        where: { id: body.id },
      });
      expect(stored.type).toBe("FOUND");
    });

    it("Aceita textos exatamente no limite de tamanho", async () => {
      const response = await send({
        fields: {
          title: "a".repeat(100),
          description: "b".repeat(1000),
          category: "c".repeat(50),
          location: "d".repeat(100),
        },
      });

      expect(response.status).toBe(201);
    });

    describe("Acoes da publicacao propria", () => {
      it("Retorna NotFoundError ao tentar excluir uma publicacao inexistente", async () => {
        const response = await request(app.getHttpServer())
          .delete("/publications/00000000-0000-4000-8000-000000000000")
          .set("Authorization", `Bearer ${author.token}`);

        expect(response.status).toBe(404);
        expect(response.body).toEqual({
          name: "NotFoundError",
          message: "Publicação não encontrada ou indisponível.",
          action: "Verifique o identificador e tente novamente.",
          status_code: 404,
        });
      });

      it("Retorna NotFoundError ao tentar excluir com identificador malformado", async () => {
        const response = await request(app.getHttpServer())
          .delete("/publications/abc")
          .set("Authorization", `Bearer ${author.token}`);

        expect(response.status).toBe(404);
        expect(response.body).toEqual({
          name: "NotFoundError",
          message: "Publicação não encontrada ou indisponível.",
          action: "Verifique o identificador e tente novamente.",
          status_code: 404,
        });
      });

      it("O autor consegue resolver sua publicacao ativa", async () => {
        const created = await send();
        const publication = created.body as PublicationResponse;
        trackedPublicationIds.push(publication.id);

        const response = await request(app.getHttpServer())
          .patch(`/publications/${publication.id}/resolve`)
          .set("Authorization", `Bearer ${author.token}`);

        expect(response.status).toBe(200);

        const stored = await prisma.publication.findUniqueOrThrow({
          where: { id: publication.id },
        });

        expect(stored.status).toBe("RESOLVED");
      });

      it("Outro usuario nao consegue resolver a publicacao", async () => {
        const created = await send();
        const publication = created.body as PublicationResponse;
        trackedPublicationIds.push(publication.id);
        const other = await createUser();

        const response = await request(app.getHttpServer())
          .patch(`/publications/${publication.id}/resolve`)
          .set("Authorization", `Bearer ${other.token}`);

        expect(response.status).toBe(403);
        expect(response.body).toEqual({
          name: "AuthorizationError",
          message:
            "Você não tem permissão para realizar esta ação nesta publicação.",
          action: "Acesse apenas as suas próprias publicações.",
          status_code: 403,
        });

        const stored = await prisma.publication.findUniqueOrThrow({
          where: { id: publication.id },
        });

        expect(stored.status).toBe("ACTIVE");
      });

      it("O autor consegue excluir sua publicacao e sua foto", async () => {
        const created = await send();
        const publication = created.body as PublicationResponse;
        trackedPublicationIds.push(publication.id);

        const photoFile = path.join(
          UPLOADS_DIRECTORY,
          path.basename(publication.photoPath),
        );

        expect(await fileExists(photoFile)).toBe(true);

        const response = await request(app.getHttpServer())
          .delete(`/publications/${publication.id}`)
          .set("Authorization", `Bearer ${author.token}`);

        expect(response.status).toBe(200);
        expect(response.body).toEqual({
          message: "Publicação excluída com sucesso.",
        });

        expect(
          await prisma.publication.findUnique({
            where: { id: publication.id },
          }),
        ).toBeNull();

        expect(await fileExists(photoFile)).toBe(false);
      });

      it("Mantem a exclusao da publicacao mesmo quando ocorre falha ao remover a foto", async () => {
        const created = await send();
        const publication = created.body as PublicationResponse;
        trackedPublicationIds.push(publication.id);

        const photoFile = path.join(
          UPLOADS_DIRECTORY,
          path.basename(publication.photoPath),
        );

        expect(await fileExists(photoFile)).toBe(true);

        jest
          .spyOn(fsPromises, "rm")
          .mockRejectedValueOnce(new Error("falha interna ao remover foto"));

        const response = await request(app.getHttpServer())
          .delete(`/publications/${publication.id}`)
          .set("Authorization", `Bearer ${author.token}`);

        expect(response.status).toBe(200);
        expect(response.body).toEqual({
          message: "Publicação excluída com sucesso.",
        });

        expect(
          await prisma.publication.findUnique({
            where: { id: publication.id },
          }),
        ).toBeNull();

        expect(response.text).not.toContain("falha interna ao remover foto");
      });

      it("Outro usuario nao consegue excluir a publicacao", async () => {
        const created = await send();
        const publication = created.body as PublicationResponse;
        trackedPublicationIds.push(publication.id);
        const other = await createUser();

        const response = await request(app.getHttpServer())
          .delete(`/publications/${publication.id}`)
          .set("Authorization", `Bearer ${other.token}`);

        expect(response.status).toBe(403);
        expect(response.body).toEqual({
          name: "AuthorizationError",
          message:
            "Você não tem permissão para realizar esta ação nesta publicação.",
          action: "Acesse apenas as suas próprias publicações.",
          status_code: 403,
        });

        expect(
          await prisma.publication.findUnique({
            where: { id: publication.id },
          }),
        ).not.toBeNull();
      });
    });
  });
  describe("PATCH /publications/:id", () => {
    it("Atualiza os dados da publicação do autor", async () => {
      const created = await send();
      const publication = created.body as PublicationResponse;
      trackedPublicationIds.push(publication.id);

      const response = await request(app.getHttpServer())
        .patch(`/publications/${publication.id}`)
        .set("Authorization", `Bearer ${author.token}`)
        .send({ title: "CHAVE AZUL", location: "Bloco C" });

      expect(response.status).toBe(200);

      const responseBody = response.body as PublicationResponse;

      expect(responseBody).toEqual({
        ...publication,
        title: "chave azul",
        location: "bloco c",
        updatedAt: responseBody.updatedAt,
      });

      expect(responseBody.updatedAt > publication.updatedAt).toBe(true);
    });

    it("Troca a foto e remove a foto antiga", async () => {
      const created = await send();
      const publication = created.body as PublicationResponse;
      trackedPublicationIds.push(publication.id);

      const response = await request(app.getHttpServer())
        .patch(`/publications/${publication.id}`)
        .set("Authorization", `Bearer ${author.token}`)
        .attach("photo", makePng(), {
          filename: "nova.png",
          contentType: "image/png",
        });

      expect(response.status).toBe(200);

      const responseBody = response.body as PublicationResponse;
      const oldPhoto = path.join(
        UPLOADS_DIRECTORY,
        path.basename(publication.photoPath),
      );
      const newPhoto = path.join(
        UPLOADS_DIRECTORY,
        path.basename(responseBody.photoPath),
      );

      expect(responseBody.photoPath).not.toBe(publication.photoPath);
      expect(await fileExists(newPhoto)).toBe(true);
      expect(await fileExists(oldPhoto)).toBe(false);
    });

    it("Retorna 400 para foto inválida", async () => {
      const created = await send();
      const publication = created.body as PublicationResponse;
      trackedPublicationIds.push(publication.id);

      const response = await request(app.getHttpServer())
        .patch(`/publications/${publication.id}`)
        .set("Authorization", `Bearer ${author.token}`)
        .attach("photo", makePdf(), {
          filename: "arquivo.pdf",
          contentType: "application/pdf",
        });

      expect(response.status).toBe(400);
      expect(response.body).toEqual(invalidPhotoError);
    });

    it("Retorna 400 para dados inválidos", async () => {
      const created = await send();
      const publication = created.body as PublicationResponse;
      trackedPublicationIds.push(publication.id);

      const response = await request(app.getHttpServer())
        .patch(`/publications/${publication.id}`)
        .set("Authorization", `Bearer ${author.token}`)
        .send({ title: "" });

      expect(response.status).toBe(400);
      expect(response.body).toEqual(validationError);
    });

    it("Retorna 400 quando o autor é enviado no corpo", async () => {
      const created = await send();
      const publication = created.body as PublicationResponse;
      trackedPublicationIds.push(publication.id);
      const other = await createUser();

      const response = await request(app.getHttpServer())
        .patch(`/publications/${publication.id}`)
        .set("Authorization", `Bearer ${author.token}`)
        .send({ authorId: other.id });

      expect(response.status).toBe(400);
      expect(response.body).toEqual(validationError);
    });

    it("Retorna 403 quando outro usuário tenta editar", async () => {
      const created = await send();
      const publication = created.body as PublicationResponse;
      trackedPublicationIds.push(publication.id);
      const other = await createUser();

      const response = await request(app.getHttpServer())
        .patch(`/publications/${publication.id}`)
        .set("Authorization", `Bearer ${other.token}`)
        .send({ title: "alterado por outro" });

      expect(response.status).toBe(403);
      expect(response.body).toEqual({
        name: "AuthorizationError",
        message:
          "Você não tem permissão para realizar esta ação nesta publicação.",
        action: "Acesse apenas as suas próprias publicações.",
        status_code: 403,
      });
    });

    it("Retorna 403 para publicação sem autor", async () => {
      const created = await send();
      const publication = created.body as PublicationResponse;
      trackedPublicationIds.push(publication.id);

      await prisma.publication.update({
        where: { id: publication.id },
        data: { authorId: null },
      });

      const response = await request(app.getHttpServer())
        .patch(`/publications/${publication.id}`)
        .set("Authorization", `Bearer ${author.token}`)
        .send({ title: "sem autor" });

      expect(response.status).toBe(403);
      expect(response.body).toEqual({
        name: "AuthorizationError",
        message:
          "Você não tem permissão para realizar esta ação nesta publicação.",
        action: "Acesse apenas as suas próprias publicações.",
        status_code: 403,
      });
    });

    it("Retorna 409 para publicação resolvida", async () => {
      const created = await send();
      const publication = created.body as PublicationResponse;
      trackedPublicationIds.push(publication.id);

      await prisma.publication.update({
        where: { id: publication.id },
        data: { status: "RESOLVED" },
      });

      const response = await request(app.getHttpServer())
        .patch(`/publications/${publication.id}`)
        .set("Authorization", `Bearer ${author.token}`)
        .send({ title: "resolvida" });

      expect(response.status).toBe(409);
      expect(response.body).toEqual({
        name: "PublicationNotEditableError",
        message:
          "Esta publicação já foi resolvida e não pode mais ser editada.",
        action: "Edite apenas publicações que ainda estão ativas.",
        status_code: 409,
      });
    });

    it("Retorna 404 para publicação inexistente", async () => {
      const response = await request(app.getHttpServer())
        .patch("/publications/00000000-0000-4000-8000-000000000000")
        .set("Authorization", `Bearer ${author.token}`)
        .send({ title: "inexistente" });

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        name: "NotFoundError",
        message: "Publicação não encontrada ou indisponível.",
        action: "Verifique o identificador e tente novamente.",
        status_code: 404,
      });
    });

    it("Retorna 401 sem token", async () => {
      const created = await send();
      const publication = created.body as PublicationResponse;
      trackedPublicationIds.push(publication.id);

      const response = await request(app.getHttpServer())
        .patch(`/publications/${publication.id}`)
        .send({ title: "sem login" });

      expect(response.status).toBe(401);
      expect(response.body).toEqual({
        name: "AuthenticationError",
        message: "Autenticação necessária.",
        action: "Faça login para acessar esse recurso.",
        status_code: 401,
      });
    });
  });

  describe("Normalizacao dos textos (conferida no banco)", () => {
    it("Remove espacos das extremidades e converte para minusculas", async () => {
      const response = await send({
        fields: {
          title: "  MOCHILA PRETA  ",
          description: "  CADERNO ENCONTRADO NA BIBLIOTECA  ",
          category: "  MATERIAL ESCOLAR  ",
          location: "  BIBLIOTECA CENTRAL  ",
        },
      });
      const body = response.body as PublicationResponse;

      expect(response.status).toBe(201);

      const stored = await prisma.publication.findUniqueOrThrow({
        where: { id: body.id },
      });

      expect(stored.title).toBe("mochila preta");
      expect(stored.description).toBe("caderno encontrado na biblioteca");
      expect(stored.category).toBe("material escolar");
      expect(stored.location).toBe("biblioteca central");
    });

    it.each([
      ["CHAVE", "chave"],
      ["Chave", "chave"],
      ["chave", "chave"],
      ["ELETRÔNICOS", "eletrônicos"],
      ["Água", "água"],
      ["MATERIAL   ESCOLAR", "material   escolar"],
    ])("Categoria %s e gravada como %s", async (sent, expected) => {
      const response = await send({ fields: { category: sent } });
      const body = response.body as PublicationResponse;

      expect(response.status).toBe(201);

      const stored = await prisma.publication.findUniqueOrThrow({
        where: { id: body.id },
      });
      expect(stored.category).toBe(expected);
    });

    it("Quebras de linha e tabulacoes nas extremidades tambem sao removidas", async () => {
      const response = await send({
        fields: { description: "\n\tCarteira DE Couro\n" },
      });
      const body = response.body as PublicationResponse;

      const stored = await prisma.publication.findUniqueOrThrow({
        where: { id: body.id },
      });
      expect(stored.description).toBe("carteira de couro");
    });
  });

  describe("Exclusao da conta autora (snapshot)", () => {
    it("A publicacao continua no banco com authorId nulo e dados preservados", async () => {
      const photo = jpeg();
      const response = await send({
        fields: {
          title: "MOCHILA PRETA",
          category: "Material Escolar",
          location: "Biblioteca Central",
        },
        photo,
      });
      const created = response.body as PublicationResponse;
      trackedPublicationIds.push(created.id);

      const before = await prisma.publication.findUniqueOrThrow({
        where: { id: created.id },
      });
      expect(before.authorId).toBe(author.id);

      await prisma.user.delete({ where: { id: author.id } });

      expect(await prisma.user.count({ where: { id: author.id } })).toBe(0);

      const after = await prisma.publication.findUniqueOrThrow({
        where: { id: created.id },
      });

      expect(after.authorId).toBeNull();
      expect(after).toEqual({ ...before, authorId: null });
      expect(after.title).toBe("mochila preta");
      expect(after.category).toBe("material escolar");
      expect(after.location).toBe("biblioteca central");
      expect(after.occurredAt).toEqual(before.occurredAt);
      expect(after.receptionName).toBe(created.receptionName);
      expect(after.receptionInstructions).toBe(created.receptionInstructions);

      const savedFile = path.join(
        UPLOADS_DIRECTORY,
        path.basename(after.photoPath),
      );
      expect(await fileExists(savedFile)).toBe(true);
      expect((await fsPromises.readFile(savedFile)).equals(photo.buffer)).toBe(
        true,
      );
    });

    it("A listagem continua devolvendo a publicacao identica depois da exclusao da conta", async () => {
      const response = await send();
      const created = response.body as PublicationResponse;
      trackedPublicationIds.push(created.id);

      const viewer = await createUser();

      await prisma.user.delete({ where: { id: author.id } });
      const list = await request(app.getHttpServer())
        .get("/publications")
        .set("Authorization", `Bearer ${viewer.token}`);
      const listed = (list.body as PublicationResponse[]).find(
        (publication) => publication.id === created.id,
      );

      expect(list.status).toBe(200);
      expect(listed).toEqual(created);
    });
  });

  describe("Validacao dos campos", () => {
    it.each([
      ["tipo ausente", { type: undefined }],
      ["tipo vazio", { type: "" }],
      ["tipo desconhecido", { type: "OTHER" }],
      ["tipo em minusculas", { type: "lost" }],
      ["titulo ausente", { title: undefined }],
      ["titulo vazio", { title: "" }],
      ["titulo so com espacos", { title: "   " }],
      ["titulo acima do limite", { title: "a".repeat(101) }],
      ["descricao ausente", { description: undefined }],
      ["descricao vazia", { description: "" }],
      ["descricao so com espacos", { description: " \n\t " }],
      ["descricao acima do limite", { description: "a".repeat(1001) }],
      ["categoria ausente", { category: undefined }],
      ["categoria vazia", { category: "" }],
      ["categoria so com espacos", { category: "   " }],
      ["categoria acima do limite", { category: "a".repeat(51) }],
      ["local ausente", { location: undefined }],
      ["local vazio", { location: "" }],
      ["local so com espacos", { location: "  " }],
      ["local acima do limite", { location: "a".repeat(101) }],
    ])("%s retorna 400", async (_label, fields) => {
      const response = await send({ fields });

      expect(response.status).toBe(400);
      expect(response.body).toEqual(validationError);
      await expectNothingPersisted();
    });

    it("Campo de texto repetido (tipo incorreto) retorna 400", async () => {
      const response = await send().field("title", "segundo titulo");

      expect(response.status).toBe(400);
      expect(response.body).toEqual(validationError);
      await expectNothingPersisted();
    });

    it.each(["status", "photoPath", "receptionName", "id"])(
      "Campo extra %s retorna 400",
      async (field) => {
        const response = await send({ fields: { [field]: "x" } });

        expect(response.status).toBe(400);
        expect(response.body).toEqual(validationError);
        await expectNothingPersisted();
      },
    );
  });

  describe("Data do acontecimento", () => {
    it("E definida pela API no momento da criacao e gravada no banco", async () => {
      const response = await send();
      const body = response.body as PublicationResponse;

      expect(response.status).toBe(201);
      expect(body.occurredAt).toBe(`${todayInUtc()}T00:00:00.000Z`);

      const stored = await prisma.publication.findUniqueOrThrow({
        where: { id: body.id },
      });
      expect(stored.occurredAt.toISOString()).toBe(body.occurredAt);
    });

    it.each([
      ["2026-03-15T00:00:00.000Z", "2026-03-15"],
      ["2026-03-15T23:59:59.999Z", "2026-03-15"],
      ["2026-03-16T02:30:00.000Z", "2026-03-16"],
    ])("Com o relogio em %s grava a data UTC %s", async (now, expectedDate) => {
      const everythingButDate = [
        "hrtime",
        "nextTick",
        "performance",
        "queueMicrotask",
        "requestAnimationFrame",
        "cancelAnimationFrame",
        "requestIdleCallback",
        "cancelIdleCallback",
        "setImmediate",
        "clearImmediate",
        "setInterval",
        "clearInterval",
        "setTimeout",
        "clearTimeout",
      ] as const;

      jest.useFakeTimers({
        now: new Date(now),
        doNotFake: [...everythingButDate],
      });

      const response = await send();
      const body = response.body as PublicationResponse;

      jest.useRealTimers();

      expect(response.status).toBe(201);

      const stored = await prisma.publication.findUniqueOrThrow({
        where: { id: body.id },
      });
      expect(stored.occurredAt.toISOString()).toBe(
        `${expectedDate}T00:00:00.000Z`,
      );
    });

    it.each([
      ["data passada valida", "2026-01-15"],
      ["data de hoje", todayInUtc()],
      ["data futura", tomorrowInUtc()],
      ["data impossivel no calendario", "2026-02-30"],
      ["data malformada", "15/01/2026"],
      ["texto qualquer", "ontem"],
      ["valor vazio", ""],
    ])(
      "Rejeita occurredAt enviado pelo cliente (%s)",
      async (_label, value) => {
        const response = await send({ fields: { occurredAt: value } });

        expect(response.status).toBe(400);
        expect(response.body).toEqual(validationError);
        await expectNothingPersisted();
      },
    );
  });

  describe("Foto: formato, tamanho e obrigatoriedade", () => {
    it.each([
      ["JPEG", makeJpeg(), "foto.jpg", "image/jpeg", /\.jpg$/],
      ["PNG", makePng(), "foto.png", "image/png", /\.png$/],
      ["WebP", makeWebp(), "foto.webp", "image/webp", /\.webp$/],
    ])(
      "Aceita %s valido e grava o arquivo",
      async (_label, buffer, filename, contentType, extension) => {
        const response = await send({
          photo: { buffer, filename, contentType },
        });
        const body = response.body as PublicationResponse;

        expect(response.status).toBe(201);
        expect(body.photoPath).toMatch(extension);

        const stored = await prisma.publication.findUniqueOrThrow({
          where: { id: body.id },
        });
        expect(stored.photoPath).toBe(body.photoPath);

        const savedFile = path.join(
          UPLOADS_DIRECTORY,
          path.basename(body.photoPath),
        );
        expect((await fsPromises.readFile(savedFile)).equals(buffer)).toBe(
          true,
        );
      },
    );

    it("Aceita exatamente 5 MiB", async () => {
      const response = await send({
        photo: {
          buffer: makeJpeg(MAX_PHOTO_SIZE_BYTES),
          filename: "grande.jpg",
          contentType: "image/jpeg",
        },
      });

      expect(response.status).toBe(201);
    });

    it.each([
      ["5 MiB + 1 byte", MAX_PHOTO_SIZE_BYTES + 1],
      ["12 MiB", 12 * 1024 * 1024],
    ])("Rejeita arquivo de %s com 413", async (_label, size) => {
      const response = await send({
        photo: {
          buffer: makeJpeg(size),
          filename: "enorme.jpg",
          contentType: "image/jpeg",
        },
      });

      expect(response.status).toBe(413);
      expect(response.body).toEqual({
        name: "UploadError",
        message: "A foto excede o tamanho máximo de 5 MB.",
        action: "Escolha uma foto menor e tente novamente.",
        status_code: 413,
      });
      await expectNothingPersisted();
    });

    it("Sem foto retorna 400", async () => {
      const response = await send({ photo: null });

      expect(response.status).toBe(400);
      expect(response.body).toEqual(photoRequiredError);
      await expectNothingPersisted();
    });

    it("Foto vazia retorna 400", async () => {
      const response = await send({
        photo: {
          buffer: Buffer.alloc(0),
          filename: "vazia.jpg",
          contentType: "image/jpeg",
        },
      });

      expect(response.status).toBe(400);
      expect(response.body).toEqual(invalidPhotoError);
      await expectNothingPersisted();
    });

    it.each([
      [
        "executavel com extensao .jpg",
        Buffer.from("MZ este arquivo nao e uma imagem"),
        "a.jpg",
        "image/jpeg",
      ],
      [
        "texto com extensao .png",
        Buffer.from("texto puro"),
        "a.png",
        "image/png",
      ],
      ["PDF real", makePdf(), "documento.pdf", "application/pdf"],
      ["PDF declarado como WebP", makePdf(), "a.webp", "image/webp"],
      [
        "GIF (formato nao permitido)",
        Buffer.from("GIF89a......"),
        "a.gif",
        "image/gif",
      ],
      [
        "PNG sem o bloco IHDR",
        Buffer.concat([makePng().subarray(0, 12), Buffer.alloc(20)]),
        "a.png",
        "image/png",
      ],
      [
        "RIFF que nao e WebP",
        Buffer.from("RIFF....WAVEfmt "),
        "a.webp",
        "image/webp",
      ],
    ])("Rejeita %s", async (_label, buffer, filename, contentType) => {
      const response = await send({ photo: { buffer, filename, contentType } });

      expect(response.status).toBe(400);
      expect(response.body).toEqual(invalidPhotoError);
      await expectNothingPersisted();
    });

    it("Decide pelo conteudo, nao pelo MIME declarado", async () => {
      const response = await send({
        photo: {
          buffer: makePng(),
          filename: "foto.jpg",
          contentType: "image/jpeg",
        },
      });

      expect(response.status).toBe(201);
      expect((response.body as PublicationResponse).photoPath).toMatch(
        /\.png$/,
      );
    });

    it("O nome do arquivo enviado nao influencia o caminho salvo", async () => {
      const response = await send({
        photo: {
          buffer: makeJpeg(),
          filename: "../../etc/passwd.jpg",
          contentType: "image/jpeg",
        },
      });
      const body = response.body as PublicationResponse;

      expect(response.status).toBe(201);
      expect(body.photoPath).toMatch(/^uploads\/[0-9a-f-]{36}\.jpg$/);
      expect(await newUploads()).toEqual([path.basename(body.photoPath)]);
    });

    it("Arquivo enviado em campo com outro nome conta como foto ausente", async () => {
      const response = await send({ photoField: "imagem" });

      expect(response.status).toBe(400);
      expect(response.body).toEqual(photoRequiredError);
      await expectNothingPersisted();
    });

    it("Corpo JSON (sem multipart) e sem foto retorna 400", async () => {
      const response = await request(app.getHttpServer())
        .post("/publications")
        .set("Authorization", `Bearer ${author.token}`)
        .send(validFields);

      expect(response.status).toBe(400);
      expect(response.body).toEqual(photoRequiredError);
      await expectNothingPersisted();
    });

    it("Multipart malformado retorna 400 no contrato de erros", async () => {
      const response = await request(app.getHttpServer())
        .post("/publications")
        .set("Authorization", `Bearer ${author.token}`)
        .set("Content-Type", "multipart/form-data; boundary=abc")
        .send("isto nao e um corpo multipart valido");

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty("name");
      expect(response.body).toHaveProperty("message");
      expect(response.body).toHaveProperty("action");
      await expectNothingPersisted();
    });
  });

  describe("Falhas e consistencia entre banco e arquivo", () => {
    it("Falha ao gravar o arquivo retorna 500 e nao cria registro", async () => {
      jest
        .spyOn(fsPromises, "writeFile")
        .mockRejectedValueOnce(new Error("disco cheio"));

      const response = await send();

      expect(response.status).toBe(500);
      expect(response.body).toEqual({
        name: "StorageError",
        message: "Não foi possível salvar a foto da publicação.",
        action: "Tente novamente mais tarde.",
        status_code: 500,
      });
      await expectNothingPersisted();
    });

    it("Falha ao criar a pasta de fotos retorna 500 e nao cria registro", async () => {
      jest
        .spyOn(fsPromises, "mkdir")
        .mockRejectedValueOnce(new Error("sem permissao"));

      const response = await send();

      expect(response.status).toBe(500);
      expect((response.body as { name: string }).name).toBe("StorageError");
      await expectNothingPersisted();
    });

    it("Falha ao gravar no banco remove a foto ja salva", async () => {
      jest
        .spyOn(prisma.publication, "create")
        .mockRejectedValueOnce(new Error("banco indisponivel"));

      const response = await send();

      expect(response.status).toBe(500);
      expect(response.body).toEqual(internalError);
      await expectNothingPersisted();
    });

    it("Excecao inesperada ao consultar a conta autora nao deixa foto nem registro", async () => {
      jest
        .spyOn(prisma.user, "findUnique")
        .mockRejectedValueOnce(new Error("falha inesperada"));

      const response = await send();

      expect(response.status).toBe(500);
      expect(response.body).toEqual(internalError);
      await expectNothingPersisted();
    });

    it("Depois de uma falha, a proxima requisicao valida funciona e a anterior nao a contamina", async () => {
      jest
        .spyOn(prisma.publication, "create")
        .mockRejectedValueOnce(new Error("banco indisponivel"));

      const failed = await send();
      expect(failed.status).toBe(500);

      const next = await send();
      const body = next.body as PublicationResponse;

      expect(next.status).toBe(201);
      expect(await prisma.publication.count()).toBe(publicationsBefore + 1);
      expect(await newUploads()).toEqual([path.basename(body.photoPath)]);
    });

    it("Duas publicacoes recebem fotos com nomes diferentes", async () => {
      const first = await send();
      const second = await send();

      expect((first.body as PublicationResponse).photoPath).not.toBe(
        (second.body as PublicationResponse).photoPath,
      );
      expect(await newUploads()).toHaveLength(2);
    });
  });
});
