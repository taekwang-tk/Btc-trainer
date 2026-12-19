// src/app.html 을 암호화해 index.html 을 만듭니다.
// 사용법:  node tools/build.mjs            (암호를 물어봄)
//          BTC_PASSWORD=암호 node tools/build.mjs
// 새 버전을 올릴 때는 빌드 전에 sw.js 의 VERSION 과 src/app.html 의 appVer 를 하나 올립니다.
import { readFile, writeFile } from 'node:fs/promises';
import { createInterface } from 'node:readline/promises';
import { webcrypto as crypto } from 'node:crypto';

const root = new URL('..', import.meta.url);
const ITER = 250000;

let pw = process.env.BTC_PASSWORD;
if (!pw) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  pw = await rl.question('암호: ');
  const pw2 = await rl.question('암호 확인: ');
  rl.close();
  if (pw !== pw2) { console.error('암호가 일치하지 않습니다.'); process.exit(1); }
}
if (!pw || pw.length < 4) { console.error('암호는 4자 이상이어야 합니다.'); process.exit(1); }

const app = Buffer.from(await readFile(new URL('src/app.html', root), 'utf8'));
// 같은 salt 를 다시 씀 → 암호가 같으면 기기에 기억된 키가 업데이트 뒤에도 그대로 통함 (새로 만들려면 NEW_SALT=1)
let salt = crypto.getRandomValues(new Uint8Array(16));
if (!process.env.NEW_SALT) {
  try {
    const prev = (await readFile(new URL('index.html', root), 'utf8')).match(/const DATA=(\{.*?\});/s);
    if (prev) salt = new Uint8Array(Buffer.from(JSON.parse(prev[1]).salt, 'base64'));
  } catch {}
}
const iv = crypto.getRandomValues(new Uint8Array(12));
const km = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' }, km, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, app));

const b64 = u => Buffer.from(u).toString('base64');
const data = JSON.stringify({ v: 1, it: ITER, salt: b64(salt), iv: b64(iv), ct: b64(ct) });
const loader = await readFile(new URL('tools/loader.html', root), 'utf8');
await writeFile(new URL('index.html', root), loader.replace('/*DATA*/', () => data));
console.log(`index.html 생성 완료 (${(ct.length / 1024).toFixed(1)} KB 암호문)`);
