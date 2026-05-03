# Docker Compose Challenge

This project configures a multi-container environment with a Node.js API and a PostgreSQL database. It uses a multi-stage Dockerfile with an Alpine image, Docker Compose, a persistent volume, a custom network, and environment variables.

## Structure

- `Dockerfile`: builds the application image in multiple stages.
- `docker-compose.yml`: defines the `app` and `db` services.
- `docker/postgres/init-app-user.sh`: creates the application database and user.
- `.env.example`: template for the required environment variables.
- `src/server.js`: API used to test the database connection.

## Environment Configuration

Create the `.env` file from the example:

```bash
cp .env.example .env
```

Edit the values before starting the environment:

```env
APP_PORT=3000
NODE_ENV=production

POSTGRES_PASSWORD=change_root_password
APP_DB_HOST=db
APP_DB_PORT=5432
APP_DB_NAME=appdb
APP_DB_USER=app_user
APP_DB_PASSWORD=change_app_password
```

The `.env` file should not be committed because it contains passwords and environment-specific configuration.

## Running

Build and start the containers:

```bash
docker compose up --build
```

To run them in the background:

```bash
docker compose up --build -d
```

Check the containers:

```bash
docker compose ps
```

## Testing the Application

Test the API:

```bash
curl http://localhost:3000/
```

Expected response:

```json
{
  "message": "API connected to PostgreSQL.",
  "databaseTime": "2026-05-02T..."
}
```

Test data persistence:

```bash
curl http://localhost:3000/visits
```

This endpoint records a visit in the `visits` table and returns the total stored in PostgreSQL. Because the database uses the `postgres-data` volume, the data remains available even if the containers are removed.

## Testing Container Communication

The application accesses the database through the `db` hostname, which is the Docker Compose service name inside the custom `app-network` network.

To manually test the database connection using the application user:

```bash
docker compose exec db psql -U "$APP_DB_USER" -d "$APP_DB_NAME" -c "SELECT current_user, current_database();"
```

If your shell does not automatically load `.env`, run:

```bash
set -a
. ./.env
set +a
docker compose exec db psql -U "$APP_DB_USER" -d "$APP_DB_NAME" -c "SELECT current_user, current_database();"
```

## Database Security

PostgreSQL uses the administrative `POSTGRES_PASSWORD` only during container initialization. The `init-app-user.sh` script creates a dedicated application user, defined by `APP_DB_USER` and `APP_DB_PASSWORD`, and the API uses only that user.

This approach prevents the application from connecting to the database with the administrative `postgres` user.

## Volumes and Network

The named `postgres-data` volume persists PostgreSQL data:

```yaml
volumes:
  postgres-data:
```

The custom `app-network` network isolates communication between the API and the database:

```yaml
networks:
  app-network:
    driver: bridge
```

## Shutting Down

Stop the containers:

```bash
docker compose down
```

To also remove the persistent volume:

```bash
docker compose down -v
```

Use `docker compose down -v` only when you want to delete the database data.
