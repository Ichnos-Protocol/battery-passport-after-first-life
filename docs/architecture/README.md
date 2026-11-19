# Architecture of the lifecycle notification API and its reference server

This document holds the architecture documentation of the lifecycle notification application programming interface (API) and of its reference server in the twelve sections of the arc42 template. Process requirement PrR-CXD-021 (Arc42 architecture documentation of the lifecycle notification API) requires this document, and TRG 1.05 of the Tractus-X Release Guidelines (TRG) names the template. The implementation specification [implementation_plan.md](implementation_plan.md), version 15, holds every design rule in full. This document summarises the rules and names the section of the specification that states each rule.

The battery passport is the electronic record of Article 77 of Regulation (EU) 2023/1542. The proposal is the document [CX-0160-4 Battery Passport after the First Passport](../proposal/CX-0160-4_Battery_passport_after_the_first_passport.md), draft 0.8 of 2026-11-19. These abbreviations recur: BPNL means the Business Partner Number of a legal entity, EDC means the Eclipse Dataspace Connector of Tractus-X, DSP means the Dataspace Protocol, DID means a decentralised identifier, HTTP means the Hypertext Transfer Protocol, JSON means the JavaScript Object Notation, SQL means the Structured Query Language, and UTC means the Coordinated Universal Time.

## 1. Introduction and goals

### 1.1 The task

The reference server implements the interfaces that the proposal defines for the life of a battery after its first passport: the four lifecycle notifications NewPassportIssued, BatteryRepaired, BatteryBecameWaste and PassportEnded, the lifecycle steps of a passport, the three proposed aspect models and the sharing of individual battery information with the original issuer under a contract. Section 3.1 of the specification states the scope, and section 3.2 states what the reference server does not build.

### 1.2 The requirements

The requirements registry of `requirements/` is the only source of truth of this repository. The reference server implements 56 system requirements and 71 software requirements of the registry (sections 5.1 and 5.2 of the specification), and the repository meets the 18 process requirements of section 5.3. The field `implementation` of each software requirement in `requirements/SWE.1-Software_Requirements_Analysis/software_requirements.json` names the state of the code and the files that implement the requirement: 65 software requirements are implemented, 6 software requirements are implemented in part, and 31 software requirements are not built, each with the reason of decision D44 (The scope of the reference server).

### 1.3 The quality goals

| Priority | Quality goal | Measure |
|---|---|---|
| 1 | Correctness against the proposal: every conformity assessment criterion of Annex A of the proposal has one test | the sixteen files `tck/CAC-001.tck.mjs` to `tck/CAC-016.tck.mjs` pass on the in-process binding and on the connector binding (section 15 items 6 and 7 of the specification) |
| 2 | Integrity of the passport records: the database refuses every write that a lifecycle rule forbids, also under a defect of the server code | the database rule tests `server/test/databaseRules.integration.test.mjs` |
| 3 | Traceability: each requirement names its file and its test | `node scripts/requirements-check.mjs` reports 0 problems |
| 4 | Conformance with the Tractus-X conventions | the checks of section 15 item 1 of the specification report 0 problems |

### 1.4 The stakeholders

| Stakeholder | Expectation |
|---|---|
| A member of the Catena-X Digital Product Passport Expert Group | reads the OpenAPI file and the three models beside the proposal |
| An implementer of the proposal in another application | runs the conformance test kit against the reference server and then against the other application |
| A Conformity Assessment Body | reads one test per criterion of Annex A of the proposal |
| A maintainer of Eclipse Tractus-X | checks the conventions of the Tractus-X Release Guidelines |
| The owner of this repository | traces each requirement to its file and its test |

## 2. Constraints

### 2.1 Technical constraints

