# Proposal to the Catena-X Digital Product Passport (DPP) Expert Group: the battery passport after the first passport

| | |
|---|---|
| Title | Battery passport after the first passport: the proposed use case document CX-0160-4, three aspect models, a lifecycle notification API and one change of CX-0160 1.1.0 |
| Author | Francesco Maltoni, Ichnos Protocol, ordinary member of the Catena-X Association and member of the Catena-X Digital Product Passport Expert Group |
| Date | 2026-12-01 |
| Status | Proposal for discussion; not adopted |
| Attached texts | (1) draft 0.10 of the proposed use case document [CX-0160-4 Battery Passport after the First Passport](https://github.com/Ichnos-Protocol/battery-passport-after-first-life/blob/main/docs/proposal/CX-0160-4_Battery_passport_after_the_first_passport.md); (2) the three proposed aspect models [Battery Passport Lifecycle](https://github.com/Ichnos-Protocol/battery-passport-after-first-life/blob/main/models/io.catenax.battery.passport_lifecycle/1.0.0/BatteryPassportLifecycle.ttl), [Battery Passport Successors](https://github.com/Ichnos-Protocol/battery-passport-after-first-life/blob/main/models/io.catenax.battery.passport_successors/1.0.0/BatteryPassportSuccessors.ttl) and [Battery Passport Access Map](https://github.com/Ichnos-Protocol/battery-passport-after-first-life/blob/main/models/io.catenax.battery.passport_access_map/1.0.0/BatteryPassportAccessMap.ttl); (3) the reference repository https://github.com/Ichnos-Protocol/battery-passport-after-first-life; (4) [Appendix A: Requirements derivation](https://github.com/Ichnos-Protocol/battery-passport-after-first-life/blob/main/docs/proposal/Appendix_A_requirements_derivation.md) |

The proposal names every model, usage purpose, taxonomy name, notification context and criterion as proposed, and no Catena-X body has released any of them. A section, a numbered table or an Annex A to D that the proposal cites without a document name belongs to draft 0.10 of CX-0160-4: Annex A (Conformity Assessment Criteria), Annex B (Differences with the regulation and open points), Annex C (Decisions) and Annex D (Points for discussion). The proposal names its own parts "part 1" to "part 6" and its own tables with a letter, such as Table 2.A, and Appendix A (Requirements derivation) belongs to the proposal.

## 1 Abstract

CX-0160 1.1.0 (Battery Passport Data Management) covers the first passport of a battery and states no rule for a battery that is re-used, prepared for re-use, repurposed, remanufactured, repaired, discarded as waste or recycled. Art. 77(7) of Regulation (EU) 2023/1542 gives a new passport, linked to the original passports, to a battery after one of four operations: preparation for re-use, preparation for repurposing, repurposing or remanufacturing. A repair and a direct re-use keep the passport (Table 2.1.4). Art. 77(8) ends the passport after recycling.

The author proposes the use case document CX-0160-4, three aspect models (Battery Passport Lifecycle, Battery Passport Successors and Battery Passport Access Map), a lifecycle notification application programming interface (API) with four operations under CX-0151 (Industry Core: Basics), and one changed sentence in section 4.2 (Notification) of the CX-0160 1.1.0 base document.

The author asks the expert group to decide four items: the acceptance of CX-0160-4 and its three models; the change of CX-0160 1.1.0 section 4.2; the registration of the three proposed usage purposes by a change of CX-0152 (Policy Constraints for Data Exchange); and the request of the taxonomy name of the lifecycle notification API. The change of CX-0160 1.1.0 section 4.2 needs a criterion in the base criteria file of CX-0160, and no text of that criterion is drafted yet. The author also asks the expert group to discuss five points with nine questions (part 6).

On 2026-11-19 the conformance test kit of the reference implementation (Apache-2.0 licence) passed 94 of 94 tests with three servers in one process, and 94 of 94 tests with three servers behind Tractus-X EDC 0.13.0 connectors (the Tractus-X release of the Eclipse Dataspace Connector) and the Digital Twin Registry 0.13.0. In the run across connectors, the test of criterion CX-0160-4-CAC-012 (Notification API) read the error body at the receiver's server, because the connector does not pass the error body on ([tck/README.md](https://github.com/Ichnos-Protocol/battery-passport-after-first-life/blob/main/tck/README.md), section "The fourth run of phase P7").

## 2 Use cases as data exchanges

Part 2 describes each use case as an exchange between companies.

Table 2.A, roles (sections 1.5 and 2.3, Annex B point 8):

| Role | Company that takes the role |
|---|---|
| Passport issuer | the economic operator that placed the battery on the market or put the battery into service under a passport (Art. 77(4)); for a new passport, the second-life operator (Art. 77(7)) |
| Data provider of a passport | the participant that registers the twin of the passport under its Business Partner Number of a legal entity (BPNL) in the specific asset ID `manufacturerId` and stores the passport data for the responsible operator (Art. 78(c)); the only participant that writes into the passport |
| Data consumer | the company that reads an offer |
| Notification sender | the company that performs the lifecycle event: the second-life operator, the repairer, the waste receiver (a collection point, a treatment facility or a waste management operator) or the recycler |
| Notification receiver | the company that must learn of the event |
| Business Application Provider | the provider of an application that acts for the purchaser of the battery. The proposal uses the Catena-X role name Business Application Provider for the "application acting for the purchaser" of draft 0.10, because Catena-X participants are companies and the purchaser is often a private person. |
| Successor | the producer, the producer responsibility organisation (Art. 57(1)) or the waste management operator (Art. 57(8)) that takes over the responsibility for the passport at the waste status (Art. 77(7), second subparagraph) |

Table 2.B, lifecycle use cases of section 2.3 and their data exchanges:

| Lifecycle use case | Data exchanges |
|---|---|
| LC-1, sharing with the original issuer under a contract | E9, then E7 to the data provider of the passport |
| LC-2, sharing for a resale | E9, then E7 to a prospective purchaser and the authorities |
| LC-3a, a waste battery prepared for re-use or for repurposing | E5, then E1, E2 and E3 |
| LC-3b, repurposing or remanufacturing of a battery that is not waste | E1, E2 and E3; E5 for the remaining parts of a remanufacturing donor (section 2.1.6) |
| LC-4, direct re-use | none: the passport and its LifeCycleStage stay unchanged (Table 2.1.4) |
| LC-5a, the original issuer follows the later life cycles of its battery | E1, and E6 where the recycler notifies the data providers of the predecessor passports |
| LC-5b, the original issuer buys degradation data | E9, then E7 to the data provider of an original passport |

### E1 New passport notice

The data provider of an original passport uses the notice for its accounting under Art. 56(5) and its optional forward link (Table 2.2).

| Row | Content |
|---|---|
| Notification sender | the second-life operator |
| Notification receiver | the data provider of each original passport (`PassportLink.dataProviderBpnl`) |
| Data | NewPassportIssued: the new passport and twin, the operation and its date, and the original passport of the receiver (Table 5.C) |
| Channel | a notification with the Hypertext Transfer Protocol (HTTP) method POST, a request that carries a body, to the lifecycle notification asset of the receiver (part 5) |
| Trigger | the issue of a new passport (section 2.1.1) |
| Legal basis | Art. 77(7), first subparagraph: the battery "shall have a new battery passport linked to the battery passport or passports of the original battery or batteries" |

```mermaid
sequenceDiagram
    participant S as Second-life operator
    participant SC as Sender connector
    participant RC as Receiver connector
    participant R as Original data provider
    S->>SC: NewPassportIssued
    SC->>RC: Contract negotiation for the asset
    SC->>RC: POST NewPassportIssued
    RC->>R: POST NewPassportIssued
    R-->>RC: 200, or a refusal with a descriptive body
    RC-->>SC: 200 passed; a refusal turned into 500 without the body (part 5 of the proposal)
    SC-->>S: Answer
```

### E2 Predecessor links

Two twins of different passports can carry the same battery identifier after a preparation for re-use, a preparation for repurposing or a repurposing. A data consumer tells the twins apart by `digitalProductPassportId` and by the predecessor links of the lifecycle submodel (section 2.1.1).

| Row | Content |
|---|---|
| Data provider | the second-life operator |
| Data consumer | once the Art. 77(9) act applies, only the purchaser and its agent, the responsible operator, the successor and the market surveillance authorities (section 2.2 item 7) |
| Data | the Battery Passport Lifecycle submodel (proposed) on the new twin, with one predecessor link per original passport |
| Channel | an offer of the lifecycle submodel as a data asset with its own access policy, under the usage purpose `cx.circular.dpp:1` |
| Trigger | the issue of the new passport (section 2.1.2) |
| Legal basis | Art. 77(7), first subparagraph; Annex XIII point 4(c) for the access, because the lifecycle submodel reveals the battery status |

```mermaid
sequenceDiagram
    participant C as Data consumer
    participant CC as Consumer connector
    participant PC as Provider connector
    participant P as Second-life operator
    C->>CC: Request the lifecycle submodel
    CC->>PC: Contract negotiation for the asset
    PC->>P: Read the lifecycle submodel
    PC-->>CC: Transfer with the predecessor links
    CC-->>C: Lifecycle submodel
```

### E3 Forward link

An authorised recipient of an original passport uses the forward link to see the new passport, because the original passport keeps its last LifeCycleStage (section 2.1.3 item 4).

| Row | Content |
|---|---|
| Data provider | the data provider of the original passport |
| Data consumer | only the recipients that the responsible operator authorises, and the market surveillance authorities (section 2.1.3 item 3) |
| Data | the Battery Passport Successors submodel (proposed), with one forward link per new passport |
| Channel | an offer of the successors submodel as a data asset with its own access policy |
| Trigger | NewPassportIssued (E1); the forward link is optional |
| Legal basis | no stored text requires a forward link (Annex B point 3); Art. 77(4) makes the operator placing the battery on the market responsible for the passport, and Art. 78(c) makes that operator store the passport data (decision D3) |

```mermaid
sequenceDiagram
    participant C as Authorised recipient
    participant CC as Consumer connector
    participant PC as Provider connector
    participant P as Original data provider
    Note over P: Forward link added after NewPassportIssued
    C->>CC: Request the successors submodel
    CC->>PC: Contract negotiation for the asset
    PC-->>CC: Transfer of the successors submodel
    CC-->>C: Forward links
```

### E4 Repair notice

The data provider of the passport uses the repair notice to set LifeCycleStage to "re-used", because the repairer performs the repair (decision D17).

| Row | Content |
|---|---|
| Notification sender | the repairer |
| Notification receiver | the data provider of the passport (`manufacturerId` of the twin) |
| Data | BatteryRepaired: the passport, the repair date and the CX-0131 (Circularity Core) repair certificate (Table 5.C) |
| Channel | POST to the receiver's notification asset |
| Trigger | the repair of a battery that is not waste, after the registration of the repair certificate (section 2.1.4) |
| Legal basis | DIN DKE SPEC 99100 (Requirements for data attributes of the battery passport) §6.1.3.7 f) and g), which record a repair under the status "re-used" |

