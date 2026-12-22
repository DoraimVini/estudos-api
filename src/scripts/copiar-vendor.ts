// Build da Vercel: copia o marked (Markdown do painel) do node_modules para public/vendor/marked.
// Na Vercel, a pasta public/ é servida pela CDN e o express.static não é usado; localmente, o Express
// continua servindo /vendor/marked direto do node_modules (ver src/app.ts), e esta cópia não é necessária.
import { cpSync, rmSync } from "node:fs";

const origem = new URL("../../node_modules/marked/lib/", import.meta.url);
const destino = new URL("../../public/vendor/marked/", import.meta.url);

rmSync(destino, { recursive: true, force: true });
cpSync(origem, destino, { recursive: true });
console.log("marked copiado para public/vendor/marked");
