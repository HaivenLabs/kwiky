FROM golang:1.22-alpine AS development

RUN apk add --no-cache inkscape
RUN go install github.com/air-verse/air@v1.52.3

WORKDIR /src/backend
EXPOSE 8080
ENV QURL_LISTEN_ADDR=:8080

CMD ["air", "-c", ".air.toml"]

FROM golang:1.22-alpine AS build

WORKDIR /src
COPY backend/ backend/
WORKDIR /src/backend
RUN go build -o /out/qurl-backend ./cmd/qurl-backend

FROM alpine:3.20 AS production

RUN apk add --no-cache ca-certificates inkscape \
  && addgroup -S qurl \
  && adduser -S -G qurl qurl

WORKDIR /src/backend
EXPOSE 8080
ENV QURL_LISTEN_ADDR=:8080

COPY --from=build /out/qurl-backend /usr/local/bin/qurl-backend
USER qurl
ENTRYPOINT ["/usr/local/bin/qurl-backend"]
