import { createApp } from "./app.js";
import { openDatabase } from "./db/database.js";
import { configDoAmbiente } from "./previa.js";

const port = Number(process.env.PORT ?? 3000);
const { previa, dbPath } = configDoAmbiente(process.env);
const db = openDatabase(dbPath);
const app = createApp(db, { previa });

app.listen(port, () => {
  if (previa) console.log("Prévia pública: somente leitura, banco em memória.");
  console.log(`Painel de estudos: http://localhost:${port}`);
  console.log(`API: http://localhost:${port}/api/v1/status`);
});
