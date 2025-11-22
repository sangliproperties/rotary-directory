# ---------- 1) Build stage ----------
FROM node:20-alpine AS build

# Create app directory inside container
WORKDIR /app

# Install dependencies using package.json / package-lock.json
COPY package*.json ./
RUN npm ci

# Copy the rest of the project files
COPY . .

# Build frontend (Vite) + backend (esbuild -> dist/index.js)
RUN npm run build


# ---------- 2) Runtime stage ----------
FROM node:20-alpine AS production

WORKDIR /app

# Set env for production
ENV NODE_ENV=production

# Copy built files and dependencies from build stage
COPY --from=build /app/dist ./dist
COPY package*.json ./
COPY --from=build /app/node_modules ./node_modules

# The server listens on PORT=3000 (your project default)
EXPOSE 3000

# Start the server
CMD ["npm", "start"]
