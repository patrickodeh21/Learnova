FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM alpine:latest
RUN mkdir -p /dist
COPY --from=builder /app/dist /app/dist
VOLUME /dist
CMD ["sh", "-c", "cp -r /app/dist/* /dist/ && sleep infinity"]
