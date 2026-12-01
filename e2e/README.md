# Testes E2E (smoke)

Teste de fumaça com Playwright (Chromium headless, WebGL via SwiftShader) para desktop 1280x800 e iPhone 13.

1. Em um terminal, inicie o servidor de desenvolvimento: `npm run dev` (http://localhost:5173).
2. Em outro terminal, rode: `node e2e/smoke.mjs`.
3. Para outro endereço: `E2E_URL=http://localhost:4173 node e2e/smoke.mjs`.
4. Requer o pacote `playwright` disponível (global ou local) e o app em modo dev (usa `window.__nu` e `window.__cam`).
5. Sem GPU, os voos de câmera são lentos: a execução completa pode levar vários minutos.
6. A saída lista PASS/FAIL por verificação e o processo termina com código diferente de zero se algo falhar.
7. Cobre: portal e abertura, constelações, memórias, planetas, Lua, segredos e persistência, mapa, Esc, layout e fallback sem WebGL.
