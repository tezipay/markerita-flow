#!/bin/bash
set -e

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "mflow_auth" <<-EOSQL
    CREATE SCHEMA IF NOT EXISTS auth;
EOSQL
