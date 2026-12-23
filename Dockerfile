# 1. Aşama: Derleme (Build Stage)
FROM node:24-alpine AS builder

WORKDIR /app

# Bağımlılık katmanını önbellekleme (Docker Layer Caching)
COPY package.json package-lock.json ./
RUN npm ci

# Uygulama kaynak kodlarını kopyala ve üretim paketini derle
COPY . .

ARG VITE_APP_VERSION=1.0.0
ARG VITE_COMMIT_SHA=docker-build
ARG VITE_BUILD_NUMBER=container
ARG VITE_BRANCH=main
ARG VITE_BUILD_TIME
ARG VITE_DEPLOY_ENV="Docker Container (Nginx)"

ENV VITE_APP_VERSION=$VITE_APP_VERSION \
    VITE_COMMIT_SHA=$VITE_COMMIT_SHA \
    VITE_BUILD_NUMBER=$VITE_BUILD_NUMBER \
    VITE_BRANCH=$VITE_BRANCH \
    VITE_BUILD_TIME=$VITE_BUILD_TIME \
    VITE_DEPLOY_ENV=$VITE_DEPLOY_ENV

RUN npm run build

# 2. Aşama: Hafif Üretim Sunucusu (Runtime Stage)
FROM nginx:1.27-alpine AS runtime

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://localhost/health || exit 1

CMD ["nginx", "-g", "daemon off;"]
