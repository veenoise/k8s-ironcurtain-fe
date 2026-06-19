# FROM node:24-alpine / multiplatform
FROM node@sha256:21f403ab171f2dc89bad4dd69d7721bfd15f084ccb46cdd225f31f2bc59b5c9a AS installer

WORKDIR /app

COPY package.json package-lock.json .

RUN npm ci

COPY . .

ARG VITE_API_BASE_URL

RUN npm run build

# FROM nginxinc/nginx-unprivileged:stable-alpine-perl / multiplatform
FROM nginxinc/nginx-unprivileged@sha256:bf3c9328c468b3fad9a9ccc4e24c8ea4da94dc72311dc838a3762c9384bc372d

COPY --from=installer /app/dist/ /usr/share/nginx/html

COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]