# Administrator guide of the reference server

This guide states what the administrator of a deployment of the reference server prepares, configures and watches. Process requirement PrR-CXD-022 (Administrator guide for the notification asset and its policies) requires this guide, and TRG 1.06 of the Tractus-X Release Guidelines (TRG) names the guide. The implementation specification [implementation_plan.md](../architecture/implementation_plan.md), version 15, holds every rule in full, and each paragraph below names the section of the specification that states the rule.

These abbreviations recur: BPNL means the Business Partner Number of a legal entity, EDC means the Eclipse Dataspace Connector of Tractus-X, DSP means the Dataspace Protocol, DID means a decentralised identifier, HTTP means the Hypertext Transfer Protocol, JSON means the JavaScript Object Notation, SQL means the Structured Query Language, SQLSTATE means the five-character error code of PostgreSQL, and OAuth2 means the authorisation framework OAuth 2.0.

## 1. The database of its own

The reference server needs a PostgreSQL 17 database of its own. The database holds the schema of the reference server and no table of another application. The migration file `003_policies.sql` revokes the privilege `TEMPORARY` of the database from the group PUBLIC, and the revocation changes the database for every role that is neither a superuser nor the owner of the database (decision D60, A fixed search path for every function, no temporary table for the application role, and a database of its own). The role of the migrations owns the database, or the administrator revokes the privilege `TEMPORARY` of the database from PUBLIC before the first migration.

The administrator prepares the database with two commands of the folder `server/`, in this order:

1. `npm run create-role` creates the login role `refserver_app`, removes every stored setting of the role and sets the password of the role. The command reads `DATABASE_MIGRATION_URL` and `APP_ROLE_PASSWORD` from the environment.
2. `npm run migrate` applies the four migration files of `server/src/db/migrations/` to the schema of `DATABASE_SCHEMA`. The command reads `DATABASE_MIGRATION_URL` and `DATABASE_SCHEMA`. A second run applies no file.

The administrator runs `npm run create-role` once per database cluster before the first migration, and again when the migration or the start of the server reports a stored setting of the role `refserver_app` (section 9.2.8 of the specification).

## 2. The two database roles

The database knows two roles (decision D24, Two database roles and row-level security; section 9.2.8 of the specification):

| Role | Connection string | Use |
|---|---|---|
| The role of the migrations | `DATABASE_MIGRATION_URL` | owns the schema and its tables; only the two commands of section 1 connect as this role, and no module of the server reads the variable |
| `refserver_app` | `DATABASE_URL` | the login role of the server, created `NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS`; the role owns no table, holds no privilege `DELETE`, holds the privilege `UPDATE` by column only, and cannot create a role, a table or a temporary table |

The role of the migrations is neither a superuser nor a role with the attribute `BYPASSRLS`. The twelve row-level security policies apply to the owner as well, because the migrations force the row-level security, and the four migration files read and write no record of a table with a policy.

## 3. The powers that PostgreSQL leaves to the role refserver_app

PostgreSQL 17 cannot revoke four powers of a role without ownership. Each power concerns the availability of the server and no rule of a passport (D24).

| Power of the role `refserver_app` | Effect | Action of the administrator |
|---|---|---|
| The role changes its own password with `ALTER ROLE` | the server loses its connection at the next login | the administrator sets the password again with `npm run create-role` |
| The role stores settings for its own later connections, for every database with `ALTER ROLE refserver_app SET ...` and for one database with `ALTER ROLE refserver_app IN DATABASE <database> SET ...` | `003_policies.sql` and the start of the server stop when the catalogue `pg_db_role_setting` holds a setting of the role; the connection options of the pool take precedence over a stored setting, and every transaction names its isolation level | the administrator runs `npm run create-role`, which removes the settings of both forms, and then repeats the migration or the start |
| The role takes an advisory lock, the lock of `createAppRole` included | the command of the administrator waits for the lock | the administrator ends the session of the role with `pg_terminate_backend` |
| The role chooses the value of an identity column with `INSERT ... OVERRIDING SYSTEM VALUE` | one later insert fails once with the SQLSTATE `23505` on the primary key, after which the sequence has passed the value | no action: the specification accepts the residual effect |

## 4. The configuration

`loadConfig` of `server/src/config.mjs` reads the variables of the table and no other variable (section 9.6 of the specification). A missing required variable or a malformed value stops the start, and the error names every such variable. A variable whose value is the empty text counts as absent.

