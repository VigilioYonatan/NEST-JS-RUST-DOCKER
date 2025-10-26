# Development stage
FROM node:22.16.0-alpine AS base
FROM base AS dependencies
WORKDIR /usr/src/app
COPY package*.json ./
RUN npm install


FROM base AS development
WORKDIR /usr/src/app
COPY . .
COPY --from=dependencies /usr/src/app/node_modules ./node_modules
CMD ["npm", "run", "dev:serve"]

FROM base AS build
WORKDIR /usr/src/app
COPY . .
COPY --from=dependencies /usr/src/app/node_modules ./node_modules
RUN npm run build:test && npm run build:serve && \
    npm run build:client && \
    rm -rf node_modules && npm install --production 


# Production stage
FROM base AS production
WORKDIR /usr/src/app

# Crear usuario no-root con home directory
RUN addgroup -g 1001 nodejs && \
    adduser -u 1001 -G nodejs -S -h /usr/src/app cearjs

# Crear directorios con permisos adecuados
RUN mkdir -p logs && \
    chown -R cearjs:nodejs logs && \
    chmod -R 755 logs

# Copiar archivos directamente con ownership correcto
COPY --chown=cearjs:nodejs --from=build /usr/src/app/package*.json ./
COPY --chown=cearjs:nodejs --from=build /usr/src/app/node_modules ./node_modules/
COPY --chown=cearjs:nodejs --from=build /usr/src/app/dist ./dist/
COPY --chown=cearjs:nodejs --from=build /usr/src/app/public ./public/
COPY --chown=cearjs:nodejs --from=build /usr/src/app/migrations ./migrations/
COPY --chown=cearjs:nodejs --from=build /usr/src/app/.sequelizerc ./
COPY --chown=cearjs:nodejs --from=build /usr/src/app/src/assets/temp ./src/assets/temp/

# Ya no hace falta un chown masivo aquí 
USER cearjs

CMD ["npm", "run", "start"]