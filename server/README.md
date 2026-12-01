# Reference server

This folder holds the reference server of the lifecycle interfaces of the proposal CX-0160-4 (Battery Passport after the First Passport): Node.js 24, Express 5 and PostgreSQL 17, written as ES modules. The implementation specification `docs/architecture/implementation_plan.md` states every module, and the architecture documentation `docs/architecture/README.md` describes the building blocks.

The table states what the folder holds after phases P1 (the contract) to P7 (the connector binding) of the implementation specification.

| Path | Content |
|---|---|
| `package.json`, `package-lock.json` | The package file of the reference server, with the scripts `test`, `migrate`, `create-role`, `sign-token` and `start`, and the lock file, which pins each package to one release |
| `Dockerfile` | The image of the reference server, built with the repository root as the build context |
| `src/index.mjs`, `src/app.mjs` | The composition root, the only module that reads `process.env`, and the factory of the Express application with its outbox worker |
| `src/config.mjs`, `src/logger.mjs`, `src/identifiers.mjs` | The configuration reader of the 31 variables, the logger with its fixed list of redacted field names, and the identifier patterns and conversions |
| `src/routes/` | The routes of the four receiving endpoints of the lifecycle notification API, of the submodel endpoints, of the operator endpoints and of the health check, and the error handler |
| `src/access/` | The authentication of a partner request and of an operator request, the nine capabilities, the policy, the access records and the command `npm run sign-token` |
| `src/dataset/` | The lifecycle executor, the catalogue of the operations and of the status values, the refusals, the governed elements and the repositories of the passports and of the own company |
| `src/submodels/` | The submodel service, the access map service and the subset of JSONPath (the query language for JSON of RFC 9535) |
| `src/connector/` | The message header, the notification plan, the sender, the puller, the offer publisher with its policy builder, the exposure after a commit, the sharing of individual battery information, and the memory and Tractus-X EDC (Eclipse Dataspace Connector) 0.13.0 implementations of the transport, of the offer store and of the receiver resolver |
| `src/twins/` | The shell descriptors of the PartType twin and of the PartInstance twin, and the memory and Digital Twin Registry implementations of the twin registry |
| `src/audit/` | The audit trail of the write decisions and its queue |
| `src/background/outboxWorker.mjs` | The worker that sends the pending notifications, pulls the pending battery information and writes the queued audit records |
| `src/validation/` | The validator of the request bodies and of the notification messages, and the one compiler of the aspect schemas in the draft-04 dialect of JSON Schema |
| `src/db/` | The migration runner with the command `npm run migrate`, the role creation with the command `npm run create-role`, the pool, the transaction helper, the health check and the four migration files of `src/db/migrations/` (18 tables and 12 row-level security policies) |
| `schemas/` | The eleven schema files of the request bodies of the operator endpoints |
| `test/` | The 34 test files of section 14.2 of the implementation specification, the test database module `test/support/database.mjs` and the fixtures of `test/fixtures/` |

The database tests need a PostgreSQL 17 database and the two variables `TEST_DATABASE_URL` and `TEST_APP_ROLE_PASSWORD`, which `INSTALL.md` describes. Run every test in this folder:

```bash
npm ci
npm test
```

`INSTALL.md` states the preparation of the database of a deployment, and `docs/admin/README.md` states the configuration and the offers of a deployment.

## NOTICE

This work is licensed under the [CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/legalcode).

- SPDX-License-Identifier: CC-BY-4.0
- SPDX-FileCopyrightText: 2026 Ichnos Protocol Pte. Ltd.
- SPDX-FileCopyrightText: 2026 Contributors to the Eclipse Foundation
- Source URL: https://github.com/Ichnos-Protocol/battery-passport-after-first-life/blob/main/server/README.md
