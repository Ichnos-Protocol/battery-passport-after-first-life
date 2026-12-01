# Operations view: the battery passport after the first passport

This document is the operations view of the reference server in the sections of the operation view of a Tractus-X KIT: the deployment, the start, the health check, the logs and the routine tasks. Process requirement PrR-CXD-023 (Adoption, development and operations views in the KIT template) requires this document. The administrator guide [admin/README.md](admin/README.md) states the preparation of the database, the configuration, the offers and the threats, and this document refers to the guide for each of them.

These abbreviations recur: API means application programming interface, BPNL means the Business Partner Number of a legal entity, EDC means the Eclipse Dataspace Connector of Tractus-X, HTTP means the Hypertext Transfer Protocol, JSON means the JavaScript Object Notation, and UTC means the Coordinated Universal Time.

## The deployment

One deployment of the reference server serves one company (decision D6, One deployment, one company, one writer). A deployment consists of four parts:

| Part | Content |
|---|---|
| The reference server | one Node.js 24 process; the image is built from `server/Dockerfile` with the repository root as the build context, starts from the image `node:24`, copies the folders `server/`, `docs/api/schemas/`, `docs/api/aspects/`, `models/` and `sources/IDTA/`, runs `npm ci --omit=dev` and starts `node src/index.mjs` |
| The database | a PostgreSQL 17 database of its own (decision D60, A fixed search path for every function, no temporary table for the application role, and a database of its own) |
| The connector | the Tractus-X EDC 0.13.0 control plane and data plane of the company |
| The Digital Twin Registry | the Tractus-X Digital Twin Registry 0.13.0 of the company, with OAuth2 (the authorisation framework OAuth 2.0) in production |

The reference server reads the files of `docs/api/schemas/`, `docs/api/aspects/` and `sources/IDTA/` at the start and at run time, so a deployment without the image of `server/Dockerfile` keeps the folder layout of the repository.

## The start

1. The administrator prepares the database with `npm run create-role` and then `npm run migrate` (section 1 of the administrator guide).
2. The administrator sets the variables of section 4 of the administrator guide in the environment of the process, from the secret store of the deployment.
3. The command `npm start` in the folder `server/` runs `node src/index.mjs`.

The composition root `server/src/index.mjs` reads the configuration and stops with an error that names every missing or malformed variable. The composition root then stops with an error that names the command `npm run migrate` when one of the four migration files `001_schema.sql`, `002_triggers.sql`, `003_policies.sql` and `004_audit_outbox.sql` is not applied, and with an error that names the command `npm run create-role` when the catalogue `pg_db_role_setting` holds a stored setting of the role `refserver_app` (section 9.2.1 of the specification). After the checks the composition root registers the own company, publishes the notification asset, starts the worker and starts the HTTP server on `PORT`, and the server writes the line `The reference server started.` at the level `info`. A failure of the start writes the line `The reference server did not start.` at the level `error` and ends the process with the status 1.

The process stops on the signals `SIGTERM` and `SIGINT`: the server writes the line `The reference server stops.`, waits for the running run of the worker, closes the HTTP server and ends the pool.

## The health check

`GET /health` (`EP-HEALTH`) answers 200 with `{ "status": "up" }` when the database answers `SELECT 1`, and 503 with `{ "status": "down" }` otherwise. The endpoint needs no authentication and lies outside the base path `/api`. The local test deployment and the connector binding of the test kit check `GET /health` of each server before a run.

## The logs

The logger writes one JSON object per line to the standard output, with the fields `time` (UTC, ISO 8601 with milliseconds), `level`, `message`, `traceId`, `route`, `actingBpnl` and the fields of the call. `LOG_LEVEL` selects `error`, `warn`, `info` or `debug`, and the default is `info`. The logger replaces the value of every field whose name is one of the 33 names of `REDACTED_FIELDS` of `server/src/logger.mjs`, so that no token, no key, no password, no connection string and no payload reaches a log line.

| Level | Lines that need an action |
|---|---|
| `error` | a failed refresh of a twin or of an offer after a commit, a failed audit write, a failed write of an attempt of the sender, and a failed run of the worker |
| `warn` | `The receiver resolution uses the address list of a local test deployment.`, which a production deployment never writes (decision D81, A fixed address list in the local deployment only) |

## The routine tasks

- **A notification that did not reach its receiver.** `EP-NOTIFICATIONS-SENT` lists the sent records with their outcome. The sender repeats a failed transport up to `NOTIFICATION_MAX_ATTEMPTS` times (decision D49, The retry of a failed transport) [waits for the owner]. A record with the outcome `transport_failed` or `receiver_unresolved` is set back to `pending` with `EP-NOTIFICATION-RETRY`. A record with the outcome `no_asset` or `contract_refused` is the record of a receiver without a notification asset or with a refused contract, which meets the duty to send (section 4.3 item 3 of the proposal).
- **A failed refresh after a commit.** An answer with `exposure` equal to `{ "refreshed": false, "cause": "<text>" }` means that the step stands and that the twin or an offer is not up to date. The operator system repeats the refresh with `EP-TWIN` for a passport or with `EP-MODEL-TWIN` for a battery model (decision D23, The exposure after the commit).
- **A stored setting of the role `refserver_app`.** The migration or the start stops and names the command `npm run create-role`. The administrator runs the command and then repeats the migration or the start.
- **A suspected disclosure of the data plane key.** The administrator replaces the data plane key in three steps (decision D95, The replacement of the data plane key; decision D41, Authentication without an identity provider):
  1. The administrator sets the new value of `DATA_PLANE_KEY`, 32 characters or more, in the configuration of the server.
  2. The administrator restarts the server. The start runs `publishAllOffers` of `server/src/connector/offerPublisher.mjs`, which publishes every offer of the deployment again with the new key in its data address: the notification asset, the access map offers, the offers of every passport and the offer of every open provider contract. The start writes the line `The offers of the deployment were published.` with the four counts. A failed publication stops the start with the line `The reference server did not start.`, and the administrator removes the cause and starts the server again.
  3. The administrator checks one partner read through the connector, for example a read of the access map of a battery model with `EP-ACCESS-MAP`, which answers 200.
## The local test deployment

`tck/docker-compose.yml` starts three deployments for the three participants of the conformance test kit, with the images and the local test values of `tck/.env`, which git ignores; `tck/.env.example` names every variable with a placeholder. The commands at the repository root are `docker compose -f tck/docker-compose.yml --env-file tck/.env up -d --wait` and `docker compose -f tck/docker-compose.yml --env-file tck/.env down -v`. `tck/README.md` states the commands of the test kit on the deployment and the images with their licences.

## NOTICE

This work is licensed under the [CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/legalcode).

- SPDX-License-Identifier: CC-BY-4.0
- SPDX-FileCopyrightText: 2026 Ichnos Protocol Pte. Ltd.
- SPDX-FileCopyrightText: 2026 Contributors to the Eclipse Foundation
- Source URL: https://github.com/Ichnos-Protocol/battery-passport-after-first-life/blob/main/docs/operations-view.md
