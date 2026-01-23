FROM golang:1.25.0-alpine AS backend

RUN apk add --no-cache git
COPY ./back /backend
RUN cd /backend && go build -tags=jsoniter -o server

FROM node:22-alpine AS frontend

COPY ./front /frontend
RUN cd /frontend && npm i && npm run build

FROM alpine:3.17

RUN mkdir -p /opt/budgetBase

ENV APP_ENV=prod

COPY --from=frontend /frontend/dist /opt/budgetBase/static
COPY --from=backend /backend/server /opt/budgetBase/server
COPY --from=backend /backend/rest/connect/data /opt/budgetBase/data

WORKDIR /opt/budgetBase

EXPOSE 8080

CMD ["/opt/budgetBase/server"]
