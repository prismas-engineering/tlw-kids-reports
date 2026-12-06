# Imagem oficial do Playwright: já traz o Chromium na versão do playwright-core (package.json).
FROM mcr.microsoft.com/playwright:v1.65.2-noble

WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm install -g pnpm@10.15.1

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml prisma.config.ts ./
COPY prisma ./prisma
RUN pnpm install --frozen-lockfile

COPY . .
RUN pnpm build

ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000
# Aplica as migrações pendentes e sobe o app.
CMD ["pnpm", "start:prod"]
