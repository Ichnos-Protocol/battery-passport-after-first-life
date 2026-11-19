# Development view: the battery passport after the first passport

This document is the development view of the lifecycle interfaces in the sections of the development view of a Tractus-X KIT: API specification, semantic models, test cases, sample data and reference implementation. Process requirement PrR-CXD-023 (Adoption, development and operations views in the KIT template) requires this document. The document also states the operator endpoints of the reference server and the path by which a data consumer finds the original battery model of a treated battery. The implementation specification [implementation_plan.md](architecture/implementation_plan.md), version 15, holds every rule in full.

These abbreviations recur: API means application programming interface, BPNL means the Business Partner Number of a legal entity, DTR means the Digital Twin Registry, HTTP means the Hypertext Transfer Protocol, JSON means the JavaScript Object Notation, SAMM means the Semantic Aspect Meta Model, and UUID means a universally unique identifier.

## API specification

### The lifecycle notification API

The file [api/openAPI.yaml](api/openAPI.yaml) specifies the lifecycle notification API in OpenAPI 3.1.0 with exactly four POST operations (decision D26, The OpenAPI file holds four operations). The server address is `{baseUrl}/api/lifecycle-notifications`, and the API version `1.0.0` appears only in `info.version`.

| Endpoint id | Operation and path | Context of the header | Sender |
|---|---|---|---|
| `EP-RX-NEW-PASSPORT` | POST `/NewPassportIssued` | `BatteryPass-BatteryPassLifecycleNotificationAPI-NewPassportIssued:1` | the second-life operator |
| `EP-RX-REPAIRED` | POST `/BatteryRepaired` | `BatteryPass-BatteryPassLifecycleNotificationAPI-BatteryRepaired:1` | the repairer |
| `EP-RX-WASTE` | POST `/BatteryBecameWaste` | `BatteryPass-BatteryPassLifecycleNotificationAPI-BatteryBecameWaste:1` | the waste receiver |
| `EP-RX-ENDED` | POST `/PassportEnded` | `BatteryPass-BatteryPassLifecycleNotificationAPI-PassportEnded:1` | the recycler |

- **The message.** A notification is the JSON object `{ "header": <MessageHeader>, "content": <content of the operation> }`. The eight schema files of [api/schemas/](api/schemas/) define the header, the envelope, the content of each operation, the body of the answer 200 and the error body, and the OpenAPI file references them (decision D21, One definition of the message).
- **The answers.** The receiver answers 200 with `{ "messageId", "outcome" }`, where the outcome is `applied`, `recorded` or `duplicate`. Every refusal answers a status of the class 4xx or 5xx with the error body of `ErrorResponse.schema.json`, which states what failed, the reason and what the sender must do (section 4.3 item 7 of the proposal, decision Q-409 (whether served aspect payloads skip the response envelope)).
- **The receiving step.** Section 10.4 of the specification states the ten checks of a receiving endpoint and the step of each operation.

### The submodel endpoints

| Endpoint id | Method and path | Answer |
|---|---|---|
| `EP-SUBMODEL` | GET `/api/passports/:passportId/submodels/:aspectKey/submodel` | 200, the bare payload of the aspect key |
| `EP-ACCESS-MAP` | GET `/api/battery-models/:modelId/submodels/access-map/submodel` | 200, the bare payload of the access map |
| `EP-BATTERY-INFORMATION` | GET `/api/issuer-contracts/:contractId/battery-information` | 200, the bare payload of the aspect key `product-condition` |

A partner reaches the three endpoints through the provider data plane, which presents the data plane key and the consumer's Business Partner Number (decision D41, Authentication without an identity provider). `EP-SUBMODEL` and `EP-ACCESS-MAP` also answer the same payload on the path with the further suffix `/$value`.

### The operator endpoints

The operator system of a company calls the operator endpoints below `/api` with the header `Authorization: Bearer <operator token>` (section 9.3 of the specification). The OpenAPI file does not hold the operator endpoints (D26). The parameter `:passportId`, `:modelId` or `:contractId` is the 36 characters of a UUID, and `:recordId` or `:id` is an identity value. An operator endpoint answers `{ "success": true, "data": { ... } }`, and the eleven schema files of `server/schemas/` define the request bodies.

