#!/usr/bin/env node
// One-time helper for the Google reviews connection (docs/google-reviews-setup.md).
//
// Signs in with the Google account that owns the JapLan Tours Business Profile
// and prints the GOOGLE_* values to paste into Vercel.
//
// Usage (from the project folder):
//   GOOGLE_CLIENT_ID=... GOOGLE_CLIENT_SECRET=... node scripts/google-auth.mjs
// or put those two lines in .env.local and run: node scripts/google-auth.mjs
import http from "node:http";
import crypto from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { exec } from "node:child_process";

const PORT = 5555;
const REDIRECT_URI = `http://127.0.0.1:${PORT}`;
const SCOPE = "https://www.googleapis.com/auth/business.manage";

const readEnvLocal = () => {
  if (!existsSync(".env.local")) return {};
  const vars = {};
  for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) vars[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
  return vars;
};

const env = { ...readEnvLocal(), ...process.env };
const clientId = env.GOOGLE_CLIENT_ID;
const clientSecret = env.GOOGLE_CLIENT_SECRET;
if (!clientId || !clientSecret) {
  console.error("Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET first (in .env.local or the command line).");
  process.exit(1);
}

const getJson = async (url, token) => {
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const hint =
      res.status === 403 || res.status === 429
        ? "\n  → Google has not opened the Business Profile APIs for this Cloud project yet (access request still pending),\n    or the 'My Business Account Management API' / 'My Business Business Information API' are not enabled."
        : "";
    throw new Error(`${res.status} from ${new URL(url).hostname}: ${body?.error?.message ?? "request failed"}${hint}`);
  }
  return body;
};

const finish = async (code) => {
  // Google needs the refresh token and both IDs
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: REDIRECT_URI,
      grant_type: "authorization_code",
    }),
  });
  const tokens = await tokenRes.json();
  if (!tokenRes.ok) throw new Error(`Sign-in failed: ${tokens.error_description ?? tokens.error}`);
  if (!tokens.refresh_token) {
    throw new Error(
      "Google did not return a refresh token. Remove this app at https://myaccount.google.com/permissions and run the script again.",
    );
  }

  console.log("\nSigned in. Keep these values private: they give access to the Business Profile.\n");
  console.log(`GOOGLE_CLIENT_ID=${clientId}`);
  console.log(`GOOGLE_CLIENT_SECRET=${clientSecret}`);
  console.log(`GOOGLE_REFRESH_TOKEN=${tokens.refresh_token}`);

  const { accounts = [] } = await getJson(
    "https://mybusinessaccountmanagement.googleapis.com/v1/accounts",
    tokens.access_token,
  );
  const found = [];
  for (const account of accounts) {
    const { locations = [] } = await getJson(
      `https://mybusinessbusinessinformation.googleapis.com/v1/${account.name}/locations?readMask=name,title&pageSize=100`,
      tokens.access_token,
    );
    for (const location of locations) found.push({ account, location });
  }

  if (found.length === 0) {
    console.log("\nNo business locations found for this Google account. Sign in with the account that owns the Business Profile.");
  } else if (found.length === 1) {
    console.log(`GOOGLE_ACCOUNT_ID=${found[0].account.name.split("/").pop()}`);
    console.log(`GOOGLE_LOCATION_ID=${found[0].location.name.split("/").pop()}`);
    console.log(`\n(Business: ${found[0].location.title})`);
  } else {
    console.log("\nThis account manages several businesses. Use the pair for JapLan Tours:\n");
    for (const { account, location } of found) {
      console.log(`  ${location.title}`);
      console.log(`    GOOGLE_ACCOUNT_ID=${account.name.split("/").pop()}`);
      console.log(`    GOOGLE_LOCATION_ID=${location.name.split("/").pop()}\n`);
    }
  }
};

const state = crypto.randomUUID();
const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
authUrl.search = new URLSearchParams({
  client_id: clientId,
  redirect_uri: REDIRECT_URI,
  response_type: "code",
  scope: SCOPE,
  access_type: "offline",
  prompt: "consent",
  state,
}).toString();

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", REDIRECT_URI);
  if (url.pathname !== "/" || !url.searchParams.has("state")) {
    res.writeHead(404).end();
    return;
  }
  const code = url.searchParams.get("code");
  if (url.searchParams.get("state") !== state || !code) {
    res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" }).end("Sign-in failed or was cancelled.");
    console.error(`Sign-in failed: ${url.searchParams.get("error") ?? "state mismatch"}`);
    server.close();
    process.exitCode = 1;
    return;
  }
  res
    .writeHead(200, { "Content-Type": "text/html; charset=utf-8" })
    .end("<p style='font-family:sans-serif'>Signed in. You can close this tab and go back to the terminal.</p>");
  server.close();
  try {
    await finish(code);
  } catch (err) {
    console.error(`\n${err.message}`);
    process.exitCode = 1;
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log("Sign in with the Google account that owns the JapLan Tours Business Profile:\n");
  console.log(authUrl.href + "\n");
  const opener = process.platform === "darwin" ? "open" : process.platform === "win32" ? "start \"\"" : "xdg-open";
  exec(`${opener} "${authUrl.href}"`, () => {});
});
