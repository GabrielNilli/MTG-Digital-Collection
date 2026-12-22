#!/bin/sh
set -e

cd /app

# --------------  CARTELLE DI STORAGE  --------------
# storage/ è un volume: al primo avvio è vuoto, le cartelle vanno create
mkdir -p storage/app/public/sets \
         storage/framework/cache \
         storage/framework/sessions \
         storage/framework/views \
         storage/logs

# --------------  DATABASE  --------------
touch "${DB_DATABASE:-/app/storage/database.sqlite}"

php artisan storage:link --force
php artisan migrate --force

# set e icone: se Scryfall non risponde l'app parte lo stesso
php artisan sets:import --icons || echo "sets:import fallito, riprova a mano più tardi"

# --------------  CACHE DI PRODUZIONE  --------------
php artisan optimize

exec "$@"