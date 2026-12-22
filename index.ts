// Entrada da Vercel. Ela procura o app Express primeiro na raiz (app, index, server) e depois em src/, e
// src/app.ts só exporta a função createApp. Aqui o app já sai montado, com o banco e a prévia, e é exportado
// como default, como a Vercel pede (https://vercel.com/docs/frameworks/backend/express). Localmente quem
// sobe o servidor continua sendo o src/server.ts (npm start / npm run dev).
import type { Express } from "express";
import { createApp } from "./src/app.ts";
import { openDatabase } from "./src/db/database.ts";
import { configDoAmbiente } from "./src/previa.ts";

const { previa, dbPath } = configDoAmbiente(process.env);
const app: Express = createApp(openDatabase(dbPath), { previa });

export default app;