- The reference server runs on Node.js 24 with Express 5 and the PostgreSQL client `pg` 8, and every module is an ES module (section 9.8 of the specification).
- The reference server runs on a PostgreSQL 17 database of its own, which holds the schema of the reference server and no table of another application, because the migration revokes the privilege to create temporary tables from the group PUBLIC of the database (decision D60, A fixed search path for every function, no temporary table for the application role, and a database of its own).
- The reference server reaches the dataspace only through its own Tractus-X EDC 0.13.0 connector and its own Digital Twin Registry (DTR). The server holds no credential of the dataspace (decision D75, The receiver resolution through the own connector).
- Every tool of the repository runs in a container of a public image, and nothing is installed on the machine (decision D52, The tools in containers).

### 2.2 Organisational constraints

- The requirements registry decides every question, and a change starts in the registry (`CLAUDE.md` of the repository root).
- Code carries the licence Apache-2.0, and documentation, models and other non-code content carry the licence CC-BY-4.0 (TRG 7.02 and TRG 7.07).
- No file names a private repository, a person outside the published author, a private host or a secret (`scripts/check-private-references.mjs`).

### 2.3 Conventions

- The OpenAPI file is `docs/api/openAPI.yaml` (TRG 1.08), and the three proposed aspect models follow the folder layout of the Tractus-X semantic model repository.
- Every notification follows the Industry Core notification format of CX-0151 (Industry Core: Basics): one HTTP POST operation per notification, the MessageHeader 3.0.0 and a content part.
- Commit messages follow the Conventional Commits format.

## 3. Context and scope

### 3.1 The business context

| Participant | Role towards the reference server |
|---|---|
| The data provider of a passport | holds the passport, applies the lifecycle steps that a notification reports and offers the submodels of the passport |
| The second-life operator | issues a new passport after preparation for re-use, preparation for repurposing, repurposing or remanufacturing, and sends NewPassportIssued to the data provider of each original passport |
| The repairer | sends BatteryRepaired to the data provider of the passport |
| The waste receiver | sends BatteryBecameWaste to the data provider of the passport and to the named successor |
| The recycler | sends PassportEnded to the receivers of Table 4.3 of the proposal |
| The original issuer of a passport | receives NewPassportIssued, may add a forward link, and pulls individual battery information under a contract (use cases LC-1 and LC-5b of the proposal) |
| The passport service provider | receives PassportEnded from the data provider when `PASSPORT_SERVICE_PROVIDER_BPNL` names a provider (decision D34, The passport service provider as a receiver) [waits for the owner] |
| The operator system of a company | calls the operator endpoints of section 9.3 of the specification with a signed operator token |

One deployment of the reference server serves one company (decision D6, One deployment, one company, one writer). The same server code acts as the data provider, the second-life operator, the repairer, the waste receiver and the recycler, depending on the company that operates the deployment.

### 3.2 The technical context

| Neighbour | Interface | Direction |
|---|---|---|
| The provider data plane of the own connector | the receiving endpoints and the submodel endpoints of the server below `PUBLIC_BASE_URL`, with the data plane key and the consumer's Business Partner Number in two headers (decision D41, Authentication without an identity provider) | inbound |
| The management API of the own connector | the assets, the policies, the contract definitions, the catalog requests, the negotiations, the transfers and the connector discovery of Tractus-X EDC 0.13.0 | outbound |
| The consumer data plane of the own connector | the transfer of a notification and the pull of individual battery information | outbound |
| The own Digital Twin Registry | the registration of the PartType twin of a battery model and of the PartInstance twin of a passport (section 9.2.6 of the specification) | outbound |
| The PostgreSQL database of the deployment | the 18 tables of the four migration files, read and written as the role `refserver_app` | outbound |
| The operator system | the operator endpoints below `/api` with the header `Authorization: Bearer <token>` | inbound |

The reference server contains no connector, no Digital Twin Registry, no wallet and no user interface (section 3.2 of the specification).

## 4. Solution strategy