```mermaid
sequenceDiagram
    participant S as Repairer
    participant SC as Sender connector
    participant RC as Receiver connector
    participant R as Data provider
    S->>SC: BatteryRepaired
    SC->>RC: Contract negotiation for the asset
    SC->>RC: POST BatteryRepaired
    RC->>R: POST BatteryRepaired
    R-->>RC: 200, or a refusal with a descriptive body
    RC-->>SC: 200 passed; a refusal turned into 500 without the body (part 5 of the proposal)
    SC-->>S: Answer
    Note over R: LifeCycleStage set to re-used
```

### E5 Waste notice to the data provider and the successor

The data provider of the passport uses the waste notice to set the waste status, because the holder, not the data provider, discards the battery (decision D12). The successor uses the waste notice to take over the responsibility for the passport.

| Row | Content |
|---|---|
| Notification sender | the waste receiver |
| Notification receiver | the data provider of the passport (`manufacturerId`) and the successor that the waste receiver names |
| Data | BatteryBecameWaste: the passport, the successor, its role and the date (Table 5.C) |
| Channel | POST to each receiver's notification asset |
| Trigger | the waste receiver takes the battery over as waste (section 2.1.5) |
| Legal basis | Art. 77(7), second subparagraph, which transfers the responsibility for the passport to the successor |

