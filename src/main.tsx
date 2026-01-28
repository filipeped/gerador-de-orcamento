import { createRoot } from "react-dom/client";
import { SpeedInsights } from "@vercel/speed-insights/react";
import App from "./App.tsx";
import "./index.css";
import { initSentry } from "./lib/sentry";

// Inicializar Sentry antes de renderizar o app
initSentry();

// Handler para erros de módulos não encontrados após deploy
// Isso acontece quando o Vercel faz deploy e os arquivos JS mudam de hash
window.addEventListener('error', (event) => {
  if (
    event.message?.includes('Failed to fetch dynamically imported module') ||
    event.message?.includes('Loading chunk') ||
    event.message?.includes('Loading CSS chunk')
  ) {
    console.log('Detectado erro de módulo após deploy, recarregando...');
    window.location.reload();
  }
});

window.addEventListener('unhandledrejection', (event) => {
  if (
    event.reason?.message?.includes('Failed to fetch dynamically imported module') ||
    event.reason?.message?.includes('Loading chunk')
  ) {
    console.log('Detectado erro de módulo após deploy, recarregando...');
    window.location.reload();
  }
});

createRoot(document.getElementById("root")!).render(
  <>
    <App />
    <SpeedInsights />
  </>
);
