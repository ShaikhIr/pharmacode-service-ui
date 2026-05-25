# syntax=docker/dockerfile:1.7
# ---------- Build stage ----------
FROM node:22-alpine AS build
WORKDIR /app

# Install deps separately to leverage layer caching
COPY package*.json ./
RUN npm ci --no-audit --no-fund

COPY . .
RUN npm run build:prod

# ---------- Runtime stage ----------
FROM nginx:1.31-alpine AS runtime

# Drop privileges where possible — alpine nginx already runs worker procs as `nginx`
RUN rm -rf /usr/share/nginx/html/*
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/pharmacode-service-ui/browser /usr/share/nginx/html

# Healthcheck — verifies nginx responds and the SPA index resolves
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget -qO- http://localhost/ >/dev/null || exit 1

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
