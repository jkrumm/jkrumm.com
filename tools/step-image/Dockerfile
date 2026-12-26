# syntax=docker/dockerfile:1
# The image of `make check` on a factory step host (project.yaml `steps.check`): Ubuntu 24.04 with git and make, the
# bun of package.json, Node, and Google Chrome (scripts/axe.ts launches the `chrome` channel, as on the GitHub runner).
# Built from stdin on the host: there is no build context, so nothing here is COPYed.
FROM ubuntu:24.04
# The factory passes BUN: the version of package.json's `packageManager`.
ARG BUN
ARG NODE=24.11.1

RUN apt-get update \
 && apt-get install -y --no-install-recommends ca-certificates curl git jq make unzip xz-utils \
 && rm -rf /var/lib/apt/lists/*

RUN case "$(dpkg --print-architecture)" in amd64) a=x64 ;; arm64) a=aarch64 ;; *) exit 1 ;; esac \
 && curl -fsSL -o /tmp/bun.zip "https://github.com/oven-sh/bun/releases/download/bun-v$BUN/bun-linux-$a.zip" \
 && unzip -q /tmp/bun.zip -d /tmp && mv "/tmp/bun-linux-$a/bun" /usr/local/bin/bun && ln -s bun /usr/local/bin/bunx \
 && rm -rf /tmp/bun.zip "/tmp/bun-linux-$a"

RUN case "$(dpkg --print-architecture)" in amd64) a=x64 ;; arm64) a=arm64 ;; *) exit 1 ;; esac \
 && curl -fsSL "https://nodejs.org/dist/v$NODE/node-v$NODE-linux-$a.tar.xz" | tar -xJ -C /usr/local --strip-components=1

# The .deb pulls Chrome's own library dependencies; the image is frozen at the Chrome of its build day.
RUN curl -fsSL -o /tmp/chrome.deb "https://dl.google.com/linux/direct/google-chrome-stable_current_$(dpkg --print-architecture).deb" \
 && apt-get update && apt-get install -y --no-install-recommends /tmp/chrome.deb fonts-dejavu-core \
 && rm -rf /tmp/chrome.deb /var/lib/apt/lists/*
