import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

const URL_TESTE = process.env.TEST_DATABASE_URL ?? "postgresql://tlw:tlw@localhost:5442/kids_test";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      "server-only": fileURLToPath(new URL("./test/server-only.ts", import.meta.url)),
    },
  },
  test: {
    include: ["src/**/*.test.ts"],
    globalSetup: ["./test/global-setup.ts"],
    // Os testes de integração usam o mesmo banco de testes: um arquivo por vez.
    fileParallelism: false,
    env: {
      DATABASE_URL: URL_TESTE,
      SESSION_SECRET: "segredo-de-teste-com-mais-de-32-caracteres",
      ANTHROPIC_API_KEY: "",
      RESEND_API_KEY: "",
    },
  },
});
