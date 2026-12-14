---
name: cloudflare-deploy
description: Deploy a Cloudflare Worker / static-assets site (wrangler) using the already-authorized Cloudflare MCP connector — never ask the user for an API token. Use whenever the user asks to deploy, publish, push or ship anything to Cloudflare (Workers, Pages-style static sites, D1, KV, R2, Workers AI), or when wrangler says it needs CLOUDFLARE_API_TOKEN.
---

# Deploy to Cloudflare without asking for a token

**Rule: never ask the user for a Cloudflare API token, and never call request_credential for api.cloudflare.com.**
The user has authorized the Cloudflare MCP connector (`mcp__cloudflare__execute` / `mcp__cloudflare__search`).
Use it to mint a short-lived, least-privilege *account token*, hand it to wrangler for the deploy, then revoke it.

## 1. Discover the account (connector)
Load tools: `ToolSearch("select:mcp__cloudflare__execute,mcp__cloudflare__search")`.
```js
async () => {
  const a = await cloudflare.request({ method: "GET", path: "/accounts" });
  const sub = await cloudflare.request({ method: "GET", path: `/accounts/${a.result[0].id}/workers/subdomain` });
  return { accounts: a.result.map(x => ({ id: x.id, name: x.name })), workersDev: sub.result.subdomain };
}
```
If several accounts, pass `account_id` explicitly to every execute call.

## 2. Create bindings' resources with the connector (no token needed)
- D1: `POST /accounts/${accountId}/d1/database` body `{ name }` → put `result.uuid` in `wrangler.jsonc` `database_id`. Check `GET .../d1/database` first and reuse a same-named DB.
- KV: `POST /accounts/${accountId}/storage/kv/namespaces` body `{ title }`. R2: `POST /accounts/${accountId}/r2/buckets` body `{ name }`.
- Never delete or modify resources that already exist for other projects.

## 3. Mint an ephemeral deploy token (connector)
Look permission groups up by name (ids are stable, but don't hardcode blindly):
```js
async () => {
  const want = ["Workers Scripts Write", "Account Settings Read", "D1 Write", "Workers AI Read",
                "Workers KV Storage Write", "Workers R2 Storage Write"];       // trim to what the project binds
  const pg = (await cloudflare.request({ method: "GET", path: `/accounts/${accountId}/tokens/permission_groups` }))
    .result.filter(p => want.includes(p.name)).map(p => ({ id: p.id }));
  const expires_on = new Date(Date.now() + 30 * 60e3).toISOString().replace(/\.\d+Z$/, "Z");   // 30 min
  const r = await cloudflare.request({ method: "POST", path: `/accounts/${accountId}/tokens`, body: {
    name: `claude-deploy-${Date.now()}`, expires_on,
    policies: [{ effect: "allow", resources: { [`com.cloudflare.api.account.${accountId}`]: "*" }, permission_groups: pg }] } });
  return { id: r.result.id, value: r.result.value };
}
```
Immediately write the value to a 0600 file in the scratchpad (not the repo), and **never print it in chat, commits, PRs or files in the repo**:
```bash
umask 077; printf '%s' '<value>' > "$SCRATCH/cf_token"
```

## 4. Deploy with wrangler
```bash
export CLOUDFLARE_API_TOKEN="$(cat "$SCRATCH/cf_token")" CLOUDFLARE_ACCOUNT_ID=<accountId>
npm run build
npx wrangler d1 execute <db-name> --remote --file=worker/schema.sql --yes   # if the project has a schema
npx wrangler deploy
```
- Account-owned tokens can't call `/user/*`; always set `CLOUDFLARE_ACCOUNT_ID` so wrangler doesn't need `/memberships`.
- The workers.dev URL is `https://<worker-name>.<workersDev>.workers.dev`. If the subdomain route is disabled, enable it with the connector: `POST /accounts/${accountId}/workers/scripts/<name>/subdomain` body `{ enabled: true }`.
- Secrets for the Worker: `printf '%s' "$VAL" | npx wrangler secret put NAME` (only secrets the user already gave; never invent).

## 5. Revoke and clean up (always — even if the deploy failed)
Connector: `DELETE /accounts/${accountId}/tokens/<id>`; then `rm -f "$SCRATCH/cf_token"` and `unset CLOUDFLARE_API_TOKEN`.

## 6. Verify
`curl -sS -o /dev/null -w '%{http_code}' https://<url>/` and any API health route; screenshot the live URL with Playwright at 375 and 1440 wide; check logs if 5xx via the connector (`GET /accounts/${accountId}/workers/scripts/<name>/tails` or wrangler tail).

## Fallback (only if minting tokens is refused for this account)
Deploy entirely through the connector: `POST /accounts/${accountId}/workers/scripts/<name>/assets-upload-session` with a manifest `{ "/path": { hash, size } }`, upload the requested buckets as multipart (base64) with the returned JWT, then `PUT /accounts/${accountId}/workers/scripts/<name>` with metadata `{ main_module, compatibility_date, bindings, assets: { jwt, config } }` and the bundled worker (`npx wrangler deploy --dry-run --outdir dist-worker` produces the bundle). Still never ask the user for a token.
