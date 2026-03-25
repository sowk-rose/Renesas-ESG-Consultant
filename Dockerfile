# Run Next.js dev server without installing Node on the host (requires Docker Desktop / Moby).
FROM node:20-bookworm-slim

WORKDIR /app

ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=development

COPY package.json ./
RUN npm install

COPY . .

EXPOSE 3000

# Bind on all interfaces so the port can be published from the container.
CMD ["npm", "run", "dev"]