| Variable | Required | Default | Meaning |
|---|---|---|---|
| `OWN_BPNL` | yes | none | the Business Partner Number of the legal entity of the deployment |
| `OWN_LEGAL_NAME` | yes | none | the legal name of the company, 1 to 300 characters |
| `OWN_LEGAL_NAME_LANGUAGE` | no | `en` | the language code of the legal name, two lower-case letters |
| `OWN_ADDRESS` | yes | none | a JSON object that validates against the element AddressInformation of the stored nameplate schema |
| `OWN_OPERATOR_IDENTIFIER` | no | none | the operator identifier of the company, 1 to 200 characters |
| `DATABASE_URL` | yes | none | the PostgreSQL connection string of the role `refserver_app`, with the scheme `postgres:` or `postgresql:` |
| `DATABASE_SCHEMA` | no | `public` | the schema of the tables |
| `DATABASE_POOL_SIZE` | no | `10` | the size of the pool, an integer from 4 to 100 |
| `PORT` | no | `8080` | the port of the HTTP server |
| `PUBLIC_BASE_URL` | yes | none | the address under which the own data plane reaches the server; the address must be reachable only by the own data plane (decision D41, Authentication without an identity provider) |
| `BINDING` | yes | none | `memory` or `connector`; a production deployment uses `connector` |
| `RECEIVER_RESOLUTION` | no | `discovery` | `discovery` or `address-list`; section 7 of this guide states the production value |
| `RECEIVER_ADDRESS_LIST` | when `RECEIVER_RESOLUTION=address-list` | none | a JSON object from a Business Partner Number to `{ connectorUrl, did }`, for a local test deployment only |
| `OPERATOR_TOKEN_SECRET` | yes | none | the key of the operator tokens, 32 characters or more |
| `DATA_PLANE_KEY` | yes | none | the key that the provider data plane presents, 32 characters or more, one key per deployment |
| `DATA_PLANE_KEY_HEADER` | no | `x-api-key` | the name of the header that carries the data plane key |
| `PARTNER_BPN_HEADER` | no | `Edc-Bpn` | the name of the header in which the provider data plane passes the Business Partner Number of the consumer |
| `ACCESS_REGIME` | yes | none | `before-act` or `after-act`, the access rule of section 2.2 of the proposal (decision D29, The access regime and the admitted roles) |
| `PASSPORT_ENDED_DELAY_SECONDS` | no | `5` | the delay of PassportEnded after the record of the end (decision D1, The delay of the end notice), 0 to 86400 |
| `OUTBOX_INTERVAL_MILLISECONDS` | no | `1000` | the pause of the worker between two runs, 10 to 3600000 |
| `NOTIFICATION_MAX_ATTEMPTS` | no | `5` | the number of attempts of a failed transport (decision D49, The retry of a failed transport) [waits for the owner], 1 to 20 |
| `NOTIFICATION_RETRY_SECONDS` | no | `60` | the base of the retry delay of D49 [waits for the owner], 1 to 86400 |
| `NOTIFICATION_ALLOWED_BPNLS` | no | none | a JSON list of the Business Partner Numbers that the access policy of the notification asset admits; without a value the asset admits every participant (decision D47, The access to the notification asset) [waits for the owner] |
| `PASSPORT_SERVICE_PROVIDER_BPNL` | no | none | the passport service provider to which the deployment sends PassportEnded after the record of the end of a passport (decision D34, The passport service provider as a receiver) [waits for the owner] |
| `CONNECTOR_DATA_PLANE_PUBLIC_URL` | when `BINDING=connector` | `http://data-plane.memory.invalid/api/public` | the public address of the own data plane, which the submodel descriptors carry |
| `CONNECTOR_DSP_URL` | when `BINDING=connector` | `http://control-plane.memory.invalid/api/v1/dsp` | the DSP address of the own connector, which the submodel descriptors carry |
| `EDC_MANAGEMENT_URL`, `EDC_MANAGEMENT_API_KEY` | when `BINDING=connector` | none | the management API of the own connector and its key of 32 characters or more |
| `EDC_MANAGEMENT_API_KEY_HEADER` | no | `x-api-key` | the header of the key of the management API |
| `DTR_URL` | when `BINDING=connector` | none | the address of the own Digital Twin Registry with the path prefix `/api/v3` |
| `LOG_LEVEL` | no | `info` | `error`, `warn`, `info` or `debug` |

The two commands of section 1 read three further variables, which `loadConfig` does not read: `DATABASE_MIGRATION_URL`, `DATABASE_SCHEMA` and `APP_ROLE_PASSWORD`. The administrator keeps every key, every password and every connection string in the secret store of the deployment and fills the variables of the process from that store; no file of the repository holds a value.