| Problem | Solution | Decision |
|---|---|---|
| One writer per passport | one deployment serves one company, and row-level security policies of the database show a transaction only the passports of the acting company | D6 (One deployment, one company, one writer), D24 (Two database roles and row-level security) |
| A notification of a step that a failed commit undoes | the step writes its notifications as pending records in its own transaction, and the worker sends each record after the commit | D22 (The outbox) |
| A failed registration of a twin or of an offer | the twin and the offers are refreshed after the commit, and a failed refresh is answered in the field `exposure` and repeated through `EP-TWIN` or `EP-MODEL-TWIN` | D23 (The exposure after the commit) |
| Authentication without an identity provider | the data plane key authenticates a partner request, and an operator token of the deployment authenticates an operator request | D41 (Authentication without an identity provider) |
| One test code for two environments | the sixteen conformance test files run against an in-process binding and against a connector binding behind one contract | D43 (One test code and two bindings) |
| The payloads of the eight models of CX-0160-3 | the data provider supplies each payload, and the server validates the four payloads whose schema `sources/IDTA/` stores | D28 (Supplied payloads) |
| The access group of each field | the access map of the battery model names the access group of every field, and an aspect is served whole or not at all | D3 (The access map and the whole aspect) [waits for the owner] |

## 5. Building block view

### 5.1 Level 1: the architecture elements

The architecture record `requirements/SYS.3-System_Architectural_Design/architecture.json` names ten elements. The reference server holds nine elements, and the connector of each company is the tenth element.

| Element | Modules of the reference server |
|---|---|
| EL-BACKEND (the HTTP API) | `server/src/index.mjs`, `server/src/app.mjs`, `server/src/config.mjs`, `server/src/logger.mjs`, `server/src/identifiers.mjs`, `server/src/routes/` |
| EL-ACCESS (the access control) | `server/src/access/` |
| EL-DATASET (the battery passport dataset) | `server/src/dataset/` |
| EL-SUBMODELS (the submodel service) | `server/src/submodels/` |
| EL-CXCLIENT (the connector client) | `server/src/connector/` |
| EL-BGWORK (the background work) | `server/src/background/outboxWorker.mjs` |
| EL-TWINS (the twin registration) | `server/src/twins/` |
| EL-AUDIT (the audit trail) | `server/src/audit/` |
| EL-RDB (the relational database) | `server/src/db/` with the four migration files of `server/src/db/migrations/` |
| EL-CONNECTOR (the connector) | the Tractus-X EDC 0.13.0 connector of each company, outside the reference server |

### 5.2 Level 2: the modules and their contracts

- **The composition root** `server/src/index.mjs` is the only module of the server that reads `process.env`. The module reads the configuration, checks the four migration files and the stored settings of the role `refserver_app`, creates the pool, the clock, the logger and the implementations of the four contracts below, and starts the HTTP server and the worker (section 9.2.1 of the specification).
- **The lifecycle executor** `server/src/dataset/lifecycleService.mjs` holds every lifecycle step: the first passport, the new passport after one of the four lineage operations, the forward link, the repair entry, the waste status, the end of the passport and the successor's authorisation. The catalogue `server/src/dataset/lifecycleCatalogue.mjs` holds the four operations, the four lineage operations and the five status values (section 9.2.2).
- **The access control** `server/src/access/` authenticates a request, grants the nine capabilities of `server/src/access/capabilities.mjs` and holds the access records of a passport (section 9.2.3).
- **The submodel service** `server/src/submodels/` serves the payload of each aspect key and holds the access map of a battery model (section 9.2.4).
- **The connector client** `server/src/connector/` builds the notification plan and the message header, sends the notifications, publishes the offers of section 10.5 and pulls individual battery information (section 9.2.5).
- **The twin registration** `server/src/twins/` builds the shell descriptors of the PartType twin and of the PartInstance twin (section 9.2.6).
- **The audit trail** `server/src/audit/` writes one record per write decision on a passport, with the authorisation that the decision relied on (section 9.2.7).
- **The database access** `server/src/db/` holds the migration runner, the role creation, the pool, the transaction helper and the health check (section 9.2.8).

Four contracts separate the server from its environment, and each contract has a memory implementation and a connector implementation. The column "Test" names the test that runs each implementation:

