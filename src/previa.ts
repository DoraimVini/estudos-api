// Prévia pública somente leitura (PREVIA=1): mostra a trilha, o conteúdo e os exercícios para quem quiser conhecer
// o projeto, sem login e sem guardar nada. Enquanto não existem contas (v0.8 do ROADMAP), qualquer gravação
// mudaria o mesmo progresso para todo mundo, então a prévia recusa as gravações e esconde as rotas pessoais.
import type { RequestHandler } from "express";
import { HttpError } from "./errors.ts";

/** Rotas com dados do plano pessoal (habilidades da planilha, cursos, sessões e o "agora" do calendário do Vini). */
const ROTAS_PESSOAIS = ["/skills", "/courses", "/sessions", "/proximo", "/progresso"];

export interface ConfigDoAmbiente {
  previa: boolean;
  dbPath: string;
}

/**
 * Lê a configuração das variáveis de ambiente. Na prévia, o banco é sempre ":memory:" (montado a partir dos JSON a
 * cada início), mesmo que DB_PATH aponte para um arquivo: assim o estudos.db, com dados reais, nunca é lido nem gravado.
 */
export function configDoAmbiente(env: Record<string, string | undefined>): ConfigDoAmbiente {
  // Na Vercel (que define VERCEL=1 em todo deploy), a API é sempre a prévia: não existe deploy dela com gravação
  // enquanto não houver login, mesmo que alguém esqueça de configurar o PREVIA no projeto.
  const previa = env.PREVIA === "1" || env.VERCEL === "1";
  // Falha fechada: em produção, sem login, só a prévia pode subir. Esquecer o PREVIA=1 no servidor
  // publicaria uma API em que qualquer pessoa grava; melhor o deploy falhar do que isso acontecer.
  if (env.NODE_ENV === "production" && !previa) {
    throw new Error("Em produção, a API só sobe como prévia (PREVIA=1) enquanto não houver login (v0.9 do ROADMAP).");
  }
  return { previa, dbPath: previa ? ":memory:" : (env.DB_PATH ?? "estudos.db") };
}

/** Rotas pessoais não existem na prévia: 404, como qualquer rota desconhecida. */
export const semRotasPessoais: RequestHandler = (req, res, next) => {
  const pessoal = ROTAS_PESSOAIS.some((rota) => req.path === rota || req.path.startsWith(`${rota}/`));
  if (!pessoal) return next();
  next(new HttpError(404, "Rota não encontrada.", ["Esta rota guarda dados pessoais e não faz parte da prévia pública."]));
};

/** Só leitura: GET e HEAD passam; o resto recebe 405 com o cabeçalho Allow, como pede o HTTP. */
export const somenteLeitura: RequestHandler = (req, res, next) => {
  if (req.method === "GET" || req.method === "HEAD") return next();
  res.set("Allow", "GET, HEAD");
  next(new HttpError(405, "A prévia pública é somente leitura.",
    ["Para registrar o seu progresso, rode o projeto no seu computador (veja o README)."]));
};
