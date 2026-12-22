import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import request from "supertest";
import { createApp } from "../src/app.ts";
import { openDatabase } from "../src/db/database.ts";
import { configDoAmbiente } from "../src/previa.ts";

let app;
let db;

beforeEach(() => {
  db = openDatabase(":memory:");
  app = createApp(db, { previa: true });
});

describe("prévia pública: configuração", () => {
  it("PREVIA=1 usa banco em memória, mesmo com DB_PATH apontando para o estudos.db", () => {
    expect(configDoAmbiente({ PREVIA: "1", DB_PATH: "estudos.db" })).toEqual({ previa: true, dbPath: ":memory:" });
  });

  it("sem PREVIA, nada muda: DB_PATH ou o estudos.db", () => {
    expect(configDoAmbiente({})).toEqual({ previa: false, dbPath: "estudos.db" });
    expect(configDoAmbiente({ DB_PATH: "demo.db" })).toEqual({ previa: false, dbPath: "demo.db" });
    expect(configDoAmbiente({ PREVIA: "true" }).previa).toBe(false); // só "1" liga, para não ligar por engano
  });

  it("na Vercel (VERCEL=1), é sempre a prévia, mesmo sem PREVIA configurado no projeto", () => {
    expect(configDoAmbiente({ VERCEL: "1", NODE_ENV: "production" })).toEqual({ previa: true, dbPath: ":memory:" });
  });

  it("o vercel.json copia o marked para public/ e inclui na função os arquivos lidos do disco", () => {
    const config = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8"));
    expect(config.buildCommand).toBe("node src/scripts/copiar-vendor.ts");
    const incluidos = config.functions["src/server.ts"].includeFiles;
    for (const pasta of ["conteudo/**", "exercicios/**", "src/db/**"]) expect(incluidos).toContain(pasta);
  });

  it("em produção, sem PREVIA=1, a API se recusa a subir (falha fechada)", () => {
    expect(() => configDoAmbiente({ NODE_ENV: "production" })).toThrow(/PREVIA=1/);
    expect(configDoAmbiente({ NODE_ENV: "production", PREVIA: "1" }).previa).toBe(true);
  });

  it("o render.yaml sobe a prévia: PREVIA=1, produção, só dependências de produção e checagem no /status", () => {
    const yaml = readFileSync(new URL("../render.yaml", import.meta.url), "utf8");
    expect(yaml).toMatch(/- key: PREVIA\n\s+value: "1"/);
    expect(yaml).toMatch(/- key: NODE_ENV\n\s+value: production/);
    expect(yaml).toMatch(/buildCommand: npm ci --omit=dev/);
    expect(yaml).toMatch(/healthCheckPath: \/api\/v1\/status/);
  });

  it("o /status diz se é a prévia (o painel se adapta por ele)", async () => {
    expect((await request(app).get("/api/v1/status")).body.previa).toBe(true);
    expect((await request(createApp(db)).get("/api/v1/status")).body.previa).toBe(false);
  });
});

describe("prévia pública: o que continua aberto", () => {
  it("trilha, tópico com conteúdo e exercícios", async () => {
    const modulos = await request(app).get("/api/v1/modulos");
    expect(modulos.status).toBe(200);
    expect(modulos.body.length).toBeGreaterThan(0);

    const modulo = await request(app).get(`/api/v1/modulos/${modulos.body[0].id}`);
    expect(modulo.status).toBe(200);
    const topico = await request(app).get(`/api/v1/topicos/${modulo.body.topicos[0].id}`);
    expect(topico.status).toBe(200);
    expect(topico.body.conteudo).toBeTruthy();

    const exercicios = await request(app).get("/api/v1/exercicios");
    expect(exercicios.status).toBe(200);
    expect((await request(app).get(`/api/v1/exercicios/${exercicios.body[0].id}`)).body.enunciado).toBeTruthy();
  });

  it("o painel continua sendo servido", async () => {
    expect((await request(app).get("/")).status).toBe(200);
  });
});

describe("prévia pública: somente leitura", () => {
  it("PATCH num tópico responde 405, com Allow e no formato { erro, detalhes }, e não grava", async () => {
    const [{ id }] = (await request(app).get("/api/v1/modulos/1")).body.topicos;
    const res = await request(app).patch(`/api/v1/topicos/${id}`).send({ status: "Concluído" });
    expect(res.status).toBe(405);
    expect(res.headers.allow).toBe("GET, HEAD");
    expect(res.body.erro).toMatch(/somente leitura/);
    expect(res.body.detalhes).toHaveLength(1);
    expect((await request(app).get(`/api/v1/topicos/${id}`)).body.status).toBe("Não iniciado");
  });

  it("nenhum método de escrita passa, em nenhuma rota aberta", async () => {
    for (const metodo of ["post", "put", "patch", "delete"]) {
      for (const rota of ["/api/v1/modulos", "/api/v1/topicos/1", "/api/v1/exercicios/1"]) {
        expect((await request(app)[metodo](rota).send({})).status, `${metodo.toUpperCase()} ${rota}`).toBe(405);
      }
    }
  });

  it("rotas com dados pessoais não existem (404), nem para ler nem para gravar", async () => {
    for (const rota of ["/skills", "/skills/1", "/courses", "/sessions", "/proximo", "/progresso"]) {
      const res = await request(app).get(`/api/v1${rota}`);
      expect(res.status, `GET ${rota}`).toBe(404);
      expect(res.body.erro).toBeTruthy();
    }
    const sessao = await request(app).post("/api/v1/sessions").send({ data: "2026-12-19", minutos: 25 });
    expect(sessao.status).toBe(404);
    expect(db.prepare("SELECT COUNT(*) AS n FROM sessions").get().n).toBe(0);
  });

  it("fora da prévia, gravar continua funcionando (o modo não vaza para o uso local)", async () => {
    const local = createApp(db);
    const [{ id }] = (await request(local).get("/api/v1/modulos/1")).body.topicos;
    expect((await request(local).patch(`/api/v1/topicos/${id}`).send({ status: "Concluído" })).status).toBe(200);
    expect((await request(local).get("/api/v1/skills")).status).toBe(200);
  });
});

describe("prévia pública: painel", () => {
  it("o que é pessoal ou grava dados está marcado com so-local (o CSS esconde na prévia)", () => {
    const html = readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
    for (const rota of ["agora", "progresso", "habilidades"]) {
      expect(html, `aba ${rota}`).toMatch(new RegExp(`class="so-local"[^>]*data-rota="${rota}"|data-rota="${rota}"[^>]*class="so-local"`));
    }
    expect(html).toMatch(/<aside class="pomodoro so-local"/);
  });

  it("a página de tópico e as listas marcam status e Pomodoro como so-local", () => {
    const comuns = readFileSync(new URL("../public/js/acoes-comuns.js", import.meta.url), "utf8");
    expect(comuns).toMatch(/class="segmentado so-local"/);
    const topico = readFileSync(new URL("../public/js/paginas/topico.js", import.meta.url), "utf8");
    expect(topico).toMatch(/class="primario so-local" data-acao="cronometrar"/);
  });
});
