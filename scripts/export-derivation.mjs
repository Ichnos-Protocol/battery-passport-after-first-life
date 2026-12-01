#!/usr/bin/env node
/********************************************************************************
 * Copyright (c) 2026 Ichnos Protocol Pte. Ltd.
 * Copyright (c) 2026 Contributors to the Eclipse Foundation
 *
 * See the NOTICE file(s) distributed with this work for additional
 * information regarding copyright ownership.
 *
 * This program and the accompanying materials are made available under the
 * terms of the Apache License, Version 2.0 which is available at
 * https://www.apache.org/licenses/LICENSE-2.0.
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS, WITHOUT
 * WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied. See the
 * License for the specific language governing permissions and limitations
 * under the License.
 *
 * SPDX-License-Identifier: Apache-2.0
 ********************************************************************************/

// Generates Appendix A (Requirements derivation, Automotive SPICE) of the proposal to the Catena-X Digital Product
// Passport Expert Group from the requirements registry of requirements/ (requirements/method.md sections 4 and 8) and
// from the seed file docs/proposal/derivation_exchanges.json, which assigns each system and process requirement to one
// group and names the decisions that no data exchange carries (the owner's order of 2026-12-01, "Derivation per
// exchange", and his answers after the review of the proposal of 2026-12-01). From the seed the script derives upwards
// the stakeholder requirements and the decisions (tracesTo, dependsOn), and downwards the software requirements
// (tracesTo) and the verification measures (verification). A record that several groups reach is listed in the first
// group and named "see <group>" in every later group. Run at the repository root:
//   node scripts/export-derivation.mjs
// Writes docs/proposal/Appendix_A_requirements_derivation.md; exits 1 when the seed does not cover the registry.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadRegistry, FOLDERS, LEVELS } from "./lib/requirementsRules.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SEED = "docs/proposal/derivation_exchanges.json";
const OUT = "docs/proposal/Appendix_A_requirements_derivation.md";
const REGISTRY_URL = "https://github.com/Ichnos-Protocol/battery-passport-after-first-life/tree/main/requirements";
const SOURCE_URL = `https://github.com/Ichnos-Protocol/battery-passport-after-first-life/blob/main/${OUT}`;
const MAX_QUOTE_WORDS = 40;
const MAX_ANSWER_WORDS = 45;
const MIN_ANSWER_WORDS = 6;
const MAX_SOURCE_TITLE_WORDS = 10;
// The display name of each party folder of SYS.1; a folder without a name here is shown by its folder name.
const PARTY_NAMES = [
  [/^EU-/, "EU legislation"],
  [/^DIN_DKE-/, "DIN DKE SPEC 99100"],
  [/^Catena-X-/, "Catena-X"],
];
// Names of documents of the private registry that some carried answers cite. Appendix A prints no such name: an
// answer that holds one is replaced by the option label, or by a pointer to the decision record.
const PRIVATE_NAMES = /\bADR \d{4}\b|column access matrix|\bAD-\d+\b|\bEL-[A-Z]+\b|project guidelines|battery passport application|access-rights analysis|\bKhorolev\b/i;
// An option label that holds a pronoun or a bare quantifier reads as a fragment without its question.
const FRAGMENT_LABEL = /\b(it|them|both|that case)\b/i;
// The groups whose records Appendix A prints as one compact table of identifiers and titles.
const COMPACT_GROUPS = new Set(["reference"]);

const reg = loadRegistry(path.join(root, "requirements"));
const seed = JSON.parse(readFileSync(path.join(root, SEED), "utf8"));
const decisions = JSON.parse(readFileSync(path.join(root, "requirements", FOLDERS.elicitation, "decisions.json"), "utf8")).decisions ?? [];

