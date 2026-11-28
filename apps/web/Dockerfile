FROM node:22.23.2-alpine@sha256:c610fcdfb1d5b4740dd70c284ed3cb16bb857e0f7166196e36a5501df7a3aa32 AS build

WORKDIR /app

RUN corepack enable

COPY .npmrc package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json tsconfig.json prettier.config.cjs eslint.config.mjs ./
COPY apps/ apps/
COPY packages/ packages/
COPY patches/ patches/

RUN pnpm install --frozen-lockfile --config.node-linker=hoisted
ARG EXPO_PUBLIC_QURL_API_BASE_URL
ENV EXPO_PUBLIC_QURL_API_BASE_URL=${EXPO_PUBLIC_QURL_API_BASE_URL}
RUN cd apps/web && node ../../node_modules/expo/bin/cli export --platform web
RUN cd apps/web && node scripts/prepare-web-export.mjs
ARG NEXT_PUBLIC_QURL_APP_URL=https://localhost:3000
ENV NEXT_PUBLIC_QURL_APP_URL=$NEXT_PUBLIC_QURL_APP_URL
RUN cd apps/marketing && node ../../node_modules/next/dist/bin/next build

FROM nginx:1.27-alpine@sha256:65645c7bb6a0661892a8b03b89d0743208a18dd2f3f17a54ef4b76fb8e2f2a10

ENV QURL_API_UPSTREAM=http://backend:8080
ENV PASSAGE_API_UPSTREAM=http://host.docker.internal:8081
ENV PASSAGE_HOSTED_URL=http://localhost:3020
ENV NGINX_ENVSUBST_FILTER=^(QURL_API_UPSTREAM|PASSAGE_API_UPSTREAM|PASSAGE_HOSTED_URL)$

COPY --from=build /app/apps/web/dist /usr/share/nginx/html/product
COPY --from=build /app/apps/web/dist/_expo /usr/share/nginx/html/_expo
COPY --from=build /app/apps/web/dist/assets /usr/share/nginx/html/assets
COPY --from=build /app/apps/marketing/out /usr/share/nginx/html/products/qurl
COPY --from=build /app/apps/marketing/out/index.html /usr/share/nginx/html/index.html
COPY apps/web/nginx.conf.template /etc/nginx/templates/default.conf.template

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
