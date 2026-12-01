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

// Tests the start publication publishAllOffers of server/src/connector/offerPublisher.mjs, which
// server/src/index.mjs runs at the start of the server, under the role refserver_app. A first
// configuration with one data plane key stores a battery model with an access map, a passport with a
// payload, one open and one ended provider contract; a second configuration with a new data plane key
// then publishes every offer again through the connector offer store with a stubbed management API.
//
// No requirement and no measure of the registry names the replacement of a data plane key. The file
// verifies decision D95 (The replacement of the data plane key) and the bound of decision D41
// (Authentication without an identity provider) that the operator replaces the key after a suspected
// disclosure. Section 9.2.5 of docs/architecture/implementation_plan.md.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, before, test } from "node:test";

import { signOperatorToken } from "../src/access/operatorToken.mjs";
import { createApp } from "../src/app.mjs";
import { loadConfig } from "../src/config.mjs";
import { createEdcOfferStore } from "../src/connector/edcOfferStore.mjs";
import { createMemoryOfferStore } from "../src/connector/memoryOfferStore.mjs";
import { createMemoryReceiverResolver } from "../src/connector/memoryReceiverResolver.mjs";
import { createMemoryTransport } from "../src/connector/memoryTransport.mjs";
import { NOTIFICATION_ASSET_ID } from "../src/connector/policyBuilder.mjs";
import { upsertOwnCompany } from "../src/dataset/companyRepository.mjs";
import { withTransaction } from "../src/db/transaction.mjs";
import { createLogger } from "../src/logger.mjs";
import { createMemoryTwinRegistry } from "../src/twins/memoryTwinRegistry.mjs";
import { appConnectionString, createTestDatabase } from "./support/database.mjs";

const OWN = "BPNL00000000TCK2";
const ISSUER = "BPNL00000000TCK1";
const OLD_KEY = "old-data-plane-key-0123456789abcdefgh";
const NEW_KEY = "new-data-plane-key-0123456789abcdefgh";
const SECRET = "operator-token-secret-0123456789abcdef";
const clock = { now: () => new Date("2026-06-15T10:00:00.000Z") };
const fixture = (name) => JSON.parse(readFileSync(new URL(`./fixtures/${name}`, import.meta.url), "utf8"));
let counter = 0;
const unique = (prefix) => `${prefix}-${process.pid}-${(counter += 1)}`;

let db;
let server;
let base;
let model;
let passport;
let openContract;
let endedContract;

function configOf(variables) {
  return loadConfig({
    OWN_BPNL: OWN,
    OWN_LEGAL_NAME: "Example Company TCK2",
    OWN_ADDRESS: JSON.stringify(fixture("nameplate.json").AddressInformation),
    DATABASE_URL: appConnectionString(),
    DATABASE_SCHEMA: db.schema,
    PUBLIC_BASE_URL: "http://server-2.memory.invalid",
    OPERATOR_TOKEN_SECRET: SECRET,
    ACCESS_REGIME: "after-act",
    LOG_LEVEL: "error",
    ...variables,
  });
}

function applicationOf(config, offerStore) {
  const logger = createLogger({ level: "error", stream: { write: () => {} }, clock });
  const transport = createMemoryTransport({ participants: new Map(), offerStores: new Map(), ownBpnl: OWN });
  const receiverResolver = createMemoryReceiverResolver({ didByBpnl: new Map(), connectorUrlByDid: new Map() });
  return createApp({ config, pool: db.appPool, clock, transport, offerStore, twinRegistry: createMemoryTwinRegistry(), receiverResolver, logger }).app;
}

async function call(method, path, body) {
  const token = signOperatorToken({ sub: "start-test", bpnl: OWN, expiresInSeconds: 3600 }, { secret: SECRET, now: clock.now() });
  const init = { method, headers: { authorization: `Bearer ${token}` } };
  if (body !== undefined) {
    init.headers["content-type"] = "application/json";
    init.body = JSON.stringify(body);
  }
  const response = await fetch(`${base}${path}`, init);
  const text = await response.text();
  return { status: response.status, body: text.length === 0 ? null : JSON.parse(text) };
}

// Runs the start publication of a configuration in the transaction form of server/src/index.mjs.
function publishAll(app, config) {
  return withTransaction(db.appPool, { actingBpnl: config.ownBpnl, today: clock.now().toISOString().slice(0, 10) }, (client) =>
    app.locals.context.offerPublisher.publishAllOffers({ client }),
  );
}

