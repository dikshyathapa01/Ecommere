FROM node:22-alpine

WORKDIR /app

# Copy backend package files (fixed the dot in package*.json)
COPY backend/package*.json ./
RUN npm install

# Copy frontend package files
COPY frontend/package*.json ./frontend/
RUN npm install --prefix frontend

# Copy backend and frontend source code
COPY backend/ ./
COPY frontend/ ./frontend/

# Build backend and frontend
RUN npm run build
RUN npm --prefix frontend run build

EXPOSE 3000

CMD ["node", "dist/src/main.js"]