```mermaid
sequenceDiagram
    participant S as Waste receiver
    participant SC as Sender connector
    participant PC as Data provider connector
    participant P as Data provider
    participant UC as Successor connector
    participant U as Successor
    S->>SC: BatteryBecameWaste naming the successor
    SC->>PC: Contract negotiation for the asset, then POST
    PC->>P: POST BatteryBecameWaste
    SC->>UC: Contract negotiation for the asset, then POST
    UC->>U: POST BatteryBecameWaste
    Note over P: Status waste and successor recorded
```

### E6 Recycling notice to the data provider, the manufacturer and the successor

The data provider of the passport uses the recycling notice to record the end of the passport (Art. 77(8)). The producer uses the recycling result for its producer responsibility organisation (Art. 57(5)); after a second-life operation the second-life operator is the producer (Art. 56(2)).

| Row | Content |
|---|---|
| Notification sender | the recycler |
| Notification receiver | MUST: the data provider of the passport (`manufacturerId`), the manufacturer that the nameplate element ManufacturerIdentifier names, and the successor from whom the recycler received the battery; MAY: the data provider of each predecessor passport (Table 4.3) |
| Data | PassportEnded: the passport, the recycling date, the recycler and, optionally, the CX-0131 material recycling certificate (Table 5.C) |
| Channel | POST to each receiver's notification asset |
| Trigger | the recycling of the battery (section 2.1.7) |
| Legal basis | Art. 77(8): the passport "shall cease to exist after the battery has been recycled"; the notice to the producer is based on Art. 56(4)(a) and (d) and on the contract for the notification asset (Annex B point 4) |

```mermaid
sequenceDiagram
    participant S as Recycler
    participant SC as Sender connector
    participant PC as Data provider connector
    participant P as Data provider
    participant MC as Manufacturer connector
    participant UC as Successor connector
    S->>SC: PassportEnded
    SC->>PC: Contract negotiation for the asset, then POST
    PC->>P: POST PassportEnded
    SC->>MC: Contract negotiation for the asset, then POST
    SC->>UC: Contract negotiation for the asset, then POST
    Note over P: endOfPassport recorded
```

### E7 Sharing by the purchaser through a Business Application Provider