| Contract | Memory implementation | Connector implementation | Test |
|---|---|---|---|
| The transport | `server/src/connector/memoryTransport.mjs` | `server/src/connector/edcTransport.mjs` | `server/test/transportContract.test.mjs` runs one test code against both implementations |
| The offer store | `server/src/connector/memoryOfferStore.mjs` | `server/src/connector/edcOfferStore.mjs` | `server/test/offerPublisher.integration.test.mjs` runs the memory implementation, and the connector binding of `tck/lib/connectorBinding.mjs` runs the connector implementation |
| The receiver resolver | `server/src/connector/memoryReceiverResolver.mjs` | `server/src/connector/connectorDiscoveryResolver.mjs` and, for the local test deployment only, `server/src/connector/addressListResolver.mjs` | `server/test/receiverResolverContract.test.mjs` runs one test code against the three implementations |
| The twin registry | `server/src/twins/memoryTwinRegistry.mjs` | `server/src/twins/dtrTwinRegistry.mjs` | `server/test/twinRegistryContract.test.mjs` runs one test code against both implementations |

## 6. Runtime view

### 6.1 A new passport and the notice to the original issuer

1. The operator system of the second-life operator calls `EP-ISSUE-NEW-PASSPORT` with the predecessors, the operation and the four performance values of the treated battery.
2. The lifecycle executor checks the admission rule of the operation against the status and the purpose of each predecessor, stores the new passport with its lineage links, and writes one pending NewPassportIssued per predecessor link in the same transaction.
3. After the commit, the route registers the PartInstance twin of the new passport and publishes its offers.
4. The worker sends each pending notification: the receiver resolver finds the connector of the receiver, and the transport negotiates the contract for the receiver's notification asset and posts the message through the data plane.
5. The receiving server of the original issuer runs the ten checks of section 10.4 of the specification, stores the received record and answers 200 with the outcome `applied`.
6. The original issuer may then add a forward link with `EP-FORWARD-LINK`.

### 6.2 The waste status

The waste receiver reports the waste status with `EP-REPORT-WASTE`. The worker sends BatteryBecameWaste to the data provider of the passport and to the named successor. The data provider sets the status `waste` with the successor, the successor's role and the date on the existing passport, closes the open responsibility interval, opens the successor's interval and opens the successor's access record for the lifecycle submodel (decision D17, The named waste successor).

### 6.3 The end of the passport

The recycler reports the recycling with `EP-REPORT-RECYCLING`. The worker sends PassportEnded 5 seconds after the record to the receivers of Table 4.3 of the proposal (decision D1, The delay of the end notice). The data provider records the recycling date and the recycler, withdraws the offers of the ten stored aspect keys and keeps the offers of the lifecycle submodel and of the successors submodel (decision D33, The offers of an ended passport) [waits for the owner].

### 6.4 The sharing of individual battery information

The provider of the information records a provider contract with `EP-PROVIDER-CONTRACT`, and the route publishes the battery information offer for the one Business Partner Number of the issuer. The original issuer records an issuer contract with `EP-ISSUER-CONTRACT`. The worker of the issuer negotiates the contract, pulls the payload of the aspect key `product-condition`, validates the payload and stores the payload in a received record, and never in a passport (decision D38, The sharing of individual battery information).

## 7. Deployment view

### 7.1 A deployment of one company

| Node | Content |
|---|---|
| The reference server | one Node.js 24 process, built from `server/Dockerfile`, that listens on `PORT` |
| The database | a PostgreSQL 17 database of its own with the schema of the four migration files |
| The connector | the Tractus-X EDC 0.13.0 control plane and data plane of the company, with the secret store and the identity of the company |
| The Digital Twin Registry | the Tractus-X Digital Twin Registry 0.13.0 of the company |

The administrator guide [docs/admin/README.md](../admin/README.md) states the preparation of the database, the configuration and the offers. The operations view [docs/operations-view.md](../operations-view.md) states the start, the health check and the routine tasks.

### 7.2 The local test deployment

