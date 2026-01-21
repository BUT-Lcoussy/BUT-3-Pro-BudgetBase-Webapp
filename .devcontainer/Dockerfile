# See here for image contents: https://github.com/devcontainers/images/blob/main/src/base-debian/.devcontainer/Dockerfile

# [Choice] Debian version: trixie, bookworm, bullseye
ARG VARIANT="trixie"
FROM mcr.microsoft.com/devcontainers/base:${VARIANT}

RUN apt-get update \
     && apt-get install -y --no-install-recommends \
          npm \
          curl \
          protobuf-compiler \
     && rm -rf /var/lib/apt/lists/*

ARG GO_VERSION=1.25.0
RUN curl -L https://go.dev/dl/go${GO_VERSION}.linux-amd64.tar.gz | tar -C /usr/local -xz

ENV PATH="/usr/local/go/bin:/home/vscode/go/bin:${PATH}"

RUN mkdir -p /workspaces/BudgetBaseApp
WORKDIR /workspaces/BudgetBaseApp

USER vscode

RUN go install -v golang.org/x/tools/gopls@latest
RUN go install -v honnef.co/go/tools/cmd/staticcheck@latest
RUN go install -v github.com/go-delve/delve/cmd/dlv@latest
RUN go install -v google.golang.org/protobuf/cmd/protoc-gen-go@latest
RUN go install -v google.golang.org/grpc/cmd/protoc-gen-go-grpc@latest
RUN go install -v github.com/air-verse/air@latest
