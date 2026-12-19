# Goodlane production image: FastAPI + SQLite, continuously replicated to
# S3-compatible storage (Cloudflare R2) by Litestream. See docs/deploy.md.
FROM python:3.12-slim

ARG LITESTREAM_VERSION=0.3.13
RUN apt-get update \
 && apt-get install -y --no-install-recommends ca-certificates curl \
 && curl -fsSL -o /tmp/litestream.deb \
      "https://github.com/benbjohnson/litestream/releases/download/v${LITESTREAM_VERSION}/litestream-v${LITESTREAM_VERSION}-linux-amd64.deb" \
 && dpkg -i /tmp/litestream.deb && rm /tmp/litestream.deb \
 && apt-get purge -y curl && apt-get autoremove -y && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY backend/requirements.txt backend/requirements.txt
RUN pip install --no-cache-dir -r backend/requirements.txt
COPY . .
RUN chmod +x deploy/start.sh && useradd --create-home --uid 10001 app \
 && mkdir -p /data && chown app:app /data
USER app

# Production defaults: fail closed (APEX_ENV unset = production).
ENV APEX_DB_PATH=/data/apex.db \
    APEX_TRUST_PROXY=1 \
    APEX_HSTS=1 \
    PYTHONUNBUFFERED=1 \
    PORT=10000
EXPOSE 10000
CMD ["deploy/start.sh"]
