#!/usr/bin/env node
const fs = require('fs');

function readInput() {
  return process.argv[2] ? fs.readFileSync(process.argv[2], 'utf-8') : fs.readFileSync(0, 'utf-8');
}

function parseBigIntBase(str, base) {
  const digits = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const up = String(str).trim().toUpperCase();
  const b = BigInt(base);
  let val = 0n;
  for (const ch of up) {
    const d = digits.indexOf(ch);
    if (d < 0 || d >= base) throw new Error(`Invalid digit '${ch}' for base ${base}`);
    val = val * b + BigInt(d);
  }
  return val;
}

function main() {
  const raw = readInput().trim();
  if (!raw) {
    console.error('No input JSON provided.');
    process.exit(1);
  }

  let data;
  try {
    data = JSON.parse(raw);
  } catch (e) {
    console.error('Invalid JSON:', e.message);
    process.exit(1);
  }

  if (!data.keys || typeof data.keys.n !== 'number' || typeof data.keys.k !== 'number') {
    console.error('JSON must contain keys: { n: number, k: number }');
    process.exit(1);
  }

  const n = data.keys.n;
  const k = data.keys.k;

  const entries = Object.entries(data)
    .filter(([key]) => key !== 'keys')
    .map(([, v]) => ({ base: Number(v.base), value: String(v.value) }));

  if (entries.length < k) {
    console.error(`Not enough roots: have ${entries.length}, need at least k=${k}`);
    process.exit(1);
  }

  let prod = 1n;
  for (const { base, value } of entries) {
    if (base < 2 || base > 36) {
      console.error(`Invalid base: ${base}`);
      process.exit(1);
    }
    const r = parseBigIntBase(value, base);
    prod *= r;
  }

  const sign = (n % 2 === 0) ? 1n : -1n;
  const c = sign * prod;

  console.log(c.toString());
}

try {
  main();
} catch (err) {
  console.error('Error:', err.message);
  process.exit(1);
}