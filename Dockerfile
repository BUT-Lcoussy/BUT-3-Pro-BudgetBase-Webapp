FROM golang:1.20.1-alpine3.17 AS backend

RUN apk add --no-cache git
COPY ./back /backend
RUN cd /backend && go build -tags=jsoniter -o server

FROM node:lts-alpine3.17 AS frontend

COPY ./front /frontend
RUN cd /frontend && npm i && npm run build

FROM alpine:3.17

RUN mkdir -p /opt/budgetBase

ENV APP_ENV=prod

COPY --from=frontend /frontend/dist /opt/budgetBase/static
COPY --from=backend /backend/server /opt/budgetBase/server

WORKDIR /opt/budgetBase

EXPOSE 8080

CMD ["/opt/budgetBase/server"]