`tck/docker-compose.yml` starts three deployments of the reference server for the three participants of the test kit, each with its database, its connector, its secret store and its Digital Twin Registry, and one wallet stub and one BPN-DID Resolution Service for the three connectors. Every image and every version is a variable of `tck/.env.example`. `tck/README.md` records the verification of every value against the public texts of Tractus-X EDC 0.13.0 and the runs across the connectors.

## 8. Crosscutting concepts

- **The transactions.** Every write runs in one transaction of `withTransaction` at the isolation level READ COMMITTED with the two settings `app.acting_bpnl` and `app.today`, and every trigger function refuses a transaction at another level (decision D66, Every write runs at the isolation level READ COMMITTED).
- **The two database roles.** The migrations run as the owner of the schema, and the server connects only as the login role `refserver_app` without ownership (D24).
- **The clock.** Every time of the server comes from one injected clock, and every date of the server is the date in UTC (decision D53, One clock in UTC).
- **The identifiers.** The server accepts every form of an identifier that the stored shared model admits and always sends and serves the lower-case form with the prefix `urn:uuid:` (decision D50, Every admitted form of an identifier accepted, one form sent).
- **The error body.** Every refusal answers the error body of `docs/api/schemas/ErrorResponse.schema.json` with the refusal id, the reason and the action of the sender (decision D9, The error body). Section 9.5 of the specification lists every refusal.
- **The audit trail.** Every write decision on a passport is recorded with the requester, the action and the authorisation relied on, and a failed audit write after the commit is queued in the table `audit_outbox` (decision D69, The audit record after a failed write is queued).
- **The logging.** The logger writes one JSON object per line and replaces the value of every field whose name is one of the 33 names of `REDACTED_FIELDS` of `server/src/logger.mjs`, so that no token, key, password or payload reaches a log line.
- **The configuration.** `loadConfig` of `server/src/config.mjs` reads the 31 variables of section 9.6 of the specification, and a missing or malformed variable stops the start with one error that names every such variable.

## 9. Architecture decisions

Section 12 of the specification holds every decision with its title, its reason and the rejected options. Section 12.1 records the decisions of the owner with the owner's stored words. The table names the decisions that shape the architecture.

| Decision | Content |
|---|---|
| D6 (One deployment, one company, one writer) | one deployment serves one company, and only the data provider of a passport writes the passport |
| D22 (The outbox) | a step writes its notifications in its own transaction, and the worker sends them after the commit |
| D24 (Two database roles and row-level security) | the server connects as a role without ownership, and twelve policies enforce the single writer |
| D35 (The reference to the original battery model) | a data consumer follows the predecessor link to the original passport, whose twin names the original model in `manufacturerPartId`; the development view states the path |
| D41 (Authentication without an identity provider) | the data plane key and the consumer's Business Partner Number in a header authenticate a partner request |
| D43 (One test code and two bindings) | the sixteen test files run against the in-process binding and against the connector binding |
| D60 (A fixed search path for every function, no temporary table for the application role, and a database of its own) | the reference server needs a database of its own |
| D75 (The receiver resolution through the own connector) | the connector discovery of the own connector resolves a receiver in production |
| D81 (A fixed address list in the local deployment only) | the local test deployment resolves a receiver from `RECEIVER_ADDRESS_LIST` |
| D85 (The error text of the provider data plane) | the connector transport reads the code of a refusal from the error text of the provider data plane |

Section 19.1 of the specification lists the decisions that this specification chose and that wait for the owner, among them D3 (The access map and the whole aspect), D33 (The offers of an ended passport), D34 (The passport service provider as a receiver), D47 (The access to the notification asset), D48 (The repair certificate before the notice), D49 (The retry of a failed transport) and D78 (No credential of the registry in the server). Each of these decisions is marked [waits for the owner].

## 10. Quality requirements