| Endpoint id | Method and path | Capability | Request body | Success and fields of `data` |
|---|---|---|---|---|
| `EP-MODEL-CREATE` | POST `/battery-models` | `passport.create` | `batteryModel` | 201, `model`, `exposure` |
| `EP-MODEL-TWIN` | POST `/battery-models/:modelId/twin` | `passport.create` | none | 200, `exposure` |
| `EP-ACCESS-MAP-PUT` | PUT `/battery-models/:modelId/access-map` | `access-map.write` | the access map payload | 201, `id`, `accessMap`, `exposure` |
| `EP-PASSPORT-CREATE` | POST `/passports` | `passport.create` | `createPassport` | 201, `passport`, `exposure` |
| `EP-ASPECT-PUT` | PUT `/passports/:passportId/aspects/:aspectKey` | `passport.write` | the payload of the aspect | 200, `passport`, `exposure` |
| `EP-ISSUE-NEW-PASSPORT` | POST `/passports/new-passport` | `passport.issue` | `issueNewPassport` | 201, `passport`, `exposure`, `notifications` |
| `EP-TWIN` | POST `/passports/:passportId/twin` | `passport.write` | none | 200, `exposure` |
| `EP-FORWARD-LINK` | POST `/passports/:passportId/forward-links` | `passport.write` | `forwardLink` | 201, `link`, `exposure` |
| `EP-ACCESS-RECORD` | POST `/passports/:passportId/access-records` | `passport.write` | `accessRecord` | 201, `record`, `exposure` |
| `EP-ACCESS-RECORD-END` | DELETE `/passports/:passportId/access-records/:recordId` | `passport.write` | none | 200, `record`, `exposure` |
| `EP-PURCHASER` | POST `/passports/:passportId/purchaser` | `passport.write` | `purchaserChange` | 200, `closed`, `opened`, `exposure` |
| `EP-SUCCESSOR-AUTHORISATION` | POST `/passports/:passportId/successor-authorisation` | `passport.write` | `successorAuthorisation` | 200, `passport` |
| `EP-PASSPORT-READ` | GET `/passports/:passportId` | `passport.write` | none | 200, `passport` |
| `EP-REPORT-REPAIR` | POST `/lifecycle-events/repair` | `lifecycle.report` | `reportRepair` | 202, `notifications` |
| `EP-REPORT-WASTE` | POST `/lifecycle-events/waste` | `lifecycle.report` | `reportWaste` | 202, `notifications` |
| `EP-REPORT-RECYCLING` | POST `/lifecycle-events/recycling` | `lifecycle.report` | `reportRecycling` | 202, `notifications` |
| `EP-NOTIFICATIONS-SENT` | GET `/notifications/sent` | `notification.read` | none | 200, `notifications` |
| `EP-NOTIFICATIONS-RECEIVED` | GET `/notifications/received` | `notification.read` | none | 200, `notifications` |
| `EP-NOTIFICATION-RETRY` | POST `/notifications/sent/:id/retry` | `lifecycle.report` | none | 200, `notification` |
| `EP-PROVIDER-CONTRACT` | POST `/issuer-contracts/provider` | `battery-information.share` | `issuerContract`, the provider form | 201, `contract` |
| `EP-ISSUER-CONTRACT` | POST `/issuer-contracts/issuer` | `battery-information.share` | `issuerContract`, the issuer form | 201, `contract` |
| `EP-CONTRACT-END` | DELETE `/issuer-contracts/:contractId` | `battery-information.share` | none | 200, `contract` |
| `EP-CONTRACT-PULL` | POST `/issuer-contracts/:contractId/pulls` | `battery-information.share` | none | 202, `contract` |
| `EP-RECEIVED-INFORMATION` | GET `/issuer-contracts/:contractId/received` | `battery-information.share` | none | 200, `contract`, `received` |
| `EP-HEALTH` | GET `/health`, outside `/api` | none | none | 200 `{ "status": "up" }`, or 503 `{ "status": "down" }` |

