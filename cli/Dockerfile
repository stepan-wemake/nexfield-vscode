FROM node:22.11.0-alpine3.20
LABEL org.opencontainers.image.title="nexfield/contrast" \
      org.opencontainers.image.description="WCAG 2.2 colour contrast checker CLI" \
      org.opencontainers.image.url="https://nexfield.academy/resources/services/contrast-checker/" \
      org.opencontainers.image.source="https://github.com/stepan-wemake/nexfield-vscode" \
      org.opencontainers.image.vendor="Nexfield Academy" \
      org.opencontainers.image.licenses="MIT"
WORKDIR /app
COPY contrast.mjs cli.mjs ./
USER node
ENTRYPOINT ["node", "/app/cli.mjs"]
