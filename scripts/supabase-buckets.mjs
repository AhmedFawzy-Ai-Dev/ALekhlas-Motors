// Create the Storage buckets we need, using the service key (works now).
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const env = {};
for (const line of readFileSync(new URL("../.env.local", import.meta.url), "utf8").split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m) env[m[1]] = m[2].trim();
}
const sb = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });

async function ensure(id, isPublic) {
  const { error } = await sb.storage.createBucket(id, { public: isPublic });
  if (error && !/exists/i.test(error.message)) console.log(`bucket ${id}: ERROR ${error.message}`);
  else console.log(`bucket ${id}: ok (public=${isPublic})`);
}
await ensure("app-data", false); // private: content overrides + leads
await ensure("product-media", true); // public: GLB models + photos

const { data } = await sb.storage.listBuckets();
console.log("buckets now:", data.map((b) => `${b.name}(${b.public ? "public" : "private"})`).join(", "));
