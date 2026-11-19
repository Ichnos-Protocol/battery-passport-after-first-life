# Adoption view: the battery passport after the first passport

This document is the adoption view of the lifecycle interfaces in the sections of the adoption view of a Tractus-X KIT, as the stored KITs of release 26.09 in `sources/Tractus-X/kits-26.09/` hold them: vision and mission, business value, use case explanation, semantic models and standards. Process requirement PrR-CXD-023 (Adoption, development and operations views in the KIT template) requires this document, and TRG 10.02 of the Tractus-X Release Guidelines (TRG) names the views. The development view [development-view.md](development-view.md) and the operations view [operations-view.md](operations-view.md) complete the set.

The battery passport is the electronic record of Article 77 of Regulation (EU) 2023/1542. The proposal is the document [CX-0160-4 Battery Passport after the First Passport](proposal/CX-0160-4_Battery_passport_after_the_first_passport.md), draft 0.8 of 2026-11-19. No Catena-X body has approved the proposal, and the Catena-X Association has not assigned the number CX-0160-4. BPNL means the Business Partner Number of a legal entity, API means application programming interface, and HTTP means the Hypertext Transfer Protocol.

## Vision and mission

### Vision

Every battery that a second-life operator, a repairer, a waste receiver or a recycler treats keeps a traceable chain of passports from its first placing on the market to its recycling, across the companies of the Catena-X dataspace.

### Mission

The proposal CX-0160-4 defines the rules, the three aspect models and the lifecycle notification API that Article 77(7) and Article 77(8) of Regulation (EU) 2023/1542 need after the first passport. This repository provides an OpenAPI specification of the API, the three models, a reference server and a conformance test kit, so that an implementer can check an application against the sixteen conformity assessment criteria of Annex A of the proposal.

## Business value

- **The original issuer learns the later life of its battery.** The second-life operator notifies the data provider of each original passport of a new passport, and the recycler notifies the data provider of the end of the passport. The original issuer uses the notices for its accounting, for example for the cost sharing mechanism of Article 56(5) of Regulation (EU) 2023/1542, and may add a forward link to its own passport.
- **The data provider keeps one writer per passport.** Every company changes only its own passports, and a notification changes a passport only through the step that the proposal assigns to the receiver (section 4.3 item 6 of the proposal).
- **The access group of every field is published.** The access map of a battery model names the access group of Annex XIII of Regulation (EU) 2023/1542 for every field of the seven IDTA-02035 aspect models, and the IDTA (Industrial Digital Twin Association) models stay unchanged.
- **The issuer buys degradation data under a contract.** The holder of a second-life battery offers the individual battery information to the original issuer under a Catena-X contract, and the contract negotiation and the transfer run without a manual step.
- **One test per criterion.** A Conformity Assessment Body reads one test file per criterion of Annex A of the proposal, and an implementer runs the same files against the reference server and against its own application.

## Use case explanation

Section 2.3 of the proposal names the lifecycle use cases. Section 3 of the methodology [methodology.md](methodology.md) states each use case with its stored texts, its decisions and its system requirements.

| Use case | What happens | Interfaces |
|---|---|---|
| LC-1, the sharing of individual battery information with the issuer under a contract | the owner of the battery shares the information of Annex XIII point 4 with the economic operator that issued the passport | the battery information offer of a provider contract |
| LC-2, the sharing for a resale | the purchaser of the battery shares the information with prospective purchasers | not built in the reference server, because the requirements rest only on the draft implementing act under Article 77(9) (decision D44, The scope of the reference server) |
| LC-3a, a waste battery prepared for re-use or for repurposing | the battery becomes waste, the responsibility moves to the named successor, and a treatment operator issues a new passport linked to the original passport | BatteryBecameWaste, NewPassportIssued, the lifecycle submodel |
| LC-3b, a battery repurposed or remanufactured without becoming waste | the battery receives a new passport linked to the original passport or passports | NewPassportIssued, the lifecycle submodel, the successors submodel |
| LC-4, direct re-use without preparation | the battery keeps its passport, and only the purchaser changes | the access records of the passport |
| LC-5a, the issuer follows the later life cycles of its battery | the original issuer receives NewPassportIssued and PassportEnded and may add a forward link | NewPassportIssued, PassportEnded, the successors submodel |
| LC-5b, the issuer buys degradation data from second-life operators | the holder of the new passport offers the individual battery information to the original issuer under a contract | the battery information offer of a provider contract |

A repair keeps the passport: the repairer registers the CX-0131 (Circularity Core) repair certificate and sends BatteryRepaired to the data provider, which sets the battery status `re-used` (section 2.1.4 of the proposal).

## Semantic models

| Model | Identifier | Twin | Section of the proposal |
|---|---|---|---|
| BatteryPassportLifecycle | `urn:samm:io.catenax.battery.passport_lifecycle:1.0.0#BatteryPassportLifecycle` | PartInstance | 3.2 |
| BatteryPassportSuccessors | `urn:samm:io.catenax.battery.passport_successors:1.0.0#BatteryPassportSuccessors` | PartInstance | 3.3 |
| BatteryPassportAccessMap | `urn:samm:io.catenax.battery.passport_access_map:1.0.0#BatteryPassportAccessMap` | PartType | 3.4 |

The folder `models/` holds the three models in the folder layout of the Tractus-X semantic model repository, each in version 1.0.0 with the status draft. The folder `docs/api/aspects/` holds the generated JSON (JavaScript Object Notation) schema and one example payload of each model. The list of the proposed items [proposals.md](proposals.md) describes each model.

## Standards

| Text | Use |
|---|---|
| Regulation (EU) 2023/1542, Article 77(7), Article 77(8) and Annex XIII | the new passport, the waste status, the end of the passport and the access groups |
| CX-0160 (Battery Passport) 1.1.0 | the passport dataset, the `dct:type` `cx-taxo:BatteryPass` of a submodel offer and the usage purpose `cx.circular.dpp:1` |
| CX-0151 (Industry Core: Basics) | the notification format: one HTTP POST operation per notification, the MessageHeader 3.0.0 and a content part |
| CX-0126 (Industry Core: Part Type) and CX-0127 (Industry Core: Part Instance) | the PartType twin of a battery model and the PartInstance twin of a passport |
| CX-0131 (Circularity Core) | the repair certificate and the material recycling certificate that the notifications reference |
| CX-0152 (Policy Constraints for Data Exchange) | the usage policy of every offer |
| CX-0018 (Dataspace Connectivity) and CX-0167 (BPN-DID Resolution Service) | the resolution of a receiver's connector |

The proposal proposes the items that no released standard covers: the three models, the taxonomy name `cx-taxo:BatteryPassLifecycleNotificationAPI`, the four notification contexts and the usage purposes of Table 2.2. The list [proposals.md](proposals.md) names each item with its section of the proposal.

## NOTICE

This work is licensed under the [CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/legalcode).

- SPDX-License-Identifier: CC-BY-4.0
- SPDX-FileCopyrightText: 2026 Ichnos Protocol Pte. Ltd.
- SPDX-FileCopyrightText: 2026 Contributors to the Eclipse Foundation
- Source URL: https://github.com/Ichnos-Protocol/battery-passport-after-first-life/blob/main/docs/adoption-view.md
