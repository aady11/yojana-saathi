# Yojana Saathi — static client-only build.
# Stage 1: install dependencies and produce dist/
FROM node:20-alpine AS build

WORKDIR /app

# Install dependencies first so Docker can cache this layer.
COPY package.json package-lock.json* ./
RUN npm install

# Copy the app (node_modules and dist are excluded via .dockerignore).
COPY . .

# The built app is a static bundle. No server, no secret, no .env required.
RUN npm run build


# Stage 2: serve the static output.
FROM nginx:alpine

# Single-page fallback and safe static-file headers.
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Vite writes the production build to /app/dist.
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
