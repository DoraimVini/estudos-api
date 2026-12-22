import { createApp } from "./app.ts";
import { openDatabase } from "./db/database.ts";
import { configDoAmbiente } from "./previa.ts";

const port = Number(process.env.PORT ?? 3000);
const { previa, dbPath } = configDoAmbiente(process.env);
const db = openDatabase(dbPath);
const app = createApp(db, { previa });

app.listen(port, () => {
  if (previa) console.log("Prévia pública: somente leitura, banco em memória.");
  console.log(`Painel de estudos: http://localhost:${port}`);
  console.log(`API: http://localhost:${port}/api/v1/status`);
});
