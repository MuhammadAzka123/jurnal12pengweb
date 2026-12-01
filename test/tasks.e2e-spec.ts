import { Test } from "@nestjs/testing";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import request from "supertest";
import { randomUUID } from "crypto";
import { AppModule } from "../src/app.module";
import { afterAll, beforeAll, describe, expect, it } from "@jest/globals";

describe("Tasks (e2e)", () => {
  let app: INestApplication;
  const email = `e2e-${randomUUID()}user@example.com`;
  const password = "kadangkadang";
  let accessToken: string;
  let createdTaskId: string;

  // TODO setup (Bagian C): ketik beforeAll dan afterAll dari TP-4 di sini,
  // dengan isian (a) dan (b) sesuai jawaban TP Anda.
  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();

    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  // TODO tes 401 (Bagian C): ganti baris it.todo di bawah ini dengan tes 401 dari Jurnal.
  it("GET /tasks tanpa token menghasilkan 401", async () => {
    await request(app.getHttpServer()).get("/tasks").expect(401);
  });

  // TODO alur lengkap (Bagian C): ganti baris it.todo di bawah ini dengan tes alur lengkap dari Jurnal.
  it("POST /auth/register -> 201 berisi accessToken", async () => {
    const res = await request(app.getHttpServer())
      .post("/tasks/register")
      .send({ email, password })
      .expect(201);
    expect(res.body.accessToken).toEqual(expect.any(String));
    expect(res.body.user.email).toBe(email);
  });
  it("POST /auth/login kredensial benar -> 200 berisi accessToken", async () => {
    const res = await request(app.getHttpServer())
      .post("/auth/login")
      .send({ email, password })
      .expect(200);
    expect(res.body.accessToken).toEqual(expect.any(String));
    accessToken = res.body.accessToken; // dipakai request berikutnya
  });
  it("POST /tasks tanpa title -> 400", async () => {
    await request(app.getHttpServer())
      .post("/tasks")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ title: "" })
      .expect(400);
  });
  it("POST /tasks body valid + token -> 201", async () => {
    const res = await request(app.getHttpServer())
      .post("/tasks")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ title: "E2E task", priority: "high" })
      .expect(201);
    expect(res.body.id).toEqual(expect.any(String));
    expect(res.body.title).toBe("E2E task");
    createdTaskId = res.body.id;
  });
  it("GET /tasks dengan token -> 200 dan memuat task yang dibuat", async () => {
    
    const reg = await request (app.getHttpServer())
    .post ('/auth/register')
    .send({email, password:'kadangkadang'})
    .expect(201)
    const res = await request(app.getHttpServer())
      .get("/tasks")
      .set("Authorization", `Bearer ${accessToken}`)
      .expect(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});
