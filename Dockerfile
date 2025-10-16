# Dockerfile for the Fragments microservice (backend)
# Build a Node.js image with your app code and run `npm start`.
# Use an explicit Node version close to your local `node --version`.
FROM node:22.11.0

# Metadata
LABEL maintainer="Minhaz Abedin <you@example.com>"
LABEL description="Fragments Node.js microservice"

# Env defaults (override with --env-file or -e at runtime)
ENV PORT=8080
ENV NPM_CONFIG_LOGLEVEL=warn
ENV NPM_CONFIG_COLOR=false

# Workdir inside the image
WORKDIR /app

# Copy only package files first to leverage layer caching
COPY package*.json ./

# Install deps (uses package-lock.json)
RUN npm install

# Copy application source into image
COPY ./src ./src

# Document the port the app listens on
EXPOSE 8080

# Start the service (uses whatever "start" script is in backend/package.json)
CMD ["npm", "start"]