The Business Application Provider offers the individual battery information of Annex XIII point 4 when the purchaser decides to share the information or to resell the battery. Each offer carries `cx.circular.dpp:1` and, once CX-0152 registers the purpose, the proposed usage purpose of Table 2.2.

| Use case | Data provider | Data consumer | Proposed usage purpose | Legal basis |
|---|---|---|---|---|
| LC-1, sharing with the original issuer under a contract | the Business Application Provider acting for the purchaser | the data provider of the passport, for the original issuer | `cx.circular.dpp.issuer:1` | Art. 78(c); draft Art. 2(4)(e) of the Art. 77(9) act; Art. 5(1) or Art. 4(13) of the Data Act (Regulation (EU) 2023/2854) |
| LC-2, sharing for a resale | the Business Application Provider acting for the reselling purchaser | a prospective purchaser; the market surveillance authorities and the authorities of Chapter VIII | `cx.circular.dpp.resale:1` | draft Art. 2(4)(c) |
| LC-5b, the original issuer buys degradation data | the Business Application Provider acting for the purchaser of the battery with the new passport | the data provider of an original passport, for its original issuer | `cx.circular.dpp.issuer:1` | Art. 78(c); draft Art. 2(4)(e); Art. 5(1) or Art. 4(13) of the Data Act |

```mermaid
sequenceDiagram
    participant C as Data consumer
    participant CC as Consumer connector
    participant BC as Provider connector
    participant B as Business Application Provider
    B->>BC: Offer under the usage purpose of Table 2.2
    C->>CC: Request the individual battery information
    CC->>BC: Contract negotiation for the asset
    BC-->>CC: Transfer of the individual battery information
    CC-->>C: Individual battery information
```

Draft Art. 2(4) names no exception for the original issuer, so LC-1 and LC-5b use the legal bases of the table (Annex B point 1).

### E8 The access map

A participant that serves battery passport data applies to each field the access group of the access map entry that covers the field (section 2.2 item 10).

| Row | Content |
|---|---|
| Data provider | the data provider of a passport |
| Data consumer | every participant that serves passport data of the battery model, for example a Business Application Provider or a Digital Product Passport service provider; the author reads the consumers from section 2.2 item 10, which names none |
| Data | the Battery Passport Access Map submodel (proposed): one entry per field of the seven IDTA-02035 aspect models (the battery passport submodels of the Industrial Digital Twin Association, IDTA) that the data provider serves |
| Channel | an offer on the PartType twin of the battery model (the digital twin level of a part type, CX-0126 Industry Core: PartType), under `cx.circular.dpp:1` |
| Trigger | the data provider serves passport data of a battery model; a new version of Annex XIII or of the Art. 77(9) act leads to a new `mapVersion` (section 2.2 item 12) |
| Legal basis | Annex XIII points 1 to 4, which sort the passport information into four access groups |

```mermaid
sequenceDiagram
    participant C as Serving participant
    participant CC as Consumer connector
    participant PC as Provider connector
    participant P as Data provider
    C->>CC: Request the access map of the battery model
    CC->>PC: Contract negotiation for the asset
    PC-->>CC: Transfer of the access map
    CC-->>C: One access group per field
```

### E9 Individual battery information to the purchaser's application

Draft Art. 2(1) of the Art. 77(9) act limits the use of the individual battery information to the evaluation of the status, the residual value and the further use of the battery and to the circular operations (Annex B point 2).

| Row | Content |
|---|---|
| Data provider | the data provider of the passport |
| Data consumer | only the purchaser, through a Business Application Provider, and a third party acting on the purchaser's behalf (section 2.2 item 2) |
| Data | the IDTA product condition submodel (IDTA-02035-5), individual battery information of Annex XIII point 4 |
| Channel | an offer under `cx.circular.dpp:1`, restricted to the purchaser and its agent |
| Trigger | the Art. 77(9) act applies (before the act, item 4 applies); a change of purchaser withdraws the access (item 6) |
| Legal basis | Annex XIII point 4; draft Art. 1(4) of the Art. 77(9) act names the purchaser and any third party acting on the purchaser's behalf (decision D6) |

```mermaid
sequenceDiagram
    participant B as Business Application Provider
    participant BC as Consumer connector
    participant PC as Provider connector
    participant P as Data provider
    B->>BC: Request the product condition submodel
    BC->>PC: Contract negotiation for the asset
    PC->>P: Read the product condition submodel
    PC-->>BC: Transfer to the purchaser's agent only
    BC-->>B: Individual battery information
```

## 3 The amendment to CX-0160

### 3.1 A new use case document CX-0160-4

The proposed CX-0160-4 is a use case document of CX-0160 Battery Passport Data Management, like CX-0160-1, CX-0160-2 (announced) and CX-0160-3. Decision D9 keeps the lifecycle rules out of the base document, and draft 0.10 holds the exact normative text. Table 3.A lists each item that draft 0.10 changes; "none" means that CX-0160 1.1.0, as draft 0.10 cites it, states nothing on the item.

Table 3.A, CX-0160-4 against CX-0160 1.1.0:

| Item | CX-0160 1.1.0 today | Proposed (CX-0160-4) |
|---|---|---|
| New passport and new digital twin | none: no rule for a battery after its first passport (draft 0.10 abstract) | section 2.1.1: a new `digitalProductPassportId` and a new PartInstance twin (the twin level of one serialized part, CX-0127) under the second-life operator's BPNL; the battery identifier kept for one battery, renewed for a battery made from several; updated performance values |
| Predecessor links | none | section 2.1.2: one predecessor link per original passport in the lifecycle submodel; the part relationships only in the SingleLevelBomAsBuilt, the CX-0127 aspect model that lists the parts of a built serialized part |
| Forward link | none | section 2.1.3: optional, written only by the data provider of the original passport |
| Battery status | the IDTA digital nameplate element LifeCycleStage carries the battery status (draft 0.10 abstract); no value after a lifecycle event | section 2.1.4, Table 2.1.4: the value after each of nine events; BatteryRepaired after a repair |
| Waste status and donors | none | sections 2.1.5 and 2.1.6: BatteryBecameWaste; the status "waste" and the successor recorded on the existing passport; a donor passport kept readable |
| End of the passport | none | section 2.1.7: PassportEnded; `endOfPassport` recorded |
| Usage purposes and access | `cx.circular.dpp:1` on every offer of battery passport data (section 2.2 of CX-0160 1.1.0) | section 2.2: three more proposed purposes once CX-0152 registers them; product condition and lifecycle submodels restricted once the Art. 77(9) act applies; the access map |
| Models | the eight models of CX-0160-3: the seven IDTA-02035 parts and the IDTA DPP Metadata (IDTA-02099-1) | section 3: the eight models unchanged; three proposed models (part 4) |
| Data assets | the `dct:type` (the asset property that names the asset kind in the Catena-X taxonomy) of CX-0160 1.1.0 section 4.1 | section 4.1: each new submodel with that `dct:type` and its own semantic identifier |
| Notifications | the Digital Twin Event notification of CX-0160 1.1.0 section 4.2 | sections 4.2 and 4.3: the sentence of Table 3.C and the lifecycle notification API (part 5) |

CX-0160-4 does not change CX-0151, CX-0127 (Industry Core: Part Instance) or CX-0131, and defines no marketplace of used batteries (section 1.1).

### 3.2 The conformity assessment criteria

Annex A holds 16 proposed criteria. CX-0160 1.1.0 states that its version is not yet eligible for certification, and the criteria apply once CX-0160 becomes eligible.

Table 3.B, criteria against CX-0160 1.1.0:

| Item | CX-0160 1.1.0 today | Proposed |
|---|---|---|
| CX-0160-4-CAC-001 to 009: new passport, twin, model elements, links, status, waste, donors, end | none | MUST, second-life operator, repairer, waste receiver, recycler and data provider |
| CX-0160-4-CAC-010, 011 and 016: access before and after the Art. 77(9) act, access map | none | MUST, data provider and every participant that serves passport data |
| CX-0160-4-CAC-012 and 013: notification API, data assets | none | MUST, sender, receiver and data provider |
| CX-0160-4-CAC-014 and 015: certificates, persistence | none | SHOULD, second-life operator, waste receiver, recycler and data provider |

### 3.3 The change of CX-0160 1.1.0 section 4.2

The current sentence of CX-0160 1.1.0 section 4.2 (Notification) requires "the notification request" to carry a Digital Twin Event payload. The proposed sentence limits the requirement to a Digital Twin Event notification request, so the lifecycle notification API becomes a second notification API under CX-0151. Decision D5 rejects new event types in the Digital Twin Event API, whose events concern submodels, not passports.

Table 3.C, CX-0160 1.1.0 section 4.2 and its criterion:

| Item | CX-0160 1.1.0 today | Proposed |
|---|---|---|
| Sentence of CX-0160 1.1.0 section 4.2 | "The notification request MUST contain a payload conformant to the Catena-X Digital Twin Event Notification API Specification" | "A Digital Twin Event notification request MUST contain a payload conformant to the Catena-X Digital Twin Event Notification API Specification." |
| Criterion of CX-0160 1.1.0 section 4.2 in the base criteria file | not cited by draft 0.10 | a changed criterion, which the expert group adds with the change; no text drafted yet |

## 4 Data model changes and their rationale

CX-0160-4 adds three proposed models in the Semantic Aspect Meta Model (SAMM), each with version 1.0.0 and the status draft. CX-0160 1.1.0 holds none of the three models, so every property is new and the column "CX-0160 1.1.0 today" reads "none" in every row. A first passport that never reaches the waste status carries neither the lifecycle model nor the successors model.

### 4.1 Battery Passport Lifecycle (proposed)

The lifecycle model `urn:samm:io.catenax.battery.passport_lifecycle:1.0.0#BatteryPassportLifecycle` carries the predecessor links, the successor at the waste status and the end of the passport. The second-life operator publishes the lifecycle submodel on every new passport, and the data provider publishes the lifecycle submodel on every passport that reaches the waste status.