| Quality scenario | Response | Test |
|---|---|---|
| A sender posts the same notification twice | the receiver answers the second copy with the outcome `duplicate` and changes no record (decision D8, Idempotency by the message identifier) | `server/test/lifecycleNotificationRoutes.integration.test.mjs` |
| A receiver answers 500 or does not answer | the sender repeats the message with the same `messageId`, at most 5 times with a growing pause (D49) [waits for the owner] | `server/test/notificationSender.integration.test.mjs` |
| A defect of the server writes a passport of another company | the row-level security policy refuses the row | `server/test/databaseRules.integration.test.mjs` |
| A caller claims another Business Partner Number in the header of a consumer | the provider data plane replaces the header, and the received record holds the true sender | `tck/connectorHeader.test.mjs` |
| A configuration variable is missing | the start stops with an error that names every missing variable | `server/test/config.test.mjs` |
| A log line holds a token or a key | the logger replaces the value | `server/test/logger.test.mjs` |

## 11. Risks and technical debts

- **The error body across the connector.** The provider data plane of Tractus-X EDC 0.13.0 answers every refusal of the receiving server with 500 and without the error body of section 4.3 item 7 of the proposal. The connector transport reads the code of the refusal from the error text of the data plane (D85), and Annex B point 20 of the proposal asks the expert group how the error body reaches the sender.
- **The credential of a production registry.** The server reaches the Digital Twin Registry without a credential, so a production registry with OAuth2 needs a client that the specification does not specify (D78) [waits for the owner].
- **The open notification asset.** The notification asset admits every participant unless `NOTIFICATION_ALLOWED_BPNLS` names the admitted participants, and no step reverts a waste status (D47) [waits for the owner].
- **The partial requirements.** Six software requirements are implemented in part: SwR-DATASET-119 (Changes applied only for the responsible or an authorised operator), SwR-DATASET-126 (Lifecycle data delivered beside the seven aspects in the decided carrier), SwR-ACCESS-088 (Passport dataset writes only by the responsible or authorised operator), SwR-RDB-007 (Dataset writes only by the responsible or an authorised operator), SwR-DATASET-190 (Passport rows written only under the responsible operator's context) and SwR-DATASET-200 (Passport rows written only in the data provider's deployment). The field `implementation` of each requirement names what the reference server does not deliver.
- **The four models without a stored text.** The server stores the payloads of four IDTA-02035 aspect models, of the SerialPart model and of the SingleLevelBomAsBuilt model without a schema check, because this repository does not store their texts (D28).

## 12. Glossary

| Term | Meaning |
|---|---|
| Access map | the payload of the proposed aspect model BatteryPassportAccessMap, which names the access group of every field of the seven IDTA-02035 aspect models of a battery model |
| Access record | a record of `passport_access_records` that admits one partner to one aspect key of one passport for a period |
| Binding | the implementation of the binding contract of the test kit: the in-process binding or the connector binding |
| Data provider | the company whose deployment holds a passport and alone writes the passport |
| Forward link | the link from an original passport to a new passport, served in the successors submodel |
| Lineage link | the link from a new passport to an original passport, served in the lifecycle submodel |
| Notification asset | the one connector asset `asset-lifecycle-notification-1.0` through which a receiver offers the lifecycle notification API |
| Operator token | the signed JSON Web Token (JWT) that authenticates a request of the operator system |
| Outbox | the pending records of `notifications_sent`, which the worker sends after the commit |
| Passport identifier | the identifier of a passport dataset, `digitalProductPassportId` of the DPP Metadata (Digital Product Passport Metadata) aspect |
| Successor | the producer, the producer responsibility organisation or the waste management operator that takes over the responsibility for a waste battery |

## NOTICE

This work is licensed under the [CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/legalcode).

- SPDX-License-Identifier: CC-BY-4.0
- SPDX-FileCopyrightText: 2026 Ichnos Protocol Pte. Ltd.
- SPDX-FileCopyrightText: 2026 Contributors to the Eclipse Foundation
- Source URL: https://github.com/Ichnos-Protocol/battery-passport-after-first-life/blob/main/docs/architecture/README.md