The administrator issues an operator token with `npm run sign-token -- <sub> <bpnl> [<seconds>]` in the folder `server/`. The command reads `OPERATOR_TOKEN_SECRET`. The claim `sub` names a system or a role of the operator and never a person, and a token is valid for 3600 seconds or less (section 9.2.3 of the specification).

## 5. The six offers of the connector

The offer publisher `server/src/connector/offerPublisher.mjs` registers the offers of the table through the management API of the own connector (section 10.5 of the specification). The administrator registers no offer by hand.

| Offer | Asset id | `dct:type` | `cx-common:version` | Path behind the data plane | Access policy (`BusinessPartnerNumber` with the operator `isAnyOf`) |
|---|---|---|---|---|---|
| The lifecycle notification API | `asset-lifecycle-notification-1.0` | `cx-taxo:BatteryPassLifecycleNotificationAPI` | `1.0` | `/api/lifecycle-notifications` | the Business Partner Numbers of `NOTIFICATION_ALLOWED_BPNLS`, or every participant without a value (D47) [waits for the owner] |
| The lifecycle submodel of a passport | `lifecycle-<passport id>` | `cx-taxo:BatteryPass` | `1.0` | `/api/passports/<passport id>/submodels/lifecycle` | the Business Partner Numbers of the open access records of the aspect key `lifecycle` |
| The successors submodel of a passport | `successors-<passport id>` | `cx-taxo:BatteryPass` | `1.0` | `/api/passports/<passport id>/submodels/successors` | the Business Partner Numbers of the open access records of the aspect key `successors` |
| Each stored payload of a passport | `<aspect key>-<passport id>` | `cx-taxo:BatteryPass` | `1.0` | `/api/passports/<passport id>/submodels/<aspect key>` | every participant when the access map admits a partner without an access record (decision D3, The access map and the whole aspect) [waits for the owner]; otherwise the Business Partner Numbers of the open access records of the aspect key |
| The access map of a battery model | `access-map-<battery model id>` | `cx-taxo:BatteryPass` | `1.0` | `/api/battery-models/<battery model id>/submodels/access-map` | every participant |
| The individual battery information of a provider contract | `battery-information-<contract id>` | `cx-taxo:BatteryPass` | `1.0` | `/api/issuer-contracts/<contract id>/battery-information` | the one Business Partner Number of the issuer, while the contract is open |

- **The semantic identifier.** Every submodel offer carries the property `aas-semantics:semanticId` with the semantic identifier of its aspect key, as CX-0160 (Battery Passport) section 4.1 states. The notification asset carries no semantic identifier. The battery information offer also carries the property `passportIdentifier`.
- **The data address.** Every offer has the data address of the type `HttpData` with the `baseUrl` equal to `PUBLIC_BASE_URL` followed by the path of the table, `proxyPath`, `proxyMethod` and `proxyBody` set to `true`, `proxyQueryParams` set to `false`, and the static header `header:<DATA_PLANE_KEY_HEADER>` with the value of `DATA_PLANE_KEY`. The provider data plane appends the path of the consumer (the operation name of a notification, or the suffix `/submodel` of a submodel) and sets the header `PARTNER_BPN_HEADER` itself (`server/src/connector/edcOfferStore.mjs`).
- **The usage policy.** Every offer carries one usage policy with the constraint `FrameworkAgreement` with the operator `eq` and the value `DataExchangeGovernance:1.0`, and the constraint `UsagePurpose` with the operator `isAnyOf` and the value `cx.circular.dpp:1`, in one `and` conjunction (section 9.2.5 of the specification). Section 4.3 item 1 of the proposal names the usage purpose `cx.circular.dpp:1` for the notification asset and, once CX-0152 (Policy Constraints for Data Exchange) registers the purpose, the proposed usage purpose `cx.circular.dpp.lifecycle:1`. The offer publisher adds none of the proposed usage purposes of Table 2.2 of the proposal, because CX-0152 has not registered them.
- **An empty access list.** An access list without an entry registers the asset without policies and without a contract definition, so no participant sees an offer of the asset.
- **The end of a passport.** After the end of a passport the offer publisher withdraws the offers of the ten stored aspect keys and keeps the offers of the lifecycle submodel and of the successors submodel (decision D33, The offers of an ended passport) [waits for the owner].

## 6. The Digital Twin Registry in production

The local test deployment of `tck/docker-compose.yml` runs the Digital Twin Registry 0.13.0 with OAuth2 switched off, through the chart value `registry.authentication` `false` (decision D77, OAuth2 off in the local registry). A production deployment keeps OAuth2 switched on, which is the default of the registry 0.13.0.

