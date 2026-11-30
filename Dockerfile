FROM node:22-bookworm-slim AS web
WORKDIR /build/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM python:3.12-slim
WORKDIR /app
COPY backend/requirements.txt backend/requirements.txt
RUN pip install --no-cache-dir -r backend/requirements.txt
COPY backend/ backend/
COPY --from=web /build/frontend/dist frontend/dist
RUN useradd --create-home fieldscope && mkdir -p /data && chown fieldscope /data
USER fieldscope
ENV FIELDSCOPE_DB=/data/fieldscope.sqlite
EXPOSE 3000
CMD ["python", "-m", "uvicorn", "backend.app:app", "--host", "0.0.0.0", "--port", "3000"]