const byId = new Map();
for (const level of LEVELS) for (const e of reg[level.key] ?? []) byId.set(e.id, e);
for (const q of decisions) byId.set(q.id, q);
const sources = new Map((reg.sources ?? []).map((s) => [s.id, s]));
const compareIds = (a, b) => a.localeCompare(b, "en", { numeric: true });
const cell = (s) => String(s ?? "").replace(/\s+/g, " ").replace(/\|/g, "\\|").trim();
const words = (text) => String(text ?? "").replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
const cut = (text, max) => {
  const w = words(text);
  return w.length > max ? `${w.slice(0, max).join(" ")} ...` : w.join(" ");
};
const count = (c, one, many) => {
  const n = c.first.length + c.seen.length;
  return n === 0 ? `no ${one}` : n === 1 ? `1 ${one}` : `${n} ${many}`;
};
const titleOf = (id) => byId.get(id)?.title ?? byId.get(id)?.name;
const named = (id) => `${id} (${cell(titleOf(id))})`;
const capital = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// ---- the seed covers every system and process requirement exactly once ---------------------------------------
const groups = seed.groups;
const groupIds = groups.map((g) => g.id);
const unbound = seed.decisionsNotTiedToExchange ?? [];
const unboundIds = new Set(unbound.map((u) => u.id));
const systemAndProcess = [...(reg.systemRequirements ?? []), ...(reg.processRequirements ?? [])];
const seedProblems = [];
const assigned = new Map();
for (const a of seed.assignments) {
  if (assigned.has(a.id)) seedProblems.push(`${a.id}: assigned twice`);
  if (!systemAndProcess.some((r) => r.id === a.id)) seedProblems.push(`${a.id}: no active system or process requirement of the registry`);
  if (!groupIds.includes(a.group)) seedProblems.push(`${a.id}: group ${a.group} is not a group of the seed`);
  if (!String(a.reason ?? "").trim()) seedProblems.push(`${a.id}: no reason`);
  assigned.set(a.id, a.group);
}
for (const r of systemAndProcess) if (!assigned.has(r.id)) seedProblems.push(`${r.id}: not assigned to a group`);
for (const u of unbound) {
  if (!decisions.some((q) => q.id === u.id)) seedProblems.push(`${u.id}: no decision of the registry`);
  if (!String(u.reason ?? "").trim()) seedProblems.push(`${u.id}: no reason`);
}
if (seedProblems.length) {
  for (const p of seedProblems) console.error(`seed problem: ${p}`);
  process.exit(1);
}

// ---- the derivation per group --------------------------------------------------------------------------------
const exists = (prefix) => (id) => id.startsWith(prefix) && byId.has(id);
const firstIn = new Map();
const claim = (ids, groupId) => {
  const first = [];
  const seen = [];
  for (const id of [...new Set(ids)].sort(compareIds)) {
    if (firstIn.has(id)) seen.push(id);
    else { firstIn.set(id, groupId); first.push(id); }
  }
  return { first, seen };
};
const reachedUnbound = new Set();
const derivation = groups.map((g) => {
  const sys = systemAndProcess.filter((r) => assigned.get(r.id) === g.id).sort((a, b) => compareIds(a.id, b.id));
  const sysIds = new Set(sys.map((r) => r.id));
  const sw = (reg.softwareRequirements ?? []).filter((r) => (r.tracesTo ?? []).some((t) => sysIds.has(t)));
  const up = sys.flatMap((r) => [...(r.tracesTo ?? []), ...(r.dependsOn ?? [])]);
  const qIds = [...up, ...sw.flatMap((r) => r.dependsOn ?? [])].filter(exists("Q-"));
  for (const id of qIds) if (unboundIds.has(id)) reachedUnbound.add(id);
  return {
    group: g,
    str: claim(up.filter(exists("StR-")), g.id),
    q: claim(qIds.filter((id) => !unboundIds.has(id)), g.id),
    sys: claim([...sysIds], g.id),
    sw: claim(sw.map((r) => r.id), g.id),
    vm: claim([...sys, ...sw].flatMap((r) => r.verification ?? []).filter(exists("VM-")), g.id),
  };
});
for (const id of unboundIds) firstIn.set(id, "decisions not tied to an exchange");

