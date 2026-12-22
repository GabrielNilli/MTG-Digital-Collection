# =================================
#  BASE: PHP + FrankenPHP (web server già incluso, immagine anche ARM)
# =================================
FROM dunglas/frankenphp:1-php8.4 AS base

RUN install-php-extensions pdo_sqlite intl zip bcmath opcache pcntl

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /app

# =================================
#  BUILD: compila gli asset (serve anche PHP, perché Wayfinder lancia artisan)
# =================================
FROM base AS build

# Node 22 preso dall'immagine ufficiale (quello di Debian è troppo vecchio per Vite)
COPY --from=node:22-bookworm-slim /usr/local/bin/node /usr/local/bin/node
COPY --from=node:22-bookworm-slim /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -s /usr/local/lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm

# dipendenze prima del codice: così Docker le tiene in cache tra una build e l'altra
COPY composer.json composer.lock ./
RUN composer install --no-scripts --no-autoloader --prefer-dist --no-interaction

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN composer dump-autoload \
    && cp .env.example .env \
    && php artisan key:generate \
    && npm run build

# =================================
#  FINALE: solo codice, vendor di produzione e asset compilati
# =================================
FROM base AS app

COPY composer.json composer.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --prefer-dist --no-interaction

COPY . .
RUN composer dump-autoload --optimize --no-dev

COPY --from=build /app/public/build /app/public/build

COPY docker/entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh

EXPOSE 80

ENTRYPOINT ["entrypoint.sh"]
CMD ["frankenphp", "php-server", "--listen", ":80", "--root", "/app/public"]