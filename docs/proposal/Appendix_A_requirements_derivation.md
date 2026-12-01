# Appendix A: Requirements derivation (Automotive SPICE)

> *Appendix A is non-normative*

## A.1 Introduction

Appendix A shows how the requirements registry of the reference implementation derives each data exchange of part 2 of the proposal from the texts of the external parties and from the decisions of the author. The derivation shows why each data exchange carries its rules, its models and its notifications. The rules themselves are in draft 0.10 of CX-0160-4 (Battery Passport after the First Passport), which the proposal attaches.

The requirements registry is the only source of Appendix A. The full registry, with every attribute, trace and verification measure, is published at https://github.com/Ichnos-Protocol/battery-passport-after-first-life/tree/main/requirements.

The script `scripts/export-derivation.mjs` generates Appendix A from the registry and from the seed file `docs/proposal/derivation_exchanges.json`. The seed file assigns each system requirement and each process requirement to one group, with a one-line reason, and names the decisions that no data exchange carries. A manual change of Appendix A is lost at the next run of the script.

The registry follows the process levels of Automotive SPICE 4.0 (Automotive Software Process Improvement and Capability Determination). Appendix A uses the following levels:

| Level of Automotive SPICE 4.0 | Records of the registry |
|---|---|
| SYS.1 Requirements Elicitation | the stakeholder requirements (StR), each quoted from a text of an external party, and the decisions (Q) of the author |
| SYS.2 System Requirements Analysis | the system requirements (SyR), which state how the system meets the stakeholder requirements, and the process requirements (PrR), which state how the system is built |
| SYS.3 System Architectural Design | the system elements and their interfaces, to which the system requirements are allocated |
| SWE.1 Software Requirements Analysis | the software requirements (SwR) of each system element |
| SYS.5 System Verification, SWE.4 Software Unit Verification, SWE.5 Software Component Verification and Integration Verification, SWE.6 Software Verification | the verification measures (VM) that prove the system, process and software requirements |

Each section of A.3 covers one data exchange or one group of requirements that no single data exchange carries. The script starts from the system and process requirements that the seed file assigns to the section. The script then derives upwards the stakeholder requirements and the decisions on which the system and process requirements rest, and downwards the software requirements that refine them and the verification measures that verify them. A record that several sections reach is listed in full in the first section in the order E1 New passport notice, E2 Predecessor links, E3 Forward link, E4 Repair notice, E5 Waste notice to the data provider and the successor, E6 Recycling notice to the data provider, the manufacturer and the successor, E7 Sharing by the purchaser through a Business Application Provider, E8 The access map, E9 Individual battery information to the purchaser's application, New passport content, Shared rules, Outside the exchanges of CX-0160-4, Reference implementation. Every later section names the record with the word "see" and the first section. Each quote of a stakeholder requirement is verbatim and holds at most 40 words. The column "Chosen option" gives the answer of a decision in one or two sentences, and the decision record of the registry holds the full answer. Section A.5 lists the decisions that no data exchange carries.

## A.2 Counts

Table A.1 counts the active records of the registry per level. Retired records are not counted.

Table A.1, records per level:

| Level | Records | Count |
|---|---|---|
| SYS.1 Requirements Elicitation | stakeholder requirements (StR) | 56 |
| SYS.1 Requirements Elicitation | decisions of the author (Q): 34 answered, 17 open | 51 |
| SYS.2 System Requirements Analysis | system requirements (SyR) | 80 |
| SYS.2 System Requirements Analysis | process requirements (PrR) | 18 |
| SYS.3 System Architectural Design | system elements and interfaces | 10 elements, 12 interfaces |
| SWE.1 Software Requirements Analysis | software requirements (SwR) | 102 |
| SYS.5 System Verification | verification measures of the system and process requirements | 90 |
| SWE.4 Software Unit Verification | unit verification measures | 10 |
| SWE.5 Software Component Verification and Integration Verification | component and integration verification measures | 75 |
| SWE.6 Software Verification | verification measures on the integrated software | 3 |

Table A.2 counts the stakeholder requirements per external party. A stakeholder requirement that quotes several parties is counted for each party, and 9 of the 56 stakeholder requirements quote more than one party.

Table A.2, stakeholder requirements per external party:

| External party | Stakeholder requirements |
|---|---|
| EU legislation | 44 |
| DIN DKE SPEC 99100 | 13 |
| Catena-X | 8 |

Table A.3 counts the records that each section of A.3 lists first. A record that an earlier section lists is not counted again.

Table A.3, first listings per section:

| Data exchange or group | Stakeholder requirements | Decisions | System and process requirements | Software requirements | Verification measures |
|---|---|---|---|---|---|
| E1 New passport notice | 10 | 5 | 8 | 8 | 12 |
| E2 Predecessor links | 8 | 13 | 11 | 13 | 15 |
| E3 Forward link | 1 | 0 | 4 | 4 | 8 |
| E4 Repair notice | 3 | 0 | 2 | 2 | 4 |
| E5 Waste notice to the data provider and the successor | 2 | 1 | 6 | 7 | 9 |
| E6 Recycling notice to the data provider, the manufacturer and the successor | 3 | 3 | 6 | 8 | 13 |
| E7 Sharing by the purchaser through a Business Application Provider | 3 | 3 | 9 | 9 | 18 |
| E8 The access map | 5 | 7 | 5 | 6 | 13 |
| E9 Individual battery information to the purchaser's application | 1 | 0 | 5 | 5 | 10 |
| New passport content | 6 | 0 | 3 | 4 | 3 |
| Shared rules | 10 | 4 | 17 | 22 | 41 |
| Outside the exchanges of CX-0160-4 | 4 | 2 | 9 | 14 | 19 |
| Reference implementation | 0 | 0 | 13 | 0 | 13 |
| Decisions not tied to an exchange (A.5) | 0 | 9 | 0 | 0 | 0 |

## A.3 Derivation per data exchange

### E1 New passport notice

The second-life operator sends NewPassportIssued to the data provider of each original passport. The rules of the data exchange E1 New passport notice are in draft 0.10 of CX-0160-4, sections 2.1.1, 2.3 (LC-3a, LC-3b and LC-5a) and 4.3, and part 2 of the proposal.

**Stakeholder requirements.** The data exchange E1 New passport notice rests on 10 stakeholder requirements.