The reference server reaches the registry without a credential, and the configuration of section 4 holds no credential of the registry (decision D78, No credential of the registry in the server) [waits for the owner]. A production registry with OAuth2 therefore refuses the requests of the server, and a production deployment needs a client of the registry with an OAuth2 token request, which version 15 of the specification does not specify [waits for the owner].

## 7. The receiver resolution in production

A production deployment uses `RECEIVER_RESOLUTION=discovery`, the default (decision D81, A fixed address list in the local deployment only). The resolver then asks the connector discovery of the own connector, `POST <EDC_MANAGEMENT_URL>/v3/connectordiscovery/connectors`, and the own connector resolves the Business Partner Number of a receiver to the DID and to the DSP address of the receiver's connector with its own credential (decision D75, The receiver resolution through the own connector).

The value `address-list` serves the local test deployment only. `loadConfig` refuses an entry of `RECEIVER_ADDRESS_LIST` whose host is not a name without a dot, `localhost` or a loopback address, and the server writes the line `The receiver resolution uses the address list of a local test deployment.` at the level `warn` at the start.

## 8. The threats and their bounds

### 8.1 The partner authentication (D41)

Every caller that reaches the port of the server and holds the data plane key can claim any Business Partner Number in the header `PARTNER_BPN_HEADER`. The administrator bounds the threat with these duties:

1. The address `PUBLIC_BASE_URL` is reachable only by the own data plane.
2. The data plane overwrites a header of the name `PARTNER_BPN_HEADER` that a consumer sends. The test `tck/connectorHeader.test.mjs` shows the replacement for Tractus-X EDC 0.13.0.
3. Each deployment has its own data plane key of 32 characters or more, which the administrator replaces after a suspected disclosure.
4. The server compares the digests of the two keys in constant time, and the administrator needs no action for this part.
5. A holder of `OPERATOR_TOKEN_SECRET` can sign an operator token, so the secret stays with the administrator of the deployment.

### 8.2 The replacement of the data plane key (D95)

The data address of every offer holds the data plane key as the static header `header:<DATA_PLANE_KEY_HEADER>`, and the server accepts only the key of its configuration. The administrator replaces the key after a suspected disclosure in three steps (decision D95, The replacement of the data plane key):

1. The administrator sets the new value of `DATA_PLANE_KEY`, 32 characters or more, in the configuration of the server, from the secret store of the deployment.
2. The administrator restarts the server. The start runs `publishAllOffers` of `server/src/connector/offerPublisher.mjs`, which publishes every offer of section 5 again with the new key: the notification asset, the access map offer of every battery model with an access map, the offers of every passport, and the offer of every provider contract without an end. A failed publication stops the start before the port opens, and the administrator removes the cause and starts the server again.
3. The administrator checks one partner read through the connector, for example a read of the access map of a battery model, which answers 200.

The start registers no twin again, because a submodel descriptor holds the address of the own data plane and no key.

### 8.3 The access to the notification asset (D47) [waits for the owner]

A participant that knows a passport identifier can report the waste status of the passport, which no later step reverts, and can then report its end. The bound has three parts. The administrator of a data provider can limit the notification asset to its business partners with `NOTIFICATION_ALLOWED_BPNLS`. Every applied notification is stored with its sender, its content and its time and is never changed. The receiver guard of decision D7 (The receiver guard) ties the sender of the header to the participant that negotiated the contract. The open default and the absence of a step that reverts a waste status are chosen by the specification, and the owner has not decided [waits for the owner].

### 8.4 The database role (D24)

A defect of the server, or an injected statement, acts with the privileges of the role `refserver_app`. The role cannot disable a trigger, change a policy, delete a record or replace a table inside a trigger function. The role sets the two transaction settings `app.acting_bpnl` and `app.today` itself, so the policies protect against a defect of the server code and do not protect against a party that holds the password of the role. The administrator therefore keeps the password of `refserver_app` only in the secret store of the deployment and in the variable `DATABASE_URL` of the server process. The logger writes no connection string, the server offers no endpoint that takes SQL text, and every statement of the server passes its values as parameters.

## NOTICE

This work is licensed under the [CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/legalcode).

- SPDX-License-Identifier: CC-BY-4.0
- SPDX-FileCopyrightText: 2026 Ichnos Protocol Pte. Ltd.
- SPDX-FileCopyrightText: 2026 Contributors to the Eclipse Foundation
- Source URL: https://github.com/Ichnos-Protocol/battery-passport-after-first-life/blob/main/docs/admin/README.md