- **The field `exposure`.** The field holds `{ "refreshed": true }`, or `{ "refreshed": false, "cause": "<text>" }` when the registration of the twin or the publication of an offer failed after the commit. `EP-TWIN` and `EP-MODEL-TWIN` repeat the refresh (decision D23, The exposure after the commit).
- **The field `notifications`.** The field lists one object `{ id, messageId, operation, receiverBpnl, passportIdentifier, outcome, notBefore }` per planned notification with the outcome `pending`.
- **The order on every route.** Every route except `EP-HEALTH` authenticates the request, checks the capability, normalises every identifier, validates the body, runs the transaction and then the calls after the commit (section 9.3 of the specification).

## Semantic models

| Aspect key | Short name | Semantic identifier | Twin |
|---|---|---|---|
| `lifecycle` | `batteryPassportLifecycle` | `urn:samm:io.catenax.battery.passport_lifecycle:1.0.0#BatteryPassportLifecycle` | PartInstance |
| `successors` | `batteryPassportSuccessors` | `urn:samm:io.catenax.battery.passport_successors:1.0.0#BatteryPassportSuccessors` | PartInstance |
| `access-map` | `batteryPassportAccessMap` | `urn:samm:io.catenax.battery.passport_access_map:1.0.0#BatteryPassportAccessMap` | PartType |

The three models are the files of `models/`, and the command `bash scripts/validate-models.sh --generate` validates them with the SAMM command line tool 2.11.1 and writes their JSON schemas to `docs/api/aspects/`. The server serves ten further aspect keys, whose payloads the data provider supplies (decision D28, Supplied payloads): the seven IDTA-02035 aspect keys `digital-nameplate`, `handover-documentation`, `carbon-footprint`, `technical-data`, `product-condition`, `material-composition` and `circularity`, and the keys `dpp-metadata`, `serial-part` and `single-level-bom-as-built`. Section 10.6 of the specification names the semantic identifier of every key and the elements of a payload that the passport record governs.

### The path to the original battery model of a treated battery

No aspect model serves the reference to the original battery model (decision D35, The reference to the original battery model). A data consumer finds the original battery model of a treated battery on this path:

1. The data consumer reads the lifecycle submodel of the new passport, `EP-SUBMODEL` with the aspect key `lifecycle`. The list `predecessors` holds one entry per original passport with the `catenaXId` of the original twin and the `dataProviderBpnl` of the data provider of the original passport.
2. The data consumer looks up the digital twin with that `catenaXId` in the Digital Twin Registry of the data provider of the original passport.
3. The PartInstance twin of the original passport names the original battery model in its specific asset ID `manufacturerPartId`, beside the specific asset ID `manufacturerId` of the original data provider.
4. The PartType twin of the original battery model carries the same `manufacturerId` and `manufacturerPartId`, and the PartType twin holds the submodel descriptor of the access map when the original battery model holds an access map (section 9.2.6 of the specification).

The battery model of the treated battery references the original battery model in `original_model_catena_x_id` and `original_model_manufacturer_bpnl`, and `EP-ISSUE-NEW-PASSPORT` refuses a battery model without the reference, or whose reference equals the original model of no predecessor, with `ERR-LC-MODEL-NOT-ORIGINAL`. For a battery remanufactured from batteries of different models, the second-life operator chooses one of the original models (Annex B point 12 of the proposal).

## Test cases

### The conformance tests

The folder `tck/` holds one test file per conformity assessment criterion of Annex A of the proposal. Each file names its criterion in its first test title.

