FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY src ./src
ARG APP_COMMIT=local
ENV APP_COMMIT=$APP_COMMIT PORT=3000
EXPOSE 3000
USER node
CMD ["node", "src/server.js"]
