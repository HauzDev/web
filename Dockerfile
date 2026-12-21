# syntax=docker/dockerfile:1
FROM oven/bun:latest AS build
WORKDIR /app
# @hauzdev/js é um repositório privado, baixado por SSH com a chave do host (não fica na imagem).
RUN apt-get update && apt-get install -y --no-install-recommends git openssh-client ca-certificates \
 && mkdir -p -m 700 /root/.ssh && ssh-keyscan github.com >> /root/.ssh/known_hosts
COPY package.json bun.lock .npmrc ./
RUN --mount=type=ssh bun install --frozen-lockfile --ignore-scripts
COPY . .
RUN bun run prepare && bun --bun run build

FROM oven/bun:latest
WORKDIR /app
COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/build ./build
USER bun
EXPOSE 3000
CMD ["bun", "./build/index.js"]
