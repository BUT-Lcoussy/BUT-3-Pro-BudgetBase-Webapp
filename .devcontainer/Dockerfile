# See here for image contents: https://github.com/microsoft/vscode-dev-containers/tree/v0.231.6/containers/alpine/.devcontainer/base.Dockerfile

# [Choice] Alpine version: 3.14, 3.13, 3.12, 3.11
ARG VARIANT="3.21"
FROM mcr.microsoft.com/vscode/devcontainers/base:0-alpine-${VARIANT}

# ENV GOTOOLCHAIN=auto

# ** [Optional] Uncomment this section to install additional packages. **
RUN apk update \
     && apk add --no-cache zsh git npm git-zsh-completion gcompat protobuf

ARG GO_VERSION=1.25.0
RUN curl -L https://go.dev/dl/go${GO_VERSION}.linux-amd64.tar.gz | tar -C /usr/local -xz

# Mettre Go dans le PATH
ENV PATH="/usr/local/go/bin:/home/vscode/go/bin:${PATH}"

# EXPOSE 6000
# EXPOSE 3000

USER vscode

RUN go install -v github.com/go-delve/delve/cmd/dlv@latest
RUN go install -v github.com/sqlc-dev/sqlc/cmd/sqlc@latest

# COPY ../.env /home/vscode/app/webapp/.env

WORKDIR /home/vscode

# CMD ["sleep", "infinity"]
# CMD ["/bin/zsh"]
