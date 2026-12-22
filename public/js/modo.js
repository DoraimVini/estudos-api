// Modo do painel: local (completo) ou prévia pública (somente leitura). Quem decide é a API, no /status.
// Na prévia, o <html> ganha a classe "previa" e o CSS esconde tudo que tem a classe "so-local":
// abas pessoais, Pomodoro, status dos tópicos, progresso e prazos do calendário do plano.
import { buscar } from "./api.js";

export const modo = { previa: false };

export async function carregarModo() {
  try {
    modo.previa = Boolean((await buscar("/status")).previa);
  } catch {
    modo.previa = false; // sem API, a página de erro de cada rota já avisa
  }
  document.documentElement.classList.toggle("previa", modo.previa);
}
