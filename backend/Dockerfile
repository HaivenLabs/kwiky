FROM golang:1.26-alpine@sha256:28d89ee9cc0ff9fec75c82ca201e6bf7fdf9a679d4b7b24dfa04f2bb766bb468 AS development

RUN apk add --no-cache inkscape
RUN go install github.com/air-verse/air@v1.52.3

WORKDIR /src/backend
EXPOSE 8080
ENV QURL_LISTEN_ADDR=:8080

CMD ["air", "-c", ".air.toml"]

FROM golang:1.26-alpine@sha256:28d89ee9cc0ff9fec75c82ca201e6bf7fdf9a679d4b7b24dfa04f2bb766bb468 AS build

WORKDIR /src
COPY backend/ backend/
WORKDIR /src/backend
RUN go build -o /out/qurl-backend ./cmd/qurl-backend

FROM alpine:3.22@sha256:14358309a308569c32bdc37e2e0e9694be33a9d99e68afb0f5ff33cc1f695dce AS production

RUN apk add --no-cache ca-certificates inkscape \
  && addgroup -S qurl \
  && adduser -S -G qurl qurl

WORKDIR /src/backend
EXPOSE 8080
ENV QURL_LISTEN_ADDR=:8080

COPY --from=build /out/qurl-backend /usr/local/bin/qurl-backend
USER qurl
ENTRYPOINT ["/usr/local/bin/qurl-backend"]
