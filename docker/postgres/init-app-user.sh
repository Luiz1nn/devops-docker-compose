#!/bin/sh
set -eu

psql \
  -v ON_ERROR_STOP=1 \
  -v app_db_name="${APP_DB_NAME}" \
  -v app_db_user="${APP_DB_USER}" \
  -v app_db_password="${APP_DB_PASSWORD}" \
  --username postgres <<-EOSQL
  CREATE USER :"app_db_user" WITH PASSWORD :'app_db_password';
  CREATE DATABASE :"app_db_name" OWNER :"app_db_user";
  GRANT CONNECT ON DATABASE :"app_db_name" TO :"app_db_user";
EOSQL

psql \
  -v ON_ERROR_STOP=1 \
  -v app_db_user="${APP_DB_USER}" \
  --username postgres \
  --dbname "${APP_DB_NAME}" <<-EOSQL
  REVOKE CREATE ON SCHEMA public FROM PUBLIC;
  GRANT USAGE, CREATE ON SCHEMA public TO :"app_db_user";
  ALTER DEFAULT PRIVILEGES FOR USER :"app_db_user" IN SCHEMA public
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO :"app_db_user";
EOSQL
