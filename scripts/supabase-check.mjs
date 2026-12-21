// One-off connectivity check. Reads .env.local itself (Node doesn't auto-load it).
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const env = {};
for (const line of readFileSync(new URL("../.env.local", import.meta.url), "utf8").split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m) env[m[1]] = m[2].trim();
}
const url = env.NEXT_PUBLIC_SUPABASE_URL;
const key = env.SUPABASE_SECRET_KEY;
console.log("URL:", url, "| key set:", Boolean(key));

const sb = createClient(url, key, { auth: { persistSession: false } });

async function probe(table) {
  const { error } = await sb.from(table).select("*").limit(1);
  console.log(`table ${table}:`, error ? `ERROR ${error.code} ${error.message}` : "OK");
  return !error;
}
const content = await probe("content_overrides");
const inq = await probe("inquiries");

const { data: buckets, error: bErr } = await sb.storage.listBuckets();
if (bErr) console.log("storage listBuckets:", `ERROR ${bErr.message}`);
else console.log("buckets:", buckets.map((b) => b.name).join(", ") || "(none)");

console.log(JSON.stringify({ content, inq }));
