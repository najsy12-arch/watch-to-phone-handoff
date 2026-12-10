import test from "node:test";
import assert from "node:assert/strict";
import { beginDemo, parseDemoRoute, updateDemo } from "../index.mjs";

const t = 1000;
const pending = () => beginDemo({ticket:"demo-abc", expectedProfile:"profile-a", expiresAt:1100}, t);
const available = {type:"resume",appAvailable:true,profile:"profile-a"};

test("route matches only the exact synthetic origin, path and one ticket", () => {
  const path = "https://handoff.example.invalid/demo?ticket=demo-abc";
  assert.equal(parseDemoRoute(path), "demo-abc");
  for (const value of [path.replace("/demo?", "/demo-extra?"), path.replace(".invalid", ".invalid.example"),
    path + "&ticket=demo-other", path + "#x", "not a url", path.replace("demo-abc", "secret")]) {
    assert.equal(parseDemoRoute(value), null);
  }
});
test("missing app offers installation without consuming the request", () => {
  const s = updateDemo(pending(),{...available,appAvailable:false},t);
  assert.equal(s.effect,"show-install-option");
  assert.equal(s.phase,"pending");
  assert.equal(s.ticket,"demo-abc");
});
test("signed-out requests wait, with no automatic account or claim", () => {
  const s = updateDemo(pending(),{...available,profile:null},t);
  assert.equal(s.effect,"ask-to-sign-in");
  assert.equal(updateDemo(s,available,t).effect,"ask-to-confirm");
});
test("wrong profile cannot complete even on confirm", () => {
  const s = updateDemo(pending(),{...available,type:"confirm",profile:"profile-b"},t);
  assert.equal(s.phase,"pending");
  assert.equal(s.effect,"ask-to-switch-profile");
});
test("expiration wins over confirmation and clears mock ticket", () => {
  const s = updateDemo(pending(),{...available,type:"confirm"},1100);
  assert.equal(s.phase,"expired");
  assert.equal(s.ticket,null);
});
test("correct profile must expressly confirm; repeated events do not complete twice", () => {
  const s = updateDemo(pending(),available,t);
  assert.equal(s.phase,"pending");
  const c = updateDemo(s,{...available,type:"confirm"},t);
  assert.equal(c.phase,"complete");
  assert.equal(c.ticket,null);
  assert.deepEqual(updateDemo(c,available,t),c);
});
test("cancel clears pending data and prevents later completion", () => {
  const s = updateDemo(pending(),{type:"cancel"},t);
  assert.equal(s.phase,"cancelled");
  assert.equal(s.ticket,null);
  assert.deepEqual(updateDemo(s,{...available,type:"confirm"},t),s);
});
