# VoiceKhata – production image (TanStack Start built as a Node server via Nitro)

# ---- Build stage ----
FROM oven/bun:1 AS build
WORKDIR /app
COPY package.json bun.lock bunfig.toml ./
RUN bun install --frozen-lockfile
COPY . .
# Lovable publishing builds for Cloudflare; for Docker we target a plain Node server.
ENV NITRO_PRESET=node-server
RUN bun run build

# ---- Runtime stage ----
FROM node:22-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3000
# Nitro bundles all server dependencies into .output, so no node_modules are needed.
COPY --from=build /app/.output ./.output
EXPOSE 3000
CMD ["node", ".output/server/index.mjs"]