| Test file | Criterion |
|---|---|
| `tck/CAC-001.tck.mjs` | CX-0160-4-CAC-001 (New passport) |
| `tck/CAC-002.tck.mjs` | CX-0160-4-CAC-002 (Digital twin) |
| `tck/CAC-003.tck.mjs` | CX-0160-4-CAC-003 (Model elements) |
| `tck/CAC-004.tck.mjs` | CX-0160-4-CAC-004 (Predecessor links) |
| `tck/CAC-005.tck.mjs` | CX-0160-4-CAC-005 (Forward link) |
| `tck/CAC-006.tck.mjs` | CX-0160-4-CAC-006 (Status and repair) |
| `tck/CAC-007.tck.mjs` | CX-0160-4-CAC-007 (Waste status) |
| `tck/CAC-008.tck.mjs` | CX-0160-4-CAC-008 (Donors) |
| `tck/CAC-009.tck.mjs` | CX-0160-4-CAC-009 (End of the passport) |
| `tck/CAC-010.tck.mjs` | CX-0160-4-CAC-010 (Access) |
| `tck/CAC-011.tck.mjs` | CX-0160-4-CAC-011 (Access before the Art. 77(9) act) |
| `tck/CAC-012.tck.mjs` | CX-0160-4-CAC-012 (Notification API) |
| `tck/CAC-013.tck.mjs` | CX-0160-4-CAC-013 (Data assets) |
| `tck/CAC-014.tck.mjs` | CX-0160-4-CAC-014 (Certificates) |
| `tck/CAC-015.tck.mjs` | CX-0160-4-CAC-015 (Persistence) |
| `tck/CAC-016.tck.mjs` | CX-0160-4-CAC-016 (Access map) |

The sixteen files run with one test code against two bindings (decision D43, One test code and two bindings). The in-process binding `tck/lib/inProcessBinding.mjs` starts three applications of the reference server on one PostgreSQL database with memory transports and needs only Node.js and PostgreSQL. The connector binding `tck/lib/connectorBinding.mjs` runs the files on a started deployment of `tck/docker-compose.yml` with Tractus-X connectors and Digital Twin Registries. The test `tck/connectorHeader.test.mjs` runs on the connector binding only and shows that a consumer cannot choose the Business Partner Number that the server receives. `tck/README.md` states the commands and records the runs across the connectors.

### The server tests

The folder `server/test/` holds the unit tests, the tests of the services, the tests of the routes and the four contract tests of section 14.2 of the specification. The database rule tests `server/test/databaseRules.integration.test.mjs` attack the database under a login as the role `refserver_app`. `INSTALL.md` states the commands.

## Sample data

- **The example payloads of the three models.** `docs/api/aspects/BatteryPassportLifecycle.json`, `docs/api/aspects/BatteryPassportSuccessors.json` and `docs/api/aspects/BatteryPassportAccessMap.json`, each valid against the generated schema of its model.
- **The fixtures of the server tests.** `server/test/fixtures/nameplate.json`, `server/test/fixtures/technicalData.json`, `server/test/fixtures/productCondition.json`, `server/test/fixtures/dppMetadata.json` and `server/test/fixtures/accessMap.json`, which validate against the stored schemas of `sources/IDTA/` and against the generated schema of the access map. Every value is invented test data.
- **The scenario of the test kit.** `tck/lib/scenario.mjs` builds the battery models, the passports, the ten payloads and the access map of each test file.
- **The test Business Partner Numbers.** `BPNL00000000TCK1` (the data provider of the original passports), `BPNL00000000TCK2` (the second-life operator), `BPNL00000000TCK3` (the recycler, the repairer and the waste receiver), `BPNL00000000TCK4` (a successor without a deployment), `BPNL00000000TCK5` (a purchaser's application without a deployment) and `BPNL00000000TCK6` (a passport service provider without a deployment). The six values are invented and name no company.

## Reference implementation

The folder `server/` holds the reference server on Node.js 24, Express 5 and PostgreSQL 17, written as ES modules. The architecture documentation [architecture/README.md](architecture/README.md) describes the building blocks, and [server/README.md](../server/README.md) lists the folders of the server. The server is the reference implementation of the proposal and no battery passport application: the data provider supplies the payloads of the eight models of CX-0160-3, and the server builds no passport screen and no marketplace (section 3.3 of the specification).

## NOTICE

This work is licensed under the [CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/legalcode).

- SPDX-License-Identifier: CC-BY-4.0
- SPDX-FileCopyrightText: 2026 Ichnos Protocol Pte. Ltd.
- SPDX-FileCopyrightText: 2026 Contributors to the Eclipse Foundation
- Source URL: https://github.com/Ichnos-Protocol/battery-passport-after-first-life/blob/main/docs/development-view.md
