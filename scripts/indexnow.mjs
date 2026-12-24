#!/usr/bin/env node
/**
 * Tell Bing, Yandex, Seznam and other IndexNow engines about every URL in the live sitemap.
 * Run after a deploy: `npm run indexnow` (or `npm run indexnow -- https://algocrew.io/blog/new-post` for specific URLs).
 * The key is public by design: IndexNow checks ownership by fetching https://algocrew.io/<key>.txt.
 */
const HOST = "algocrew.io";
const KEY = "6bb33fa6a0d864b9b90eb3c11208d403";

const fromArgs = process.argv.slice(2).filter((a) => a.startsWith("https://"));
let urls = fromArgs;
if (!urls.length) {
  const xml = await (await fetch(`https://${HOST}/sitemap.xml`)).text();
  urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}
if (!urls.length) throw new Error("No URLs found in the sitemap.");

const keyCheck = await fetch(`https://${HOST}/${KEY}.txt`);
if (!keyCheck.ok || (await keyCheck.text()).trim() !== KEY) throw new Error("Key file is not live yet: deploy first.");

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: urls }),
});
// 200 = accepted, 202 = accepted and key validation pending.
console.log(`IndexNow: ${res.status} ${res.statusText} for ${urls.length} URLs`);
if (res.status >= 300) process.exit(1);