// ---- texts of the records ------------------------------------------------------------------------------------
const partyOf = (folder) => PARTY_NAMES.find(([re]) => re.test(folder))?.[1] ?? folder.replace(/_/g, " ");
const partyFolders = (id) => (reg.locations.get(id) ?? []).map((f) => f.split("/")).filter((p) => p.length === 3).map((p) => p[1]);
// The quote of a stakeholder requirement joins every sources entry that shares the source and the locator of the
// first quoted entry, because some quotes are stored in parts; the joined quote is then cut at a word boundary.
const strSource = (r) => {
  const q = (r.sources ?? []).find((s) => s.quote) ?? {};
  const parts = (r.sources ?? []).filter((s) => s.quote && s.source === q.source && s.locator === q.locator).map((s) => s.quote);
  const parties = [...new Set(partyFolders(r.id).map(partyOf))];
  const title = cut(sources.get(q.source)?.title ?? q.source ?? "", MAX_SOURCE_TITLE_WORDS);
  const also = parties.length > 1 ? ` (the requirement quotes ${parties.join(" and ")})` : "";
  return { where: `${title}, ${q.locator ?? ""}${also}`, quote: cut(parts.join(" "), MAX_QUOTE_WORDS) };
};
const optionText = (o) => capital(String(o).replace(/^[A-Z]: /, ""));
// The option labels that the answer selects: the field option, or the letters that the answer text names. The first
// label is printed, and every further letter is named.
const selectedOption = (q) => {
  const a = q.answer;
  const options = q.options ?? [];
  if (Number.isInteger(a.option) && options[a.option - 1]) return optionText(options[a.option - 1]);
  const letters = a.text.match(/\b[Oo]ption ([A-Z])\b(?: plus ([A-Z])\b)?/);
  const first = letters && options.find((o) => o.startsWith(`${letters[1]}: `));
  if (!first) return "";
  return optionText(first) + (letters[2] ? ` The answer also accepts option ${letters[2]}.` : "");
};
// The first whole sentences of the answer, after the quoted words of the owner, up to MIN_ANSWER_WORDS words, so
// that "Yes." keeps its reason.
const firstSentences = (q) => {
  const rest = q.answer.text
    .replace(/^Derived from Francesco's expressed intent \(.*?\(Francesco, [0-9-]+\)\):\s*/, "")
    .replace(/^"[^"]*"(?:\s*and\s*"[^"]*")*\s*\([^)]*\)(?:, accepting [^.:]*)?[.,:]?\s*/, "")
    .replace(/^Option [A-Z0-9][.:]\s*/, "");
  const sentences = rest.split(/(?<=[a-z0-9)'"][.;])\s+(?=[A-Z"(])/);
  const kept = [];
  while (sentences.length && words(kept.join(" ")).length < MIN_ANSWER_WORDS) kept.push(sentences.shift());
  return capital(kept.join(" ").replace(/;$/, "."));
};
// A long answer is cut after the last comma, semicolon or colon within MAX_ANSWER_WORDS words, so that the printed
// part ends at a clause boundary and never before the object of its verb.
const cutAtClause = (text) => {
  const w = words(text);
  if (w.length <= MAX_ANSWER_WORDS) return w.join(" ");
  const head = w.slice(0, MAX_ANSWER_WORDS);
  let end = head.length;
  while (end > 15 && !/[,;:]$/.test(head[end - 1])) end -= 1;
  if (end <= 15) end = head.length;
  return `${head.slice(0, end).join(" ").replace(/[,;:]$/, "")} ...`;
};
// The chosen option prints the first sentences of the answer, or the option label when the sentences name a document
// of the private registry; a label that reads as a fragment is never printed.
const chosenOption = (q) => {
  if (!q.answer?.text) return "Open: the registry records no answer yet.";
  const label = selectedOption(q);
  const labelIsFragment = FRAGMENT_LABEL.test(label) && words(label).length <= 12;
  const candidates = [firstSentences(q), labelIsFragment ? "" : label].filter(Boolean);
  const clean = candidates.find((c) => !PRIVATE_NAMES.test(c));
  const text = clean ? cutAtClause(clean) : "Answered; the decision record of the registry holds the full answer.";
  return q.note ? `${text} The decision record adds a note.` : text;
};
const seeLine = (label, ids) => (ids.length ? `The following ${label.toLowerCase()} are listed first in an earlier section of A.3: ${ids.map((id) => `${named(id)}, see ${firstIn.get(id)}`).join("; ")}.` : null);
const idTitleTable = (head, ids) => ["| " + head + " | Title |", "|---|---|", ...ids.map((id) => `| ${id} | ${cell(titleOf(id))} |`), ""];

// ---- counts ----------------------------------------------------------------------------------------------------
const measureFolder = (m) => (reg.locations.get(m.id) ?? [""])[0].split("/")[0];
const measures = reg.verificationMeasures ?? [];
const measuresIn = (folder) => measures.filter((m) => measureFolder(m) === folder).length;
const answered = decisions.filter((q) => q.answer?.text).length;
const strAll = reg.stakeholderRequirements ?? [];
const partyCounts = new Map();
for (const r of strAll) for (const folder of new Set(partyFolders(r.id))) partyCounts.set(folder, (partyCounts.get(folder) ?? 0) + 1);
const multiParty = strAll.filter((r) => new Set(partyFolders(r.id)).size > 1).length;

// ---- Appendix A ------------------------------------------------------------------------------------------------
const L = [];
const p = (...lines) => L.push(...lines);
const label = (g) => (/^E\d+$/.test(g.id) ? `${g.id} ${g.title}` : g.title);
const isExchange = (g) => /^E\d+$/.test(g.id);
const order = groups.map(label).join(", ");

p("# Appendix A: Requirements derivation (Automotive SPICE)", "", "> *Appendix A is non-normative*", "");
p("## A.1 Introduction", "");
p(
  "Appendix A shows how the requirements registry of the reference implementation derives each data exchange of part 2 of the proposal from the texts of the external parties and from the decisions of the author. " +
    "The derivation shows why each data exchange carries its rules, its models and its notifications. " +
    "The rules themselves are in draft 0.10 of CX-0160-4 (Battery Passport after the First Passport), which the proposal attaches.",
  "",
  `The requirements registry is the only source of Appendix A. The full registry, with every attribute, trace and verification measure, is published at ${REGISTRY_URL}.`,
  "",
  "The script `scripts/export-derivation.mjs` generates Appendix A from the registry and from the seed file `docs/proposal/derivation_exchanges.json`. " +
    "The seed file assigns each system requirement and each process requirement to one group, with a one-line reason, and names the decisions that no data exchange carries. " +
    "A manual change of Appendix A is lost at the next run of the script.",
  "",
  "The registry follows the process levels of Automotive SPICE 4.0 (Automotive Software Process Improvement and Capability Determination). Appendix A uses the following levels:",
  "",
  "| Level of Automotive SPICE 4.0 | Records of the registry |",
  "|---|---|",
  "| SYS.1 Requirements Elicitation | the stakeholder requirements (StR), each quoted from a text of an external party, and the decisions (Q) of the author |",
  "| SYS.2 System Requirements Analysis | the system requirements (SyR), which state how the system meets the stakeholder requirements, and the process requirements (PrR), which state how the system is built |",
  "| SYS.3 System Architectural Design | the system elements and their interfaces, to which the system requirements are allocated |",
  "| SWE.1 Software Requirements Analysis | the software requirements (SwR) of each system element |",
  "| SYS.5 System Verification, SWE.4 Software Unit Verification, SWE.5 Software Component Verification and Integration Verification, SWE.6 Software Verification | the verification measures (VM) that prove the system, process and software requirements |",
  "",
  "Each section of A.3 covers one data exchange or one group of requirements that no single data exchange carries. The script starts from the system and process requirements that the seed file assigns to the section. " +
    "The script then derives upwards the stakeholder requirements and the decisions on which the system and process requirements rest, and downwards the software requirements that refine them and the verification measures that verify them. " +
    `A record that several sections reach is listed in full in the first section in the order ${order}. ` +
    "Every later section names the record with the word \"see\" and the first section. " +
    "Each quote of a stakeholder requirement is verbatim and holds at most 40 words. The column \"Chosen option\" gives the answer of a decision in one or two sentences, and the decision record of the registry holds the full answer. " +
    "Section A.5 lists the decisions that no data exchange carries.",
  "",
);

p("## A.2 Counts", "");
p("Table A.1 counts the active records of the registry per level. Retired records are not counted.", "");
p("Table A.1, records per level:", "", "| Level | Records | Count |", "|---|---|---|");
p(`| SYS.1 Requirements Elicitation | stakeholder requirements (StR) | ${strAll.length} |`);
p(`| SYS.1 Requirements Elicitation | decisions of the author (Q): ${answered} answered, ${decisions.length - answered} open | ${decisions.length} |`);
p(`| SYS.2 System Requirements Analysis | system requirements (SyR) | ${(reg.systemRequirements ?? []).length} |`);
p(`| SYS.2 System Requirements Analysis | process requirements (PrR) | ${(reg.processRequirements ?? []).length} |`);
p(`| SYS.3 System Architectural Design | system elements and interfaces | ${(reg.architecture?.elements ?? []).length} elements, ${(reg.architecture?.interfaces ?? []).length} interfaces |`);
p(`| SWE.1 Software Requirements Analysis | software requirements (SwR) | ${(reg.softwareRequirements ?? []).length} |`);
p(`| SYS.5 System Verification | verification measures of the system and process requirements | ${measuresIn(FOLDERS.systemVerification)} |`);
p(`| SWE.4 Software Unit Verification | unit verification measures | ${measuresIn(FOLDERS.unitVerification)} |`);
p(`| SWE.5 Software Component Verification and Integration Verification | component and integration verification measures | ${measuresIn(FOLDERS.componentVerification)} |`);
p(`| SWE.6 Software Verification | verification measures on the integrated software | ${measuresIn(FOLDERS.softwareVerification)} |`);
p("");
p(
  `Table A.2 counts the stakeholder requirements per external party. A stakeholder requirement that quotes several parties is counted for each party, and ${multiParty} of the ${strAll.length} stakeholder requirements quote more than one party.`,
  "",
  "Table A.2, stakeholder requirements per external party:",
  "",
  "| External party | Stakeholder requirements |",
  "|---|---|",
);
for (const [folder, n] of [...partyCounts].sort((a, b) => b[1] - a[1])) p(`| ${partyOf(folder)} | ${n} |`);
p("");
p("Table A.3 counts the records that each section of A.3 lists first. A record that an earlier section lists is not counted again.", "");
p("Table A.3, first listings per section:", "", "| Data exchange or group | Stakeholder requirements | Decisions | System and process requirements | Software requirements | Verification measures |", "|---|---|---|---|---|---|");
for (const d of derivation) p(`| ${label(d.group)} | ${d.str.first.length} | ${d.q.first.length} | ${d.sys.first.length} | ${d.sw.first.length} | ${d.vm.first.length} |`);
p(`| Decisions not tied to an exchange (A.5) | 0 | ${unbound.length} | 0 | 0 | 0 |`);
p("");

p("## A.3 Derivation per data exchange", "");
for (const d of derivation) {
  const g = d.group;
  p(`### ${label(g)}`, "");
  const noun = `${isExchange(g) ? "the data exchange" : "the group"} ${label(g)}`;
  const Noun = capital(noun);
  p(`${g.exchange} The rules of ${noun} are in ${g.proposalSections}.`, "");

  if (COMPACT_GROUPS.has(g.id)) {
    const ids = [...d.str.first, ...d.q.first, ...d.sys.first, ...d.sw.first, ...d.vm.first];
    const parts = [
      [d.str.first.length, "stakeholder requirements"],
      [d.q.first.length, "decisions"],
      [d.sys.first.length, "system and process requirements"],
      [d.sw.first.length, "software requirements"],
      [d.vm.first.length, "verification measures"],
    ].filter(([n]) => n > 0).map(([n, what]) => `${n} ${what}`);
    p(`${Noun} lists first ${parts.join(" and ")}. The table below gives their identifiers and titles.`, "");
    p(...idTitleTable("Record", ids));
    continue;
  }

  p(`**Stakeholder requirements.** ${Noun} rests on ${count(d.str, "stakeholder requirement", "stakeholder requirements")}.`, "");
  if (d.str.first.length) {
    p("| Stakeholder requirement | Source | Quote |", "|---|---|---|");
    for (const id of d.str.first) {
      const s = strSource(byId.get(id));
      p(`| ${named(id)} | ${cell(s.where)} | "${cell(s.quote)}" |`);
    }
    p("");
  }
  const strSee = seeLine("Stakeholder requirements", d.str.seen);
  if (strSee) p(strSee, "");

  p(`**Decisions.** ${Noun} depends on ${count(d.q, "decision", "decisions")} of the author.`, "");
  if (d.q.first.length) {
    p("| Decision | Chosen option |", "|---|---|");
    for (const id of d.q.first) p(`| ${id} (${cell(byId.get(id).name)}) | ${cell(chosenOption(byId.get(id)))} |`);
    p("");
  }
  const qSee = seeLine("Decisions", d.q.seen);
  if (qSee) p(qSee, "");

  p(`**System and process requirements.** The seed file assigns ${d.sys.first.length} system and process requirements to ${noun}.`, "");
  p(...idTitleTable("System or process requirement", d.sys.first));

  p(`**Software requirements.** ${capital(count(d.sw, "software requirement refines", "software requirements refine"))} the system requirements of ${noun}, and ${d.sw.first.length} of the software requirements are first listed in ${noun}.`, "");
  if (d.sw.first.length) p(...idTitleTable("Software requirement", d.sw.first));
  const swSee = d.sw.seen.length ? `The following software requirements are listed first in an earlier section of A.3: ${d.sw.seen.map((id) => `${id}, see ${firstIn.get(id)}`).join("; ")}.` : null;
  if (swSee) p(swSee, "");

  p(`**Verification measures.** ${capital(count(d.vm, "verification measure verifies", "verification measures verify"))} the system, process and software requirements of ${noun}, and ${d.vm.first.length} of the measures are first counted in ${noun}.`, "");
}

p("## A.4 Count check", "");
const notReached = [];
const checkRows = [
  ["stakeholder requirements (StR)", strAll, "no system requirement and no process requirement of the registry traces to the stakeholder requirement or depends on it"],
  ["system requirements (SyR)", reg.systemRequirements ?? [], "the seed file assigns the system requirement to no data exchange"],
  ["process requirements (PrR)", reg.processRequirements ?? [], "the seed file assigns the process requirement to no data exchange"],
  ["software requirements (SwR)", reg.softwareRequirements ?? [], "the software requirement traces to no system requirement and no process requirement of the registry"],
];
p("Table A.4 compares the active records of the registry with their first listings in A.3. Each record is listed exactly once as a first listing, or Table A.5 names the record with the reason.", "");
p("Table A.4, count check:", "", "| Records | In the registry | First listed in A.3 | Not reached |", "|---|---|---|---|");
for (const [what, records, reason] of checkRows) {
  const missing = records.filter((r) => !firstIn.has(r.id));
  for (const r of missing) notReached.push({ id: r.id, what, reason });
  p(`| ${what} | ${records.length} | ${records.length - missing.length} | ${missing.length} |`);
}
p("");
p("Table A.5, records not reached:", "");
if (notReached.length) {
  p("| Record | Level | Reason |", "|---|---|---|");
  for (const r of notReached) p(`| ${named(r.id)} | ${r.what} | ${r.reason} |`);
} else p("Every stakeholder, system, process and software requirement of the registry is first listed in exactly one section of A.3, so Table A.5 holds no record.");
p("");
const qMissing = decisions.filter((q) => !firstIn.has(q.id) || (unboundIds.has(q.id) && !reachedUnbound.has(q.id))).sort((a, b) => compareIds(a.id, b.id));
const qListed = decisions.length - qMissing.length;
p(
  `The sections of A.3 and A.5 reach ${qListed} of the ${decisions.length} decisions of the registry: A.3 lists ${qListed - reachedUnbound.size} decisions, and A.5 lists ${reachedUnbound.size} decisions that a requirement depends on but no data exchange carries.` +
    (qMissing.length ? ` No system, process or software requirement depends on the other ${qMissing.length} decisions: ${qMissing.map((q) => `${q.id} (${cell(q.name)})`).join("; ")}.` : ""),
  "",
);

p("## A.5 Decisions not tied to an exchange", "");
p(
  "The requirements of A.3 depend on the decisions of Table A.6, but the decisions concern the content of the dataset, the carbon footprint or the sources of the registry, not a data exchange of the proposal.",
  "",
  "Table A.6, decisions not tied to an exchange:",
  "",
);
p(...idTitleTable("Decision", [...unboundIds].sort(compareIds)));

p("## NOTICE", "");
p("This work is licensed under the [CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/legalcode).", "");
p("- SPDX-License-Identifier: CC-BY-4.0", "- SPDX-FileCopyrightText: 2026 Ichnos Protocol Pte. Ltd.", "- SPDX-FileCopyrightText: 2026 Contributors to the Eclipse Foundation", `- Source URL: ${SOURCE_URL}`);

writeFileSync(path.join(root, OUT), `${L.join("\n")}\n`);
for (const d of derivation) console.log(`${d.group.id}: StR ${d.str.first.length}, Q ${d.q.first.length}, SyR or PrR ${d.sys.first.length}, SwR ${d.sw.first.length}, measures ${d.vm.first.length}`);
console.log(`decisions not tied to an exchange: ${unbound.length} (${reachedUnbound.size} reached)`);
console.log(`not reached: ${notReached.length ? notReached.map((r) => r.id).join(", ") : "none"}; decisions not reached: ${qMissing.length}`);
console.log(`${L.length} lines written to ${OUT}`);
