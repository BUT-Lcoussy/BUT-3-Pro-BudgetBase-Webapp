FROM golang:1.20.1-alpine3.17 AS backend

ARG version

RUN apk add --no-cache git
COPY ./back /backend
RUN cd /backend && go build -ldflags "-X workbench/mirage/configuration.Version=${version}" -tags=jsoniter

FROM node:lts-alpine3.17 AS frontend

COPY ./front /frontend
RUN cd /frontend && npm i && npm run build

FROM alpine:3.17

RUN mkdir -p /opt/budgetBase

COPY --from=frontend /frontend/dist /opt/budgetBase/static
COPY --from=backend /backend/budgetBase /opt/budgetBase/budgetBase

WORKDIR /opt/budgetBase

EXPOSE 6000
EXPOSE 3000

CMD ["/opt/budgetBase/budgetBase"]
