# Build stages for the web service.
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM deps AS build
WORKDIR /app
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:22-alpine AS runner
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
WORKDIR /app
COPY --from=build /app/public ./public
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
USER node
EXPOSE 3000
ENV PORT=3000
# Next's standalone server binds to process.env.HOSTNAME when it is set, and every
# container runtime sets HOSTNAME to the container id, which resolves to loopback.
# Binding there makes the platform's proxy get a 502, so pin it to all interfaces.
ENV HOSTNAME=0.0.0.0
# Set it again in the command itself: a runtime-provided HOSTNAME would otherwise
# take precedence over the image's ENV.
CMD ["sh", "-c", "HOSTNAME=0.0.0.0 exec node server.js"]