| Stakeholder requirement | Source | Quote |
|---|---|---|
| StR-DATA-005 (Data shared with a third party at the user's request) | Regulation (EU) 2023/2854 (Data Act), Art. 5(1) | "Upon request by a user, or by a party acting on behalf of a user the data holder shall make available readily available data, as well as the relevant metadata necessary to interpret and use those data, to a third ..." |
| StR-LIFE-014 (Preparation for re-use or repurposing only for a waste battery) | Regulation (EU) 2023/1542 concerning batteries and waste batteries, Art. 3(1), point (30) (the requirement quotes DIN DKE SPEC 99100 and EU legislation) | "'preparation for repurposing' means any operation, by which a waste battery, or parts thereof, is prepared so that it can be used for a different purpose or application than that for which it was originally designed" |
| StR-LIFE-015 (Repurposing only for a battery that is not waste) | Regulation (EU) 2023/1542 concerning batteries and waste batteries, Art. 3(1), point (31) | "'repurposing' means any operation that results in a battery, that is not a waste battery, or parts thereof being used for a purpose or application other than that for which the battery was originally designed" |
| StR-LIFE-016 (Repurposing requires a purpose different from the original) | Regulation (EU) 2023/1542 concerning batteries and waste batteries, Art. 3(1), point (30) | "'preparation for repurposing' means any operation, by which a waste battery, or parts thereof, is prepared so that it can be used for a different purpose or application than that for which it was originally designed" |
| StR-LIFE-017 (Remanufacturing requires the original purpose) | Regulation (EU) 2023/1542 concerning batteries and waste batteries, Art. 3(1), point (32) | "results in the battery being used for the same purpose or application as the one for which the battery was originally designed" |
| StR-LIFE-018 (Preparation for re-use requires the original purpose) | DIN DKE SPEC 99100, Requirements for data attributes of the ..., 3.45 (re-use, from Directive 2008/98/EC Art. 3(13)) | "operation by which products or components that are not waste are used again for the same purpose for which they were conceived" |
| StR-LIFE-019 (New passport when a treated battery is placed on the market again) | Regulation (EU) 2023/1542 concerning batteries and waste batteries, Art. 77(7), first subparagraph (the requirement quotes DIN DKE SPEC 99100 and EU legislation) | "Such battery shall have a new battery passport linked to the battery passport or passports of the original battery or batteries." |
| StR-LIFE-020 (New passport linked to the original passport) | Regulation (EU) 2023/1542 concerning batteries and waste batteries, Art. 77(7), first subparagraph | "Such battery shall have a new battery passport linked to the battery passport or passports of the original battery or batteries." |
| StR-LIFE-049 (Responsibility moves to the operator placing it on the market again) | Regulation (EU) 2023/1542 concerning batteries and waste batteries, Art. 77(7), first subparagraph | "the responsibility for the fulfilment of the obligations under paragraph 4 of this Article shall be transferred to the economic operator that has placed that battery on the market or has put it into service." |
| StR-PASS-972 (Passport data stored for the responsible or an authorised economic operator) | Regulation (EU) 2023/1542 concerning batteries and waste batteries, Art. 78(c) | "the data included in the battery passport shall be stored by the economic operator responsible for the fulfilment of the obligations under Article 77(4) or (7), or by operators authorised to act on their behalf" |

**Decisions.** The data exchange E1 New passport notice depends on 5 decisions of the author.

| Decision | Chosen option |
|---|---|
| Q-021 (the reuse action that creates a new passport) | Yes. The lifecycle action that creates a new passport is preparation for re-use, accepted only for a waste battery, as invariant 5 and Art. 77(7) name it. |
| Q-022 (whether waste status and recycling are recorded as separate events) | Yes. The system records the change of a battery's status to waste when the battery becomes waste, with the transfer of responsibility of Art. 77(7) second subparagraph, and records recycling as a separate later event that ends the passport (Art. 77(8)). |
| Q-034 (whether the battery regulation requirements bind the delivered dataset) | A requirement elicited from Regulation (EU) 2023/1542, from DIN DKE SPEC 99100, from a delegated act or from a Catena-X text binds where its trace leads: its system and software requirements, with their perimeter and allocation, decide whether the data layer ... |
| Q-1008 (whether the original passport records a link to its successor passport) | The new passport links back to the original passport or passports, as Art. 77(7) requires. |
| Q-1011 (whether the reference implementation builds use case UC-5) | The reference implementation of step 8 builds use case UC-5a (the notices of the lifecycle events) and UC-5b (the purchase of degradation data from second-life operators). |

**System and process requirements.** The seed file assigns 8 system and process requirements to the data exchange E1 New passport notice.

| System or process requirement | Title |
|---|---|
| SyR-LIFE-013 | Preparation for re-use or repurposing admitted only for waste |
| SyR-LIFE-014 | Repurposing admitted only for a battery that is not waste |
| SyR-LIFE-015 | Repurposing admitted only for a purpose different from the original |
| SyR-LIFE-016 | Remanufacturing admitted only for the original purpose |
| SyR-LIFE-017 | Preparation for re-use admitted only for the original purpose |
| SyR-LIFE-018 | New passport dataset for a treated battery placed on the market again |
| SyR-LIFE-048 | Responsibility moves to the operator placing the battery again |
| SyR-LIFE-138 | Original issuer notified of a new passport under contract |

**Software requirements.** 8 software requirements refine the system requirements of the data exchange E1 New passport notice, and 8 of the software requirements are first listed in the data exchange E1 New passport notice.

| Software requirement | Title |
|---|---|
| SwR-CXCLIENT-176 | NewPassportIssued sent to each original passport's data provider under contract |
| SwR-DATASET-087 | Operations admitted only from the statuses the admission table allows |
| SwR-DATASET-091 | Operations admitted by comparing current and original purpose |
| SwR-DATASET-092 | Original purpose and each later purpose recorded with their dates |
| SwR-DATASET-093 | New dataset created for a treated battery placed on the market again |
| SwR-DATASET-116 | Responsibility of a new dataset given to the operator placing it again |
| SwR-RDB-073 | Timeline of responsible economic operators held per passport |
| SwR-TWINS-110 | A new PartInstance twin for a treated battery placed again |

**Verification measures.** 12 verification measures verify the system, process and software requirements of the data exchange E1 New passport notice, and 12 of the measures are first counted in the data exchange E1 New passport notice.

### E2 Predecessor links

The second-life operator publishes on the new digital twin the lifecycle submodel with one predecessor link per original passport. The IDTA DPP Metadata (IDTA-02099-1) of the new passport carries the passport identifier and the battery identifier. The rules of the data exchange E2 Predecessor links are in draft 0.10 of CX-0160-4, sections 2.1.1 items 2 to 5, 2.1.2, 2.2 item 7 and 3.2, and part 2 of the proposal.

**Stakeholder requirements.** The data exchange E2 Predecessor links rests on 10 stakeholder requirements.

| Stakeholder requirement | Source | Quote |
|---|---|---|
| StR-CXD-963 (Digital twin for each serialized part instance and batch to be traced) | CX-0127 Industry Core: Part Instance, 2.1.4 Digital twins and specific asset IDs | "A digital twin is required for each single instance of a just-in-sequence-part or vehicle and each batch to be traced." |
| StR-CXD-964 (As-built bill of material may reference a child's part type twin) | CX-0127 Industry Core: Part Instance, 3.4.1 Introduction (SingleLevelBomAsBuilt) | "it is in a second priority possible to reference the part type twin of the child item instead." |
| StR-CXD-965 (As-built usage never references a parent's part type twin) | CX-0127 Industry Core: Part Instance, 3.5.1 Introduction (SingleLevelUsageAsBuilt) | "even if it would be possible to reference a part type twin of the parent part instead, no reference will be made." |
| StR-DPP-002 (Unique identifier uploaded to the registry by the economic operator) | Regulation (EU) 2024/1781 (Ecodesign for Sustainable Products Regulation), Art. 78 (new Art. 77(10) of Regulation (EU) 2023/1542) | "The economic operator placing the battery on the market or putting it into service shall upload the unique identifier in the registry referred to in Article 13(1)" |
| StR-LIFE-021 (Remanufactured passport linked to every original passport) | Regulation (EU) 2023/1542 concerning batteries and waste batteries, Art. 77(7), first subparagraph | "Such battery shall have a new battery passport linked to the battery passport or passports of the original battery or batteries." |
| StR-LIFE-027 (New unique identifier for the new passport) | Regulation (EU) 2023/1542 concerning batteries and waste batteries, Art. 77(3) | "The battery passport shall be accessible through the QR code referred to in Article 13(6) which links to a unique identifier that the economic operator placing the battery on the market shall attribute to it." |
| StR-PASS-069 (Battery status: legitimate-interest access) | DIN DKE SPEC 99100, Requirements for data attributes of the ..., 6.1.3.7 d) (the requirement quotes DIN DKE SPEC 99100 and EU legislation) | "The information on the battery status must be accessible only to persons with a legitimate interest." |
| StR-PASS-961 (Individual battery information readable by the purchaser and the purchaser's agent) | Regulation (EU) 2023/1542 concerning batteries and waste batteries, Annex XIII, point 4 | "A battery passport shall include the following specific information and data relating to an individual battery, which shall be accessible only to persons with a legitimate interest:" |

The following stakeholder requirements are listed first in an earlier section of A.3: StR-LIFE-019 (New passport when a treated battery is placed on the market again), see E1; StR-LIFE-020 (New passport linked to the original passport), see E1.

**Decisions.** The data exchange E2 Predecessor links depends on 15 decisions of the author.

| Decision | Chosen option |
|---|---|
| Q-023 (whether a new passport may link to several original passports) | Yes. The new passport after preparation for re-use, preparation for repurposing or repurposing may link to one or more original passports, as invariant 5 states for all four operations and Art. 77(7) states in the stored text. |
| Q-028 (the passport state of a remanufacturing donor battery) | A remanufacturing donor's passport is both superseded and waste: the remanufacturing marks the donor's passport superseded, and the recycling of the donor's remaining parts later marks the same passport waste. |
| Q-030 (the access tier for a battery's repair history) | Open: the registry records no answer yet. |
| Q-035 (whether the DIN additions bind the delivered dataset) | The same answer as Q-034 covers the DIN DKE SPEC 99100 additions, which Francesco names among the elicitation sources: each DIN requirement binds where its trace leads, and no requirement changes its perimeter on this question. |
| Q-041 (whether remanufacturing source passports must share a battery model) | The project drops the rule that the source passports of a remanufacturing share one battery model. |
| Q-042 (whether a donor battery may supply several remanufactured batteries) | One donor battery may supply several remanufactured batteries, so several new passports may name the same predecessor passport, and no rule limits their number. |
| Q-202 (the carrier for lifecycle data the aspect models lack) | Option 1: the additional aspect model BatteryPassportLifecycle of the proposal CX-0160-4 carries the predecessor links with their operation, the waste successor and the end of the passport, and the aspect model BatteryPassportSuccessors carries the forward links, from which the superseded state follows. |
| Q-969 (whether a new passport keeps the battery's unique identifier) | A battery that receives a new battery passport because it is placed on the market again after preparation for re-use, preparation for repurposing, repurposing or remanufacturing receives a new unique identifier, which differs from the identifier of every original passport ... |
| Q-971 (whether operators without passport responsibility may record passport information) | Open: the registry records no answer yet. |
| Q-998 (whether the dataset keeps the link to the predecessor passport after the CX-Neptune go-live) | The delivered dataset keeps the link from a new battery passport to the passport of each original battery after the CX-Neptune go-live, although CX-0160 1.1.0 and its models carry no predecessor property. |
| Q-1002 (who reads the state of health and battery status under the draft Article 77(9) act) | The target design follows draft Article 1(4) of the Article 77(9) implementing act (SRC-EU-DRAFT-IMPL-77-9) once the Commission adopts the act: the Annex XIII point 4 data of an individual battery (performance and durability values, state of health, battery status ... |
| Q-1009 (whether a new passport after a second-life operation is a new registration in the EU registry) | The new passport of a battery placed on the market again is a new registration in the registry of digital product passports, with the new unique identifier of decision Q-969, which the second-life operator uploads (Art. 77(10) of Regulation (EU) 2023/1542 ... The decision record adds a note. |
| Q-1012 (whether the battery identifier changes when a new passport is issued) | The passport identifier is new for every new passport; the battery identifier persists after preparation for re-use and after repurposing of one battery; a battery remanufactured or assembled from several batteries gets a new battery identifier. |

The following decisions are listed first in an earlier section of A.3: Q-034 (whether the battery regulation requirements bind the delivered dataset), see E1; Q-1008 (whether the original passport records a link to its successor passport), see E1.

**System and process requirements.** The seed file assigns 11 system and process requirements to the data exchange E2 Predecessor links.

| System or process requirement | Title |
|---|---|
| SyR-CXD-220 | Digital twin created for each serialized part and batch to be traced |
| SyR-CXD-221 | New digital twin for a battery that receives a new passport |
| SyR-CXD-222 | As-built bill of material may reference a child's part type twin |
| SyR-CXD-223 | As-built usage never references a parent's part type twin |
| SyR-LIFE-019 | New passport dataset links to each original battery's passport |
| SyR-LIFE-020 | Remanufactured dataset links every original battery's passport |
| SyR-LIFE-021 | Re-use and repurposing datasets link one or more original passports |
| SyR-LIFE-024 | Original passport kept, superseded relation held in the lineage records |
| SyR-LIFE-026 | New unique identifier attributed by the operator to the new passport |
| SyR-LIFE-131 | New passport delivered as a passport of its own, not a version |
| SyR-PASS-236 | Lifecycle record offered only to purchaser, operators and authorities |

**Software requirements.** 13 software requirements refine the system requirements of the data exchange E2 Predecessor links, and 13 of the software requirements are first listed in the data exchange E2 Predecessor links.

| Software requirement | Title |
|---|---|
| SwR-CXCLIENT-182 | Lifecycle record offer restricted to purchaser, operators and authorities |
| SwR-DATASET-094 | New dataset carries a resolving link to the original passport |
| SwR-DATASET-095 | Remanufactured dataset links the passport of every original battery |
| SwR-DATASET-096 | Re-use and repurposing datasets accepted only with one or more links |
| SwR-DATASET-098 | Original dataset kept and marked as superseded by the new one |
| SwR-DATASET-100 | New dataset given an identifier different from every original |
| SwR-DATASET-126 | Lifecycle data delivered beside the seven aspects in the decided carrier |
| SwR-DATASET-193 | New passport served under its own DPP Metadata identifier |
| SwR-TWINS-111 | New PartInstance links each original battery, resolving in the registry |
| SwR-TWINS-153 | PartInstance twin registered for each traced item |
| SwR-TWINS-154 | New PartInstance twin registered for a new passport, originals untouched |
| SwR-TWINS-155 | As-built child item may reference a PartType twin |
| SwR-TWINS-156 | As-built usage parents taken only from part instance edges |

**Verification measures.** 19 verification measures verify the system, process and software requirements of the data exchange E2 Predecessor links, and 15 of the measures are first counted in the data exchange E2 Predecessor links.

### E3 Forward link

The data provider of an original passport may publish the successors submodel after NewPassportIssued. The rules of the data exchange E3 Forward link are in draft 0.10 of CX-0160-4, sections 2.1.3 and 3.3, and part 2 of the proposal.

**Stakeholder requirements.** The data exchange E3 Forward link rests on 5 stakeholder requirements.

| Stakeholder requirement | Source | Quote |
|---|---|---|
| StR-PASS-005 (Only the responsible or an authorised operator changes the dataset) | Regulation (EU) 2023/1542 concerning batteries and waste batteries, Art. 77(4) | "It may give written authorisation to any other operator to act on its behalf." |

The following stakeholder requirements are listed first in an earlier section of A.3: StR-LIFE-020 (New passport linked to the original passport), see E1; StR-PASS-069 (Battery status: legitimate-interest access), see E2; StR-PASS-961 (Individual battery information readable by the purchaser and the purchaser's agent), see E2; StR-PASS-972 (Passport data stored for the responsible or an authorised economic operator), see E1.

**Decisions.** The data exchange E3 Forward link depends on 3 decisions of the author.

The following decisions are listed first in an earlier section of A.3: Q-998 (whether the dataset keeps the link to the predecessor passport after the CX-Neptune go-live), see E2; Q-1002 (who reads the state of health and battery status under the draft Article 77(9) act), see E2; Q-1008 (whether the original passport records a link to its successor passport), see E1.

**System and process requirements.** The seed file assigns 4 system and process requirements to the data exchange E3 Forward link.

| System or process requirement | Title |
|---|---|
| SyR-LIFE-130 | Only the original issuer writes into an original passport |
| SyR-LIFE-139 | Original issuer may add a forward link to its own passport |
| SyR-LIFE-150 | Last battery status kept on a superseded original passport |
| SyR-PASS-232 | Forward link offered to the issuer's authorised recipients and authorities |

**Software requirements.** 4 software requirements refine the system requirements of the data exchange E3 Forward link, and 4 of the software requirements are first listed in the data exchange E3 Forward link.

| Software requirement | Title |
|---|---|
| SwR-DATASET-192 | Lineage step writes no link into an original passport row |
| SwR-DATASET-197 | Forward link added on the original data provider's request |
| SwR-DATASET-198 | Successors record served as a submodel of its own |
| SwR-DATASET-205 | Original passport's status kept when a new passport supersedes it |

**Verification measures.** 8 verification measures verify the system, process and software requirements of the data exchange E3 Forward link, and 8 of the measures are first counted in the data exchange E3 Forward link.

### E4 Repair notice

The repairer sends BatteryRepaired to the data provider of the passport. The rules of the data exchange E4 Repair notice are in draft 0.10 of CX-0160-4, sections 2.1.4 and 4.3, and part 2 of the proposal.

**Stakeholder requirements.** The data exchange E4 Repair notice rests on 3 stakeholder requirements.

| Stakeholder requirement | Source | Quote |
|---|---|---|
| StR-LIFE-043 (Repair sets the status re-used) | DIN DKE SPEC 99100, Requirements for data attributes of the ..., 6.1.3.7 g) | "The repair of a battery shall be made transparent and be recorded as "repaired" under the battery status "re-used"" |
| StR-LIFE-044 (Repair recorded with the description repaired) | DIN DKE SPEC 99100, Requirements for data attributes of the ..., 6.1.3.7 g) | "The repair of a battery shall be made transparent and be recorded as "repaired" under the battery status "re-used"" |
| StR-LIFE-045 (Repair history included in the passport) | DIN DKE SPEC 99100, Requirements for data attributes of the ..., 6.1.3.7 f) | "Additionally to the battery status, the battery's repair history shall be included" |

**Decisions.** The data exchange E4 Repair notice depends on no decision of the author.

**System and process requirements.** The seed file assigns 2 system and process requirements to the data exchange E4 Repair notice.

| System or process requirement | Title |
|---|---|
| SyR-LIFE-145 | Repair notified to the data provider of the passport |
| SyR-LIFE-146 | Repair certificate held as the record of the repair |

**Software requirements.** 2 software requirements refine the system requirements of the data exchange E4 Repair notice, and 2 of the software requirements are first listed in the data exchange E4 Repair notice.

| Software requirement | Title |
|---|---|
| SwR-CXCLIENT-180 | BatteryRepaired sent to the data provider of the repaired battery's passport |
| SwR-DATASET-202 | Repair entry stored with the repair certificate's catenaXId |

**Verification measures.** 4 verification measures verify the system, process and software requirements of the data exchange E4 Repair notice, and 4 of the measures are first counted in the data exchange E4 Repair notice.

### E5 Waste notice to the data provider and the successor

The waste receiver sends BatteryBecameWaste to the data provider of the passport and to the successor, and the data provider sets the waste status. The rules of the data exchange E5 Waste notice to the data provider and the successor are in draft 0.10 of CX-0160-4, sections 2.1.5, 2.1.6 and 4.3, and part 2 of the proposal.

**Stakeholder requirements.** The data exchange E5 Waste notice to the data provider and the successor rests on 4 stakeholder requirements.

| Stakeholder requirement | Source | Quote |
|---|---|---|
| StR-LIFE-009 (Status waste recorded on the battery passport) | Regulation (EU) 2023/1542 concerning batteries and waste batteries, Art. 77(7), second subparagraph (the requirement quotes DIN DKE SPEC 99100 and EU legislation) | "Where the status of a battery changes to that of a waste battery" |
| StR-LIFE-050 (Responsibility moves when the battery becomes waste) | Regulation (EU) 2023/1542 concerning batteries and waste batteries, Art. 77(7), second subparagraph | "Where the status of a battery changes to that of a waste battery, the responsibility for the fulfilment of the obligations under paragraph 4 of this Article shall be transferred either to the producer the producer responsibility organisation, or the ..." |

The following stakeholder requirements are listed first in an earlier section of A.3: StR-LIFE-019 (New passport when a treated battery is placed on the market again), see E1; StR-LIFE-021 (Remanufactured passport linked to every original passport), see E2.

**Decisions.** The data exchange E5 Waste notice to the data provider and the successor depends on 4 decisions of the author.

| Decision | Chosen option |
|---|---|
| Q-1007 (which producer takes over the passport of a second-life battery that becomes waste) | When a battery becomes waste, the passport responsibility of Art. 77(7), second subparagraph, goes to the producer of the passport that is current at that moment (or its producer responsibility organisation or selected waste management operator) ... |

The following decisions are listed first in an earlier section of A.3: Q-022 (whether waste status and recycling are recorded as separate events), see E1; Q-028 (the passport state of a remanufacturing donor battery), see E2; Q-034 (whether the battery regulation requirements bind the delivered dataset), see E1.

**System and process requirements.** The seed file assigns 6 system and process requirements to the data exchange E5 Waste notice to the data provider and the successor.

| System or process requirement | Title |
|---|---|
| SyR-LIFE-008 | Status waste set on the existing passport, with no new passport |
| SyR-LIFE-049 | Responsibility moves to a named successor when the battery becomes waste |
| SyR-LIFE-129 | Producer of the current passport takes over a waste battery's passport |
| SyR-LIFE-132 | Remanufacturing donor's passport later accepts the status waste |
| SyR-LIFE-147 | Waste status notified to the data provider and the named successor |
| SyR-LIFE-148 | Successor, successor's role and date of the waste status held |

**Software requirements.** 7 software requirements refine the system requirements of the data exchange E5 Waste notice to the data provider and the successor, and 7 of the software requirements are first listed in the data exchange E5 Waste notice to the data provider and the successor.

| Software requirement | Title |
|---|---|
| SwR-CXCLIENT-181 | BatteryBecameWaste sent to the data provider and the named successor |
| SwR-DATASET-085 | Status waste set on the existing dataset without a new passport |
| SwR-DATASET-086 | Change to waste accepted only with a named responsible successor |
| SwR-DATASET-191 | Waste step records the named successor, never the actor as manufacturer |
| SwR-DATASET-194 | Remanufacturing donor accepted for the waste status |
| SwR-DATASET-203 | Successor, role and date stored with the waste status |
| SwR-RDB-074 | Change to waste refused without a named successor |

**Verification measures.** 13 verification measures verify the system, process and software requirements of the data exchange E5 Waste notice to the data provider and the successor, and 9 of the measures are first counted in the data exchange E5 Waste notice to the data provider and the successor.

### E6 Recycling notice to the data provider, the manufacturer and the successor

The recycler sends PassportEnded to the data provider of the passport, to the manufacturer that the nameplate names and to the successor, and the data provider records endOfPassport in the lifecycle submodel. The rules of the data exchange E6 Recycling notice to the data provider, the manufacturer and the successor are in draft 0.10 of CX-0160-4, sections 2.1.7 and 4.3, and part 2 of the proposal.

**Stakeholder requirements.** The data exchange E6 Recycling notice to the data provider, the manufacturer and the successor rests on 5 stakeholder requirements.

| Stakeholder requirement | Source | Quote |
|---|---|---|
| StR-LIFE-012 (Recycling ends the battery passport) | Regulation (EU) 2023/1542 concerning batteries and waste batteries, Art. 77(8) | "A battery passport shall cease to exist after the battery has been recycled." |
| StR-LIFE-116 (Recovery of materials reported by the recycler) | Regulation (EU) 2023/1542 concerning batteries and waste batteries, Art. 75(5)(c) | "(c) data on recycling efficiency for waste batteries, recovery of materials from waste batteries and the destination and yield of the final output fractions." |
| StR-LIFE-962 (First recycler reports the information of the whole recycling chain) | Regulation (EU) 2023/1542 concerning batteries and waste batteries, Art. 75(5), second subparagraph | "Where recycling operations are carried out at more than one facility, the first recycler shall be responsible for collecting the information and reporting that information to the competent authorities." |

The following stakeholder requirements are listed first in an earlier section of A.3: StR-LIFE-020 (New passport linked to the original passport), see E1; StR-PASS-005 (Only the responsible or an authorised operator changes the dataset), see E3.

**Decisions.** The data exchange E6 Recycling notice to the data provider, the manufacturer and the successor depends on 7 decisions of the author.

| Decision | Chosen option |
|---|---|
| Q-025 (access to the record of a recycled battery's ended passport) | Open: the registry records no answer yet. |
| Q-961 (how the passport service provider learns a passport ended) | Open: the registry records no answer yet. |
| Q-1006 (how the producers of a battery learn its recycling result after re-use or remanufacturing) | The first recycler, or the treatment operator acting for the producer, sends a CX-0151 notification with the end of the passport and the recovered materials recorded for the battery to the producer of the passport that the recycling ends ... The decision record adds a note. |

The following decisions are listed first in an earlier section of A.3: Q-034 (whether the battery regulation requirements bind the delivered dataset), see E1; Q-971 (whether operators without passport responsibility may record passport information), see E2; Q-1007 (which producer takes over the passport of a second-life battery that becomes waste), see E5; Q-1008 (whether the original passport records a link to its successor passport), see E1.

**System and process requirements.** The seed file assigns 6 system and process requirements to the data exchange E6 Recycling notice to the data provider, the manufacturer and the successor.

| System or process requirement | Title |
|---|---|
| SyR-LIFE-011 | Recycling ends the battery's passport dataset |
| SyR-LIFE-127 | End of a recycled battery's passport made known to the provider |
| SyR-LIFE-141 | Passport's data provider, nameplate manufacturer and successor notified of the recycling |
| SyR-LIFE-142 | Predecessor issuers may be notified of the recycling under contract |
| SyR-LIFE-144 | End of the passport recorded without the successor's authorisation |
| SyR-LIFE-149 | Date of the recycling and the recycler held in the ended passport |

**Software requirements.** 8 software requirements refine the system requirements of the data exchange E6 Recycling notice to the data provider, the manufacturer and the successor, and 8 of the software requirements are first listed in the data exchange E6 Recycling notice to the data provider, the manufacturer and the successor.

| Software requirement | Title |
|---|---|
| SwR-BGWORK-020 | End of a recycled battery's passport sent in time |
| SwR-CXCLIENT-110 | Recycling withdraws the passport dataset offers |
| SwR-CXCLIENT-111 | End of a recycled battery's passport made known to the provider |
| SwR-CXCLIENT-178 | PassportEnded sent to the data provider, nameplate manufacturer and successor |
| SwR-CXCLIENT-179 | PassportEnded may be sent to predecessor data providers under contract |
| SwR-DATASET-089 | Recycling ends the dataset, no longer current and closed to change |
| SwR-DATASET-201 | End of the passport exempt from the successor authorisation check |
| SwR-DATASET-204 | Recycling date and recycler stored as the end of the passport |

**Verification measures.** 16 verification measures verify the system, process and software requirements of the data exchange E6 Recycling notice to the data provider, the manufacturer and the successor, and 13 of the measures are first counted in the data exchange E6 Recycling notice to the data provider, the manufacturer and the successor.

### E7 Sharing by the purchaser through a Business Application Provider

The application acting for the purchaser shares the individual battery information in the lifecycle use cases LC-1, LC-2 and LC-5b. The rules of the data exchange E7 Sharing by the purchaser through a Business Application Provider are in draft 0.10 of CX-0160-4, sections 2.2 items 3, 5 and 6 and 2.3, and part 2 of the proposal.

**Stakeholder requirements.** The data exchange E7 Sharing by the purchaser through a Business Application Provider rests on 6 stakeholder requirements.

| Stakeholder requirement | Source | Quote |
|---|---|---|
| StR-DATA-003 (Data obtainable on a simple electronic request where technically feasible) | Regulation (EU) 2023/2854 (Data Act), Art. 4(1) | "This shall be done on the basis of a simple request through electronic means where technically feasible." |
| StR-PASS-969 (Reselling purchaser may share individual battery information with prospective purchasers) | Draft Commission Implementing Regulation laying down rules for the application ..., draft Art. 77(9) act, Art. 2(4)(c) | "The persons referred to in Article 1(4) may share the information referred to point 4 of Annex XIII to Regulation (EU) 2023/1542 with prospective purchasers of the battery, with the market surveillance authorities and with the competent authorities responsible for ..." |
| StR-PASS-970 (Economic operator may authorise sharing of restricted information) | Draft Commission Implementing Regulation laying down rules for the application ..., draft Art. 77(9) act, Art. 2(4)(e) | "The economic operator placing the battery on the market may authorise the persons referred to in Article 1(1), (2) and (4) to share or publish the information referred to in point 2(a) to (c) and point 4 of Annex XIII" |

The following stakeholder requirements are listed first in an earlier section of A.3: StR-DATA-005 (Data shared with a third party at the user's request), see E1; StR-LIFE-049 (Responsibility moves to the operator placing it on the market again), see E1; StR-PASS-972 (Passport data stored for the responsible or an authorised economic operator), see E1.

**Decisions.** The data exchange E7 Sharing by the purchaser through a Business Application Provider depends on 5 decisions of the author.

| Decision | Chosen option |
|---|---|
| Q-018 (authority access to state of health and battery status information) | Answered; the decision record of the registry holds the full answer. |
| Q-026 (whether a new passport gets the new manufacturer's battery model) | The new passport of a battery placed on the market again after preparation for re-use, preparation for repurposing, repurposing or remanufacturing keeps the battery model of the original battery and holds the treating operator as its manufacturer of record on the passport itself. |
| Q-1010 (who authorises the wider sharing of a second-life battery's passport data) | Option A for the individual battery information of Annex XIII point 4: the second-life operator, which is responsible for the new passport, authorises its wider sharing under Art. 2(4)(e) of the draft Art. 77(9) act. |

The following decisions are listed first in an earlier section of A.3: Q-1002 (who reads the state of health and battery status under the draft Article 77(9) act), see E2; Q-1011 (whether the reference implementation builds use case UC-5), see E1.

**System and process requirements.** The seed file assigns 9 system and process requirements to the data exchange E7 Sharing by the purchaser through a Business Application Provider.

| System or process requirement | Title |
|---|---|
| SyR-CXD-218 | Issuer's contract negotiation for individual battery information without a manual step |
| SyR-CXD-219 | Transfer of individual battery information to the issuer without a manual step |
| SyR-PASS-215 | Individual battery information shared with the passport issuer under contract |
| SyR-PASS-216 | Reselling purchaser shares individual battery information with a prospective purchaser |
| SyR-PASS-217 | Reselling purchaser shares individual battery information with the named authorities |
| SyR-PASS-227 | Economic operator may authorise wider sharing of restricted information |
| SyR-PASS-228 | Second-life operator authorises wider sharing of the new passport's battery information |
| SyR-PASS-233 | Degradation data of a second-life battery offered to the original issuer |
| SyR-PASS-234 | Original manufacturer authorises sharing of model information on a new passport |

**Software requirements.** 9 software requirements refine the system requirements of the data exchange E7 Sharing by the purchaser through a Business Application Provider, and 9 of the software requirements are first listed in the data exchange E7 Sharing by the purchaser through a Business Application Provider.

| Software requirement | Title |
|---|---|
| SwR-ACCESS-123 | Purchaser's grant of point 4 access to a named authority |
| SwR-ACCESS-125 | Operator's authorisation for wider sharing recorded per named person |
| SwR-ACCESS-126 | New passport's point 4 authorisation accepted only from its operator |
| SwR-ACCESS-128 | Model information authorisation on a new passport accepted from the original issuer |
| SwR-CXCLIENT-166 | Point 4 offer for the passport issuer gated by a recorded contract |
| SwR-CXCLIENT-167 | Issuer's negotiation for point 4 information run without a user step |
| SwR-CXCLIENT-168 | Point 4 transfer to the issuer stored without a user step |
| SwR-CXCLIENT-169 | Resale point 4 offer restricted to the named prospective purchaser |
| SwR-CXCLIENT-177 | Second-life battery's point 4 offer to the original data provider |

**Verification measures.** 18 verification measures verify the system, process and software requirements of the data exchange E7 Sharing by the purchaser through a Business Application Provider, and 18 of the measures are first counted in the data exchange E7 Sharing by the purchaser through a Business Application Provider.

### E8 The access map

The data provider publishes the access map on the PartType twin of the battery model, and every participant applies its access groups. The rules of the data exchange E8 The access map are in draft 0.10 of CX-0160-4, sections 2.2 items 8 to 12 and 3.4, and part 2 of the proposal.

**Stakeholder requirements.** The data exchange E8 The access map rests on 5 stakeholder requirements.

| Stakeholder requirement | Source | Quote |
|---|---|---|
| StR-PASS-013 (Each item marked with its access group of Art. 77(2)) | Regulation (EU) 2023/1542 concerning batteries and waste batteries, Art. 77(2)(a) | "(a) information accessible to the general public in accordance with point 1 of Annex XIII;" |
| StR-PASS-962 (Detailed composition readable by repairers, remanufacturers, repurposers, treatment operators, recyclers, training centres) | Draft Commission Implementing Regulation laying down rules for the application ..., draft Art. 77(9) act, Art. 1(1) | "shall have access to the information referred to in point 2(a) and (c) of Annex XIII to that Regulation:" |
| StR-PASS-963 (Dismantling information readable by repairers, remanufacturers, repurposers, treatment operators, recyclers, training centres) | Draft Commission Implementing Regulation laying down rules for the application ..., draft Art. 77(9) act, Art. 1(1) | "shall have access to the information referred to in point 2(a) and (c) of Annex XIII to that Regulation:" |
| StR-PASS-964 (Part numbers and spare-part sources readable by repairers, remanufacturers, repurposers, purchaser) | Draft Commission Implementing Regulation laying down rules for the application ..., draft Art. 77(9) act, Art. 1(2) | "shall have access to the information referred to in point 2(b) of Annex XIII to that Regulation:" |
| StR-PASS-965 (Safety measures readable by second-life operators, purchasers and waste treatment facilities) | Draft Commission Implementing Regulation laying down rules for the application ..., draft Art. 77(9) act, Art. 1(3) | "shall have access to the information and data referred to in point 2(d) of Annex XIII to that Regulation:" |

**Decisions.** The data exchange E8 The access map depends on 10 decisions of the author.

| Decision | Chosen option |
|---|---|
| Q-016 (the DIN reading when a clause and its table disagree) | Open: the registry records no answer yet. |
| Q-017 (notified body and surveillance authority access to detailed composition) | Open: the registry records no answer yet. |
| Q-019 (the extent of the public material composition) | Open: the registry records no answer yet. |
| Q-124 (whether stored texts overrule project documents on access tiers) | Answered; the decision record of the registry holds the full answer. |
| Q-130 (an erratum for the DIN access rights analysis) | Answered; the decision record of the registry holds the full answer. |
| Q-200 (how the dataset delivers each field's access group) | For the seven existing IDTA-02035 aspect models: option 1, an additional aspect model (the access map) that names the access group of every field by twin level, field path and list element; no IDTA model changes. |
| Q-970 (whether treated batteries' passport content follows the original model) | The new passport of a treated battery keeps the battery model of the original battery and names the treating operator as manufacturer of record, so the treating operator gets no new battery model. |

The following decisions are listed first in an earlier section of A.3: Q-034 (whether the battery regulation requirements bind the delivered dataset), see E1; Q-035 (whether the DIN additions bind the delivered dataset), see E2; Q-969 (whether a new passport keeps the battery's unique identifier), see E2.

**System and process requirements.** The seed file assigns 5 system and process requirements to the data exchange E8 The access map.

| System or process requirement | Title |
|---|---|
| SyR-PASS-011 | Every dataset field marked with exactly one access group |
| SyR-PASS-220 | Detailed composition marked for second-life operators, recyclers and training centres |
| SyR-PASS-221 | Dismantling information marked for second-life operators, recyclers and training centres |
| SyR-PASS-222 | Part numbers and spare sources marked for second-life operators and purchaser |
| SyR-PASS-223 | Safety measures marked for second-life operators and vehicle and electronics treatment |

**Software requirements.** 6 software requirements refine the system requirements of the data exchange E8 The access map, and 6 of the software requirements are first listed in the data exchange E8 The access map.

| Software requirement | Title |
|---|---|
| SwR-DATASET-065 | Every dataset field marked with exactly one Art. 77(2) access group |
| SwR-DATASET-186 | Detailed composition fields marked for the second-life and training group |
| SwR-DATASET-187 | Dismantling information fields marked for the second-life and training group |
| SwR-DATASET-188 | Part number and spare source fields marked for the second-life group |
| SwR-DATASET-189 | Safety measure fields marked for the treatment operators' group |
| SwR-SUBMODELS-036 | Access marking assigns every served passport field one group |

**Verification measures.** 14 verification measures verify the system, process and software requirements of the data exchange E8 The access map, and 13 of the measures are first counted in the data exchange E8 The access map.

### E9 Individual battery information to the purchaser's application

Once the implementing act under Art. 77(9) applies, the data provider of the passport offers the IDTA product condition submodel only to the purchaser and to a third party acting on the purchaser's behalf. The rules of the data exchange E9 Individual battery information to the purchaser's application are in draft 0.10 of CX-0160-4, section 2.2 items 2 and 4 and Annex C decision D6, and part 2 of the proposal.

**Stakeholder requirements.** The data exchange E9 Individual battery information to the purchaser's application rests on 3 stakeholder requirements.

| Stakeholder requirement | Source | Quote |
|---|---|---|
| StR-PASS-967 (Purchaser's access to individual battery information for energy aggregators) | Draft Commission Implementing Regulation laying down rules for the application ..., draft Art. 77(9) act, Art. 2(2) | "the persons referred to in Article 1(4) shall have access to the information referred to in point 4 of Annex XIII to Regulation (EU) 2023/1542 also for the purpose of making the battery available to independent aggregators or market participants." |

The following stakeholder requirements are listed first in an earlier section of A.3: StR-PASS-961 (Individual battery information readable by the purchaser and the purchaser's agent), see E2; StR-PASS-969 (Reselling purchaser may share individual battery information with prospective purchasers), see E7.

**Decisions.** The data exchange E9 Individual battery information to the purchaser's application depends on 3 decisions of the author.

The following decisions are listed first in an earlier section of A.3: Q-018 (authority access to state of health and battery status information), see E7; Q-021 (the reuse action that creates a new passport), see E1; Q-1002 (who reads the state of health and battery status under the draft Article 77(9) act), see E2.

**System and process requirements.** The seed file assigns 5 system and process requirements to the data exchange E9 Individual battery information to the purchaser's application.

| System or process requirement | Title |
|---|---|
| SyR-PASS-218 | Used-battery operators read individual battery information only through the purchaser's share |
| SyR-PASS-219 | Individual battery information marked for the purchaser and the purchaser's agent |
| SyR-PASS-225 | Purchaser's offer of individual battery information also admits energy aggregators |
| SyR-PASS-231 | New holder after direct re-use recorded as the battery's purchaser |
| SyR-PASS-235 | Previous holder loses access to individual battery information after a resale |

**Software requirements.** 5 software requirements refine the system requirements of the data exchange E9 Individual battery information to the purchaser's application, and 5 of the software requirements are first listed in the data exchange E9 Individual battery information to the purchaser's application.

| Software requirement | Title |
|---|---|
| SwR-ACCESS-124 | Used-battery operators' point 4 reads gated by the purchaser's named share |
| SwR-ACCESS-127 | Purchaser for point 4 access taken from the open access record |
| SwR-ACCESS-129 | Previous holder's point 4 access ends with the closed access record |
| SwR-CXCLIENT-171 | Purchaser's point 4 offer also carries the aggregator purpose |
| SwR-DATASET-185 | Point 4 fields marked for the purchaser and the purchaser's agent |

**Verification measures.** 10 verification measures verify the system, process and software requirements of the data exchange E9 Individual battery information to the purchaser's application, and 10 of the measures are first counted in the data exchange E9 Individual battery information to the purchaser's application.

### New passport content

The group New passport content holds the requirements on the content of the new passport: the battery model, the manufacturer and the performance values. The second-life operator sets the content on the new digital twin, and every offer of the new passport carries the content, so no data exchange of its own carries the requirements. The rules of the group New passport content are in draft 0.10 of CX-0160-4, section 2.1.1 items 5 and 6, Table 2.1.2 and Annex C decision D7.

**Stakeholder requirements.** The group New passport content rests on 6 stakeholder requirements.

| Stakeholder requirement | Source | Quote |
|---|---|---|
| StR-LIFE-052 (Operator placing a treated battery recorded as manufacturer) | Regulation (EU) 2023/1542 concerning batteries and waste batteries, Art. 38(11) | "and place on the market or put into service a battery that has undergone any of those operations, shall be considered to be manufacturers for the purposes of this Regulation" |
| StR-LIFE-089 (Rated capacity recorded at placing and at each status change) | Regulation (EU) 2023/1542 concerning batteries and waste batteries, Annex XIII, point 4(a) (the requirement quotes DIN DKE SPEC 99100 and EU legislation) | "(a) the values for performance and durability parameters referred to in Article 10(1), when the battery is placed on the market and when it is subject to changes in its status;" |
| StR-LIFE-090 (Capacity fade recorded at placing and at each status change) | Regulation (EU) 2023/1542 concerning batteries and waste batteries, Annex XIII, point 4(a) (the requirement quotes DIN DKE SPEC 99100 and EU legislation) | "(a) the values for performance and durability parameters referred to in Article 10(1), when the battery is placed on the market and when it is subject to changes in its status;" |
| StR-LIFE-092 (Power fade recorded at placing and at each status change) | Regulation (EU) 2023/1542 concerning batteries and waste batteries, Annex XIII, point 4(a) (the requirement quotes DIN DKE SPEC 99100 and EU legislation) | "(a) the values for performance and durability parameters referred to in Article 10(1), when the battery is placed on the market and when it is subject to changes in its status;" |
| StR-LIFE-097 (Expected lifetime in cycles recorded at placing and each status change) | Regulation (EU) 2023/1542 concerning batteries and waste batteries, Annex XIII, point 4(a) | "(a) the values for performance and durability parameters referred to in Article 10(1), when the battery is placed on the market and when it is subject to changes in its status;" |
| StR-LIFE-098 (Expected lifetime in years recorded at placing and each status change) | Regulation (EU) 2023/1542 concerning batteries and waste batteries, Annex XIII, point 4(a) (the requirement quotes DIN DKE SPEC 99100 and EU legislation) | "(a) the values for performance and durability parameters referred to in Article 10(1), when the battery is placed on the market and when it is subject to changes in its status;" |

**Decisions.** The group New passport content depends on 3 decisions of the author.

The following decisions are listed first in an earlier section of A.3: Q-026 (whether a new passport gets the new manufacturer's battery model), see E7; Q-034 (whether the battery regulation requirements bind the delivered dataset), see E1; Q-970 (whether treated batteries' passport content follows the original model), see E8.

**System and process requirements.** The seed file assigns 3 system and process requirements to the group New passport content.

| System or process requirement | Title |
|---|---|
| SyR-LIFE-028 | New passport dataset takes over the original battery model |
| SyR-LIFE-051 | Operator placing the treated battery named as its manufacturer |
| SyR-LIFE-151 | New passport accepted only with the treated battery's performance values |

**Software requirements.** 4 software requirements refine the system requirements of the group New passport content, and 4 of the software requirements are first listed in the group New passport content.

| Software requirement | Title |
|---|---|
| SwR-DATASET-102 | New dataset fields set at the issue of a new passport |
| SwR-DATASET-118 | Operator placing a treated battery named its manufacturer |
| SwR-DATASET-206 | Lineage step requires the treated battery's four performance values |
| SwR-RDB-075 | Manufacturer held in each passport record and never empty on write |

**Verification measures.** 8 verification measures verify the system, process and software requirements of the group New passport content, and 3 of the measures are first counted in the group New passport content.

### Shared rules

The shared rules apply to every data exchange: the asset of the lifecycle notification application programming interface (API), the error body, the discovery of the receiver and the general access rules. The rules of the group Shared rules are in draft 0.10 of CX-0160-4, sections 2.2, 3.5, 4.1 and 4.3.

**Stakeholder requirements.** The group Shared rules rests on 15 stakeholder requirements.

| Stakeholder requirement | Source | Quote |
|---|---|---|
| StR-CXD-091 (Notifications follow the Industry Core notification data format) | CX-0151 Industry Core: Basics, 2.1.1 | "Notifications MUST be compliant to the following data format: the JSON schema for this schema is available here" |
| StR-CXD-092 (Notification header follows MessageHeaderAspect 3.0.0) | CX-0151 Industry Core: Basics, 2.1.1 | "the property header MUST be compliant to the aspect model" |
| StR-CXD-095 (Notification APIs use only HTTP POST) | CX-0151 Industry Core: Basics, 4.1.1 | "For a notification API, only the HTTP method POST is allowed." |
| StR-CXD-099 (Notification operations answer with 200, 4xx or 5xx) | CX-0151 Industry Core: Basics, 4.1.3 | "response codes SHOULD be defined for all notification operations:" |
| StR-CXD-152 (Contributed models validate against SAMM before release) | CX-0003 SAMM Aspect Meta Model, 1.3, proof of conformity | "status "released" MUST be validated without errors against the Semantic Aspect Meta Model." |
| StR-PASS-012 (Provider can verify authenticity and integrity of the dataset) | Regulation (EU) 2023/1542 concerning batteries and waste batteries, Art. 78(g) | "data authentication, reliability and integrity shall be ensured" |
| StR-PASS-037 (Manufacturer identifier relating to the battery model) | Regulation (EU) 2023/1542 concerning batteries and waste batteries, Annex VI Part A point 1 (the requirement quotes DIN DKE SPEC 99100 and EU legislation) | "information identifying the manufacturer in accordance with Article 38(7)" |
| StR-PASS-966 (Restricted information accessed only for evaluation and second-life operations) | Draft Commission Implementing Regulation laying down rules for the application ..., draft Art. 77(9) act, Art. 2(1) | "shall have access to the information referred to in point 2(a) to (c) and point 4 of Annex XIII to Regulation (EU) 2023/1542 only for the purposes of the following activities:" |
| StR-PASS-968 (No sharing or publishing of restricted information outside the listed exceptions) | Draft Commission Implementing Regulation laying down rules for the application ..., draft Art. 77(9) act, Art. 2(4) | "The persons referred to in Article 1(1), (2) and (4) shall not share or publish the information referred to in point 2(a) to (c) and point 4 of Annex XIII to Regulation (EU) 2023/1542, with the following exceptions:" |
| StR-PASS-971 (Safety measures shared and published without restriction) | Draft Commission Implementing Regulation laying down rules for the application ..., draft Art. 77(9) act, Art. 2(5) | "The persons referred to in Article 1(3) may use, download, share, publish, and re-use the information referred to in point 2(d) of Annex XIII to Regulation (EU) 2023/1542 without restriction." |

The following stakeholder requirements are listed first in an earlier section of A.3: StR-LIFE-012 (Recycling ends the battery passport), see E6; StR-LIFE-020 (New passport linked to the original passport), see E1; StR-LIFE-050 (Responsibility moves when the battery becomes waste), see E5; StR-PASS-005 (Only the responsible or an authorised operator changes the dataset), see E3; StR-PASS-972 (Passport data stored for the responsible or an authorised economic operator), see E1.

**Decisions.** The group Shared rules depends on 8 decisions of the author.

| Decision | Chosen option |
|---|---|
| Q-061 (the provider, interface and format of the dataset handover) | The verified dataset reaches the passport service provider through the customer's own connector: the provider, as a Catena-X data consumer, negotiates a contract over the Dataspace Protocol and pulls the dataset through a transfer process (option 4). |
| Q-409 (whether served aspect payloads skip the response envelope) | Answered; the decision record of the registry holds the full answer. |
| Q-1013 (where the lifecycle rules of the battery after its first passport are built) | Answered; the decision record of the registry holds the full answer. |
| Q-1014 (where the reference implementation of the after-first-passport work is built) | A public repository of its own, battery-passport-after-first-life, under the Tractus-X licences, with its own server, its own requirements registry and no dependency on the battery passport repository. |

The following decisions are listed first in an earlier section of A.3: Q-026 (whether a new passport gets the new manufacturer's battery model), see E7; Q-971 (whether operators without passport responsibility may record passport information), see E2; Q-1006 (how the producers of a battery learn its recycling result after re-use or remanufacturing), see E6; Q-1008 (whether the original passport records a link to its successor passport), see E1.

**System and process requirements.** The seed file assigns 17 system and process requirements to the group Shared rules.

| System or process requirement | Title |
|---|---|
| PrR-CXD-018 | Lifecycle notification API specified in docs/api/openAPI.yaml, OpenAPI 3.1.0 |
| PrR-CXD-019 | Four notification operations with JSON schemas, following the Industry Core KIT |
| PrR-CXD-020 | Notification responses 200, 4xx and 5xx with the error body of Q-409 |
| PrR-CXD-026 | Three proposed models in the sldt-semantic-models layout |
| PrR-CXD-027 | Proposed models validated with SAMM CLI 2.11.1 |
| SyR-CXD-092 | Notification APIs offered and called with HTTP POST only |
| SyR-CXD-096 | Notification endpoints answer 200, or 4xx or 5xx on failure |
| SyR-LIFE-143 | Only the data provider of a passport writes into that passport |
| SyR-LIFE-152 | Receiver without a notification asset recorded by the sender |
| SyR-LIFE-153 | One lifecycle notification per receiver and per passport |
| SyR-LIFE-154 | Notification changes a passport only by the receiver's assigned steps |
| SyR-LIFE-155 | Manufacturer identification of a passport never changed after issue |
| SyR-PASS-005 | Only the responsible or an authorised operator changes the dataset |
| SyR-PASS-224 | Restricted information offered only for evaluation and second-life purposes |
| SyR-PASS-226 | Restricted information offered under a policy that forbids sharing outside the exceptions |
| SyR-PASS-229 | Safety measures may be offered without restriction on further use |
| SyR-PASS-230 | Passport data held only for the responsible or an authorised operator |

**Software requirements.** 22 software requirements refine the system requirements of the group Shared rules, and 22 of the software requirements are first listed in the group Shared rules.

| Software requirement | Title |
|---|---|
| SwR-ACCESS-088 | Passport dataset writes only by the responsible or authorised operator |
| SwR-AUDIT-045 | Dataset write decisions recorded with the authorisation relied on |
| SwR-BACKEND-147 | Notification endpoints offered with HTTP POST only |
| SwR-BACKEND-148 | Notification answered 200 when accepted, 4xx or 5xx otherwise |
| SwR-BACKEND-206 | Lifecycle notification failures answered with envelope and result object |
| SwR-BACKEND-207 | Four lifecycle notification operations received as POST endpoints |
| SwR-BGWORK-010 | Lifecycle notifications sent unchanged as JSON POST through the connector |
| SwR-CONNECTOR-061 | Data plane forwards requests and responses unchanged per data address |
| SwR-CXCLIENT-059 | Notifications built to CX-0151 and sent as JSON POST |
| SwR-CXCLIENT-114 | Received passport inputs written only for the responsible operator |
| SwR-CXCLIENT-170 | Restricted offers limited to the purposes of draft Art. 2(1) |
| SwR-CXCLIENT-172 | Point 2 and point 4 offers prohibit sharing outside draft Art. 2(4) |
| SwR-CXCLIENT-173 | Safety measures offer may carry a bare use permission |
| SwR-CXCLIENT-183 | Sender's record of a receiver without an asset or a contract |
| SwR-CXCLIENT-184 | Notification plan holds one notification per receiver and passport |
| SwR-DATASET-119 | Changes applied only for the responsible or an authorised operator |
| SwR-DATASET-190 | Passport rows written only under the responsible operator's context |
| SwR-DATASET-200 | Passport rows written only in the data provider's deployment |
| SwR-DATASET-207 | Received notification applied only through its operation's step |
| SwR-DATASET-208 | Database trigger refuses a change of a passport's manufacturer |
| SwR-RDB-007 | Dataset writes only by the responsible or an authorised operator |
| SwR-SUBMODELS-052 | Submodel endpoints change no stored data |

**Verification measures.** 41 verification measures verify the system, process and software requirements of the group Shared rules, and 41 of the measures are first counted in the group Shared rules.

### Outside the exchanges of CX-0160-4

The group Outside the exchanges of CX-0160-4 holds the requirements that no data exchange of the proposal carries. The recovered materials, the recycling efficiency and the report under Art. 75(5) are out of the scope of the draft. A direct re-use keeps the passport and exchanges no data (lifecycle use case LC-4). The rules of the group Outside the exchanges of CX-0160-4 are in draft 0.10 of CX-0160-4, section 1.1 (out of scope) and Table 2.1.4 (direct re-use).

**Stakeholder requirements.** The group Outside the exchanges of CX-0160-4 rests on 9 stakeholder requirements.

| Stakeholder requirement | Source | Quote |
|---|---|---|
| StR-LIFE-047 (Responsible economic operator recorded for each passport) | Regulation (EU) 2023/1542 concerning batteries and waste batteries, Art. 77(4) | "The economic operator placing the battery on the market shall ensure that the information in the battery passport is accurate, complete and up to date. It may give written authorisation to any other operator to act on its behalf." |
| StR-LIFE-122 (Recycling efficiency of the recycling process recorded) | Regulation (EU) 2023/1542 concerning batteries and waste batteries, Art. 3(1), point (60) | "'recycling efficiency' means the ratio, expressed as a percentage, obtained by dividing the mass of output fractions accounting for recycling by the mass of the waste batteries' input fraction, in relation to a recycling process" |
| StR-LIFE-961 (First recycler collects the information of the later recycling facilities) | Regulation (EU) 2023/1542 concerning batteries and waste batteries, Art. 75(5), second subparagraph | "Where recycling operations are carried out at more than one facility, the first recycler shall be responsible for collecting the information and reporting that information to the competent authorities." |
| StR-LIFE-963 (Preparation-for-recycling operators provide data to the first recycler) | Commission Delegated Regulation (EU) 2025/606 supplementing Regulation (EU) 2023/1542 by ..., Delegated Regulation (EU) 2025/606, Annex section 5, point 3 | "Waste management operators who are upstream from the first recycler, e.g. conducting preparation for recycling, including the storage, handling, and dismantling of battery packs shall provide the necessary information and data to the first recycler." |

The following stakeholder requirements are listed first in an earlier section of A.3: StR-LIFE-019 (New passport when a treated battery is placed on the market again), see E1; StR-LIFE-049 (Responsibility moves to the operator placing it on the market again), see E1; StR-LIFE-116 (Recovery of materials reported by the recycler), see E6; StR-LIFE-962 (First recycler reports the information of the whole recycling chain), see E6; StR-PASS-069 (Battery status: legitimate-interest access), see E2.

**Decisions.** The group Outside the exchanges of CX-0160-4 depends on 7 decisions of the author.

| Decision | Chosen option |
|---|---|
| Q-046 (whether the system records recycling process efficiency) | Open: the registry records no answer yet. |
| Q-702 (who may read the recovered materials of a recycled battery) | Answered; the decision record of the registry holds the full answer. |

The following decisions are listed first in an earlier section of A.3: Q-021 (the reuse action that creates a new passport), see E1; Q-034 (whether the battery regulation requirements bind the delivered dataset), see E1; Q-971 (whether operators without passport responsibility may record passport information), see E2; Q-1006 (how the producers of a battery learn its recycling result after re-use or remanufacturing), see E6; Q-1007 (which producer takes over the passport of a second-life battery that becomes waste), see E5.

**System and process requirements.** The seed file assigns 9 system and process requirements to the group Outside the exchanges of CX-0160-4.

| System or process requirement | Title |
|---|---|
| SyR-LIFE-109 | Recovered materials recorded only by the battery's recycler |
| SyR-LIFE-115 | Recycling efficiency recorded as output mass over input mass |
| SyR-LIFE-133 | Direct re-use without preparation keeps the passport and its identifier |
| SyR-LIFE-134 | Direct re-use leaves the responsible economic operator unchanged |
| SyR-LIFE-135 | First recycler receives every later facility's recycling efficiency and recovery |
| SyR-LIFE-136 | First recycler's report of every facility for the competent authorities |
| SyR-LIFE-137 | Preparation-for-recycling operator provides its data to the first recycler |
| SyR-LIFE-140 | Battery status unchanged after a direct re-use |
| SyR-PASS-210 | Recovered materials readable by recycler, manufacturer and authorities only |

**Software requirements.** 14 software requirements refine the system requirements of the group Outside the exchanges of CX-0160-4, and 14 of the software requirements are first listed in the group Outside the exchanges of CX-0160-4.

| Software requirement | Title |
|---|---|
| SwR-ACCESS-091 | Recovered materials readable only by recycler, manufacturer and authorities |
| SwR-ACCESS-092 | Recovered materials and recycling efficiency recorded only by the battery's recycler |
| SwR-BACKEND-205 | First recycler's facility report answered per reporting period |
| SwR-CXCLIENT-174 | Received facility results stored per facility and fraction |
| SwR-CXCLIENT-175 | Preparation-for-recycling data offered only to the named first recycler |
| SwR-DATASET-071 | Recovered materials returned only to recycler, manufacturer and authorities |
| SwR-DATASET-120 | Recovered masses of the five metals recorded only by the recycler |
| SwR-DATASET-122 | Recycling efficiency recorded as output mass over input mass |
| SwR-DATASET-195 | Direct re-use recorded as a purchaser change, never as a lineage step |
| SwR-DATASET-196 | Direct re-use leaves the responsible operator unchanged |
| SwR-DATASET-199 | Direct re-use leaves the battery status unchanged |
| SwR-RDB-008 | Recovered materials readable by recorder, manufacturer and authorities only |
| SwR-RDB-009 | Recovered masses accepted in kg from the battery's recycler |
| SwR-RDB-068 | Recycling efficiency held as output mass over input mass |

**Verification measures.** 21 verification measures verify the system, process and software requirements of the group Outside the exchanges of CX-0160-4, and 19 of the measures are first counted in the group Outside the exchanges of CX-0160-4.

### Reference implementation

The group Reference implementation holds the process requirements that concern only the reference server of this repository and its documentation. The rules of the group Reference implementation are in draft 0.10 of CX-0160-4, section 6.3.

The group Reference implementation lists first 13 system and process requirements and 13 verification measures. The table below gives their identifiers and titles.

| Record | Title |
|---|---|
| PrR-CXD-013 | Six Tractus-X legal files at the reference implementation repository's root |
| PrR-CXD-014 | .tractusx metadata file with leadingRepository, product and openApiSpecs keys |
| PrR-CXD-015 | README, INSTALL and CHANGELOG files at the reference implementation's root |
| PrR-CXD-016 | License header of its kind in every reference implementation file |
| PrR-CXD-017 | Visible NOTICE section at the end of every documentation file |
| PrR-CXD-021 | Arc42 architecture documentation of the lifecycle notification API |
| PrR-CXD-022 | Administrator guide for the notification asset and its policies |
| PrR-CXD-023 | Adoption, development and operations views in the KIT template |
| PrR-CXD-024 | Methodology document tracing the API to the regulation |
| PrR-CXD-025 | List of the items that no stored standard covers |
| PrR-CXD-028 | One conformance test per criterion CX-0160-4-CAC-001 to 016 |
| PrR-CXD-029 | Conformance tests run against the in-process binding and the connector binding |
| PrR-CXD-030 | OpenAPI file linted with Spectral on every change |
| VM-PRC-CXD-009 | Inspection of the six legal files of the reference implementation |
| VM-PRC-CXD-010 | Inspection of the .tractusx metadata file |
| VM-PRC-CXD-011 | Inspection of the README, INSTALL and CHANGELOG files |
| VM-PRC-CXD-012 | Analysis of the license headers of the reference implementation |
| VM-PRC-CXD-013 | Analysis of the NOTICE sections of the documentation files |
| VM-PRC-CXD-017 | Inspection of the arc42 architecture documentation |
| VM-PRC-CXD-018 | Inspection of the administrator guide |
| VM-PRC-CXD-019 | Inspection of the three KIT views |
| VM-PRC-CXD-020 | Inspection of the methodology document |
| VM-PRC-CXD-021 | Inspection of the list of proposed items |
| VM-PRC-CXD-024 | Inspection of the conformance tests against Annex A |
| VM-PRC-CXD-025 | Run of the conformance tests against both bindings |
| VM-PRC-CXD-026 | Spectral lint of the OpenAPI file |

## A.4 Count check

Table A.4 compares the active records of the registry with their first listings in A.3. Each record is listed exactly once as a first listing, or Table A.5 names the record with the reason.

Table A.4, count check:

| Records | In the registry | First listed in A.3 | Not reached |
|---|---|---|---|
| stakeholder requirements (StR) | 56 | 56 | 0 |
| system requirements (SyR) | 80 | 80 | 0 |
| process requirements (PrR) | 18 | 18 | 0 |
| software requirements (SwR) | 102 | 102 | 0 |

Table A.5, records not reached:

Every stakeholder, system, process and software requirement of the registry is first listed in exactly one section of A.3, so Table A.5 holds no record.

The sections of A.3 and A.5 reach 47 of the 51 decisions of the registry: A.3 lists 38 decisions, and A.5 lists 9 decisions that a requirement depends on but no data exchange carries. No system, process or software requirement depends on the other 4 decisions: Q-045 (the role that records a repair); Q-1003 (whether the dataset carries the recycled content documentation of the draft delegated act); Q-1004 (whether the Commission data point guidance and the BatteryPass-Ready long list change the dataset); Q-1005 (which Tractus-X circular-economy aspect models the after-first-passport exchange uses).

## A.5 Decisions not tied to an exchange

The requirements of A.3 depend on the decisions of Table A.6, but the decisions concern the content of the dataset, the carbon footprint or the sources of the registry, not a data exchange of the proposal.

Table A.6, decisions not tied to an exchange:

| Decision | Title |
|---|---|
| Q-020 | whether expected lifetime information is battery passport content |
| Q-024 | whether the averaged model carbon intensity leaves the dataset |
| Q-037 | the Member States and languages of contact and waste information |
| Q-038 | whether producers supply the waste prevention information as stakeholders |
| Q-039 | whether the application calculates the carbon footprint per functional unit |
| Q-081 | whether digital product passport metadata is a submodel |
| Q-116 | which announced battery regulation acts are adopted for storage |
| Q-117 | whether to buy the paid identifier and date standards |
| Q-118 | whether to store the referenced free legal texts |

## NOTICE

This work is licensed under the [CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/legalcode).

- SPDX-License-Identifier: CC-BY-4.0
- SPDX-FileCopyrightText: 2026 Ichnos Protocol Pte. Ltd.
- SPDX-FileCopyrightText: 2026 Contributors to the Eclipse Foundation
- Source URL: https://github.com/Ichnos-Protocol/battery-passport-after-first-life/blob/main/docs/proposal/Appendix_A_requirements_derivation.md