before(async () => {
  db = await createTestDatabase("start_publication");
  const config = configOf({ BINDING: "memory", DATA_PLANE_KEY: OLD_KEY });
  await upsertOwnCompany(db.appPool, config);
  const app = applicationOf(config, createMemoryOfferStore());
  server = await new Promise((resolve) => {
    const listening = app.listen(0, "127.0.0.1", () => resolve(listening));
  });
  base = `http://127.0.0.1:${server.address().port}`;
  model = (await call("POST", "/api/battery-models", { manufacturerPartId: unique("TCK-PART") })).body.data.model;
  const map = await call("PUT", `/api/battery-models/${model.id}/access-map`, fixture("accessMap.json"));
  assert.equal(map.status, 201, JSON.stringify(map.body));
  const created = await call("POST", "/api/passports", {
    batteryModelId: model.id,
    batteryIdentifier: unique("TCK-BATTERY"),
    batteryCategory: "ev",
    facilityBpns: "BPNS00000000TCK1",
    dateOfManufacture: "2026-01-10",
    originalPurpose: "Traction battery",
  });
  assert.equal(created.status, 201, JSON.stringify(created.body));
  passport = created.body.data.passport;
  const payload = await call("PUT", `/api/passports/${passport.id}/aspects/digital-nameplate`, fixture("nameplate.json"));
  assert.equal(payload.status, 200, JSON.stringify(payload.body));
  const contractBody = () => ({ passportIdentifier: unique("TCK-FOREIGN"), issuerBpnl: ISSUER, productCondition: fixture("productCondition.json") });
  openContract = (await call("POST", "/api/issuer-contracts/provider", contractBody())).body.data.contract;
  endedContract = (await call("POST", "/api/issuer-contracts/provider", contractBody())).body.data.contract;
  assert.equal((await call("DELETE", `/api/issuer-contracts/${endedContract.id}`)).status, 200);
});

after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  if (db) await db.drop();
});

test("decision D95 (The replacement of the data plane key): the start publishes every offer group again with the configured key", async (t) => {
  const requests = [];
  const stubFetch = async (url, init) => {
    requests.push({ url, method: init.method, body: init.body === undefined ? null : JSON.parse(init.body) });
    return new Response(null, { status: 200 });
  };
  const config = configOf({
    BINDING: "connector",
    DATA_PLANE_KEY: NEW_KEY,
    CONNECTOR_DATA_PLANE_PUBLIC_URL: "http://data-plane-2.memory.invalid/api/public",
    CONNECTOR_DSP_URL: "http://control-plane-2.memory.invalid/api/v1/dsp",
    EDC_MANAGEMENT_URL: "http://control-plane-2.memory.invalid/management",
    EDC_MANAGEMENT_API_KEY: "management-api-key-0123456789abcdefgh",
    DTR_URL: "http://registry-2.memory.invalid/api/v3",
  });
  const app = applicationOf(config, createEdcOfferStore({ config, fetch: stubFetch }));
  const result = await publishAll(app, config);
  const assets = requests.filter((request) => request.method === "PUT" && request.url.endsWith("/v3/assets")).map((request) => request.body);
  const ids = assets.map((asset) => asset["@id"]);

  await t.test("the four offer groups are published in the order of D95: the notification asset, the access map, the passport, the open provider contract", () => {
    assert.deepStrictEqual(ids, [NOTIFICATION_ASSET_ID, `access-map-${model.id}`, `digital-nameplate-${passport.id}`, `battery-information-${openContract.id}`]);
    assert.deepStrictEqual(result, { notificationAssets: 1, accessMaps: 1, passports: 1, providerContracts: 1 });
  });
  await t.test("the offer of an ended provider contract is not published again", () => {
    assert.equal(ids.includes(`battery-information-${endedContract.id}`), false);
  });
  await t.test("every data address carries the new key and the address of the configuration, and none carries the old key", () => {
    for (const asset of assets) {
      assert.equal(asset.dataAddress[`header:${config.dataPlaneKeyHeader}`], NEW_KEY, asset["@id"]);
      assert.equal(asset.dataAddress.baseUrl.startsWith(config.publicBaseUrl), true, asset["@id"]);
    }
    assert.equal(JSON.stringify(requests).includes(OLD_KEY), false);
  });
});

test("decision D95 (The replacement of the data plane key): a failed publication rejects the start publication and publishes no later offer", async () => {
  const published = [];
  const failure = new Error("the offer store refused the asset");
  const memory = createMemoryOfferStore();
  const failingStore = {
    async publish(offer) {
      if (offer.assetId === `digital-nameplate-${passport.id}`) throw failure;
      published.push(offer.assetId);
      await memory.publish(offer);
    },
    withdraw: (assetId) => memory.withdraw(assetId),
    list: () => memory.list(),
  };
  const config = configOf({ BINDING: "memory", DATA_PLANE_KEY: NEW_KEY });
  const app = applicationOf(config, failingStore);
  await assert.rejects(publishAll(app, config), (error) => error === failure);
  assert.deepStrictEqual(published, [NOTIFICATION_ASSET_ID, `access-map-${model.id}`]);
});
