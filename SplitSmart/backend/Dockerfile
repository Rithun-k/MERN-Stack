FROM node:22-bookworm-slim
WORKDIR /app

COPY package*.json ./

RUN npm ci --omit=dev

COPY . .

RUN mkdir -p logs && chown -R node:node /app

USER node

EXPOSE 5000

CMD ["npm", "start"]