Table 4.A, lifecycle model (section 3.2.2):

| Item | CX-0160 1.1.0 today | Proposed: type; meaning |
|---|---|---|
| `predecessors` | none | list of `PassportLink`, mandatory, may be empty; one entry per original passport |
| `wasteResponsibility` | none | entity `WasteResponsibility`, optional; present once the battery is waste |
| `endOfPassport` | none | entity `EndOfPassport`, optional; present once the battery is recycled |
| `PassportLink.passportIdentifier` | none | text; the `digitalProductPassportId` of the original passport |
| `PassportLink.catenaXId` | none | `urn:samm:io.catenax.shared.uuid:2.1.0#UuidV4Trait`, a universally unique identifier (UUID) version 4 of the shared uuid model 2.1.0; the `catenaXId` of the original twin |
| `PassportLink.dataProviderBpnl` | none | BPNL of the shared business partner number model 2.0.0; the data provider of the original passport |
| `PassportLink.operation` | none | enumeration `preparationForReUse`, `preparationForRepurposing`, `repurposing`, `remanufacturing`; the operation that issued the new passport |
| `PassportLink.operationDate` | none | timestamp; the issue date of the new passport |
| `WasteResponsibility.successorBpnl` | none | BPNL; the successor |
| `WasteResponsibility.successorRole` | none | enumeration `producer`, `producerResponsibilityOrganisation`, `wasteManagementOperator`; the role of Art. 77(7), second subparagraph |
| `WasteResponsibility.date` | none | timestamp; the date the battery became waste |
| `EndOfPassport.recyclingDate` | none | timestamp; the recycling date |
| `EndOfPassport.recyclerBpnl` | none | BPNL; the recycler |

Rationale:

- Art. 77(7) links a new passport to "the battery passport or passports of the original battery or batteries", so the lifecycle model holds a list (decision D1).
- The generic digital product passport model 7.0.0 of Tractus-X carries one optional `predecessor`, and the shared recycling strategy certificate 3.0.0 carries one optional `catenaXIdPreviousLife`; neither model names several original passports (section 3.2.1).
- The IDTA DPP Metadata 1.0.0 holds in `economicOperatorId` one economic operator in the format of EN 18219 (Digital product passport, unique identifiers), not a successor, and types `dppStatus` as free text, whose values EN 18223 defines; EN 18223 is not stored (decision D10).

### 4.2 Battery Passport Successors (proposed)

The successors model `urn:samm:io.catenax.battery.passport_successors:1.0.0#BatteryPassportSuccessors` carries the optional forward links of an original passport in a list `successors` of the entity `SuccessorLink`.

Table 4.B, successors model (section 3.3):

| Item | CX-0160 1.1.0 today | Proposed: type; meaning |
|---|---|---|
| `SuccessorLink.passportIdentifier` | none | text; the `digitalProductPassportId` of the new passport |
| `SuccessorLink.catenaXId` | none | `urn:samm:io.catenax.shared.uuid:2.1.0#UuidV4Trait`; the `catenaXId` of the new twin |
| `SuccessorLink.secondLifeOperatorBpnl` | none | BPNL; the second-life operator |
| `SuccessorLink.operation` | none | enumeration, the four values of `PassportLink.operation` |
| `SuccessorLink.operationDate` | none | timestamp; the issue date of the new passport |

Rationale:

- Art. 77(7) of Regulation (EU) 2023/1542 and Art. 11(d) of Regulation (EU) 2024/1781 (Ecodesign for Sustainable Products Regulation) require only the predecessor link, so the successors model is optional (Annex B point 3).
- The successors model is a model of its own, because each of the two models holds information of one access group under its own access policy (section 2.2 item 11).

### 4.3 Battery Passport Access Map (proposed)

The access map `urn:samm:io.catenax.battery.passport_access_map:1.0.0#BatteryPassportAccessMap` names the access group of Annex XIII for every field of the seven IDTA-02035 aspect models that the data provider serves. One access map on the PartType twin serves every battery of the battery model.

Table 4.C, access map (section 3.4.2):

| Item | CX-0160 1.1.0 today | Proposed: type; meaning |
|---|---|---|
| `mapVersion` | none | text; renewed after a new version of Annex XIII or of the Art. 77(9) act |
| `validFrom` | none | date; the date from which the access map applies |
| `entries` | none | list of `AccessMapEntry`, at least one; one entry per field served |
| `AccessMapEntry.aspect` | none | text; the urn of the aspect model |
| `AccessMapEntry.twinLevel` | none | enumeration `PartType`, `PartInstance` |
| `AccessMapEntry.path` | none | text; the field as a JSONPath query of RFC 9535 (JSONPath: Query Expressions for JSON) |
| `AccessMapEntry.accessGroup` | none | enumeration `public` (Annex XIII point 1), `legitimateInterestModel` (point 2), `authorities` (point 3), `legitimateInterestBattery` (point 4) |
| `AccessMapEntry.legalBasis` | none | text; the point and letter of Annex XIII that list the field |

