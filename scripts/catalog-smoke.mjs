import assert from "node:assert/strict";

const base = new URL(process.argv[2] ?? "http://127.0.0.1:3000");
assert.equal(base.protocol, "http:", "Use a disposable local production server.");
assert(["localhost", "127.0.0.1"].includes(base.hostname), "Use a disposable local production server.");

const get = (pathname, init) => fetch(new URL(pathname, base), { redirect: "manual", ...init });
const home = await get("/");
assert.equal(home.status, 200);
assert.match(await home.text(), /Marketplace|Catalog/i);
const list = await get("/api/agents.json");
assert.equal(list.status, 200);
const data = await list.json();
assert(data.count > 0);
assert.equal(data.count, data.agents.length);
const slug = data.agents[0].slug;
assert.match(slug, /^[a-z0-9-]+$/);
const details = await get("/agents/" + slug);
assert.equal(details.status, 200);
assert((await details.text()).includes("Download"));
const markdown = await get("/agents/" + slug + ".md");
assert.equal(markdown.status, 200);
assert.match(markdown.headers.get("content-type") ?? "", /^text\/markdown/);
assert((await markdown.text()).length > 100);
const json = await get("/api/agents/" + slug + "/json");
assert.equal(json.status, 200);
assert.equal((await json.json()).slug, slug);
const chat = await get("/api/chat", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
assert.equal(chat.status, 503);
assert.equal(chat.headers.get("cache-control"), "no-store");
assert.match((await chat.json()).error, /Hosted chat is unavailable/i);
// Pass --shared-login when the server was built with STARS_SHARED_LOGIN=true.
const sharedLogin = process.argv.includes("--shared-login");
for (const route of ["/sign-in", "/sign-up"]) {
  const authPage = await get(route);
  assert.equal(authPage.status, 200);
  const switchedOff = /accounts and hosted chat are switched off/i.test(await authPage.text());
  assert.equal(switchedOff, !sharedLogin);
}
console.log("Catalog, detail, downloads, " + (sharedLogin ? "shared login" : "disabled accounts") + ", and fail-closed hosted chat passed (" + data.count + " entries).");