Rationale:

- Annex XIII sorts the passport information into four access groups, while one IDTA-02035 aspect model can hold fields of several groups and one submodel asset carries one access policy (section 3.4.1, Annex B point 11).
- An entry names the twin level, because a technical data value can be public for the battery model (Annex XIII point 1) and restricted for an individual battery (point 4(a)).
- CX-0160 1.1.0 requires one usage purpose, `cx.circular.dpp:1`, for the passport aspect models. A payload without a mandatory restricted field fails the schema of its IDTA aspect model, and at least 10 restricted fields are mandatory in 4 of the 7 aspect models (Annex B point 19), so the access map marks the fields and keeps the aspect models unchanged.

## 5 The lifecycle notification API: the specific parts only

Part 5 describes only what the proposed lifecycle notification API adds to CX-0151. CX-0160 1.1.0 defines one notification payload, the Digital Twin Event notification of its section 4.2, and no lifecycle notification, so the column "CX-0160 1.1.0 today" reads "none" in every row of Tables 5.A to 5.D.

### 5.1 The four operations

Table 5.A, operations (Table 4.3 of draft 0.10):

| Item | CX-0160 1.1.0 today | Proposed: sender; receivers (BPNL element); when |
|---|---|---|
| `NewPassportIssued` | none | the second-life operator; MUST: the data provider of each original passport (`PassportLink.dataProviderBpnl`); after the issue of a new passport |
| `BatteryRepaired` | none | the repairer; MUST: the data provider of the passport (`manufacturerId` of the twin); after a repair and its CX-0131 repair certificate |
| `BatteryBecameWaste` | none | the waste receiver; MUST: the data provider (`manufacturerId`) and the named successor; after the take-over as waste |
| `PassportEnded` | none | the recycler; MUST: the data provider (`manufacturerId`), the manufacturer that ManufacturerIdentifier names, and the successor from whom the recycler received the battery; MAY: the data provider of each predecessor passport (`PassportLink.dataProviderBpnl`); after the recycling |

The sender sends one notification per receiver and per passport, after a contract negotiation for the receiver's asset. Where a receiver offers no asset or refuses the contract, the sender MUST NOT send and MUST record the receiver and the date; the record meets the duty to send. The receiver MUST NOT change its passport because of a notification, except by the steps of sections 2.1.3, 2.1.4, 2.1.5 and 2.1.7.

### 5.2 The MessageHeader context values

Each notification carries the MessageHeader of CX-0151, the header for message processing that the Industry Core KIT (the Tractus-X kit that documents the Industry Core standards) defines with the aspect model MessageHeaderAspect 3.0.0. The context attribute of the MessageHeader names the operation.

Table 5.B, context values:

| Item | CX-0160 1.1.0 today | Proposed context |
|---|---|---|
| `NewPassportIssued` | none | `BatteryPass-BatteryPassLifecycleNotificationAPI-NewPassportIssued:1` |
| `BatteryRepaired` | none | `BatteryPass-BatteryPassLifecycleNotificationAPI-BatteryRepaired:1` |
| `BatteryBecameWaste` | none | `BatteryPass-BatteryPassLifecycleNotificationAPI-BatteryBecameWaste:1` |
| `PassportEnded` | none | `BatteryPass-BatteryPassLifecycleNotificationAPI-PassportEnded:1` |

### 5.3 The content of each message

Every property of Table 5.C is mandatory unless marked optional. A date and time follows RFC 3339 (Date and Time on the Internet: Timestamps).

Table 5.C, message content (Table 4.4 of draft 0.10):

| Item | CX-0160 1.1.0 today | Proposed properties: name (type) |
|---|---|---|
| `NewPassportIssued` | none | `passportIdentifier` of the new passport (string); `catenaXId` of the new twin (UUID version 4); `operation` (one of the four values of `PassportLink.operation`); `operationDate` (date and time); `predecessorPassportIdentifier`, the original passport of the receiver (string) |
| `BatteryRepaired` | none | `passportIdentifier` (string); `repairDate` (date and time); `repairCertificateCatenaXId`, the CX-0131 repair certificate (UUID version 4) |
| `BatteryBecameWaste` | none | `passportIdentifier` (string); `successorBpnl` (BPNL); `successorRole` (one of the three values of `WasteResponsibility.successorRole`); `date` (date and time) |
| `PassportEnded` | none | `passportIdentifier` (string); `recyclingDate` (date and time); `recyclerBpnl` (BPNL); optional `materialRecyclingCertificateCatenaXId`, the CX-0131 material recycling certificate (UUID version 4) |

### 5.4 The notification asset

Each receiver MUST register exactly one connector asset for the lifecycle notification API and MUST expose one endpoint per operation.

Table 5.D, notification asset:

| Item | CX-0160 1.1.0 today | Proposed |
|---|---|---|
| `dct:type` | none | the proposed taxonomy name `cx-taxo:BatteryPassLifecycleNotificationAPI` |
| `cx-common:version`, the asset property that states the API version | none | `1.0` |
| Usage purposes | none | `cx.circular.dpp:1`, and the proposed `cx.circular.dpp.lifecycle:1` once CX-0152 registers the purpose |
| Endpoints | none | one POST endpoint per operation, with the operation name as the path, as the OpenAPI specification (a machine-readable description of an HTTP API) [docs/api/openAPI.yaml](https://github.com/Ichnos-Protocol/battery-passport-after-first-life/blob/main/docs/api/openAPI.yaml) defines |

CX-0151 requires an OpenAPI specification on the Tractus-X Swagger space and a taxonomy name, which the author publishes and requests once the expert group accepts the proposal. The sender finds the receiver's connector through the BPN-DID Resolution Service of CX-0167 and the decentralised identifier (DID) discovery of CX-0018 section 2.6 (decision D13), because the release CX-Neptune of Catena-X (go-live 24 November 2026) deprecates the central discovery of CX-0001 (the connector discovery service) and CX-0053 (the discovery finder and the BPN discovery service).

### 5.5 Refusal answers through the connector

Section 4.3 item 7 requires the receiver to answer a notification that the receiver cannot process with a 4xx or 5xx status and a body that states what failed, the reason and what the sender must do. Decision D18 rejects the optional error body of the Industry Core KIT, because a status code alone does not tell a rejected contract from a malformed content or an unknown passport.

The provider data plane of Tractus-X EDC 0.13.0 passes an answer 200 through unchanged and answers every other status of the backend with 500 without the backend's body (Annex B point 20). Until the expert group decides the point, a sender reads the code from the error text of the data plane where the text names one, and treats an answer without a code as a failed transfer (Annex B point 20).

## 6 Questions for the expert group

The author asks the expert group to discuss the four points of Annex D and the open point of Annex B point 20: five points with nine questions.

**D-1. Should the purchaser change the lifecycle status?** Decision D15 lets only the data provider write into a passport, although the holder discards the battery as waste and the purchaser decides a direct re-use or a resale; Art. 14(2) of Regulation (EU) 2023/1542 gives the person who legally purchased the battery, "including independent operators or waste management operators", read-only access to the battery management system data for the second-life operations, while the draft Art. 77(9) act does not give independent operators and waste management operators the battery management system data through the passport.

1. Should the purchaser, or a Business Application Provider acting for the purchaser, report status events to the data provider through the lifecycle notification API?
2. Should CX-0160-4 align the passport access with Art. 14(2)?

**D-2. Which performance information should the first-life manufacturer provide for safe second-life operations?** Decision D7 keeps the original battery model and lets the second-life operator update the performance values. Recital 68, Art. 12(2), 14(2)(c) and 74(3) give the first-life manufacturer related duties, and no stored text names performance values for safe second-life operations.

3. Should CX-0160-4 require the data provider of the first passport to offer the parameters of Annex VII and the safety information of the technical documentation to the second-life operator under a contract?

**D-3. How should a repair record a module swap?** A repair keeps the passport (decision D17), but a repair that replaces a traceable module changes the module serial numbers of the battery. No Catena-X text records a change of the bill of materials after the battery is built (Annex B point 10).

4. Should the repair record, either the CX-0131 repair certificate or a bill of materials as maintained, carry the removed and the inserted module serial numbers?
5. Which participant signs the repair record?

**D-4. Are the receivers of PassportEnded right?** No stored text obliges the recycler to notify a producer, while the producer finances the reporting (Art. 56(4)(a) and (d)) and needs the recycling result (Art. 57(5)). Decision D16 sets three mandatory receivers, and Table 4.3 lets the recycler notify the data provider of each predecessor passport.

6. Is the list of receivers complete?
7. Does the nameplate manufacturer reach the producer when an importer placed the battery on the market (Annex B point 13)?
8. Should the notice to the data providers of the predecessor passports become a SHOULD?

**Annex B point 20. How should a refusal pass through the connector?** Tractus-X EDC 0.13.0 loses the refusal code and the descriptive body (part 5 of the proposal). Annex B point 20 names two options: the data plane of the Catena-X connector passes the status and the body of a backend refusal through to the data consumer for notification APIs, or the notification API answers every refusal with 200 and a refusal object in the body.

9. Which of the two options should Catena-X adopt?

## NOTICE

This work is licensed under the [CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/legalcode).

- SPDX-License-Identifier: CC-BY-4.0
- SPDX-FileCopyrightText: 2026 Ichnos Protocol Pte. Ltd.
- SPDX-FileCopyrightText: 2026 Contributors to the Eclipse Foundation
- Source URL: https://github.com/Ichnos-Protocol/battery-passport-after-first-life/blob/main/docs/proposal/Proposal_to_the_DPP_Expert_Group.md
