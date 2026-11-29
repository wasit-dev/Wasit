/**
 * Every copy of `@stellar/stellar-sdk` the x402 Stellar client can reach, for
 * the tests that replace the RPC's methods on `rpc.Server.prototype`.
 *
 * `@x402/stellar` 2.32.0 depends on SDK 17, and npm nests that copy under
 * `@x402/stellar`, beside the SDK 16 that core imports. The client builds and
 * simulates the payment with its own copy, so a stand-in installed on core's
 * copy alone lets the client reach the network. The second copy is loaded by
 * the same file URL the client loads it from (its ESM entry), so it is the same
 * module instance and the same prototypes. When npm dedupes the two, there is
 * one copy.
 */

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import * as coreSdk from "@stellar/stellar-sdk";

export type StellarSdk = typeof coreSdk;

function packageRoot(fromFile: string, name: string): string {
  let dir = path.dirname(fromFile);
  for (;;) {
    const manifest = path.join(dir, "package.json");
    if (existsSync(manifest) && (JSON.parse(readFileSync(manifest, "utf8")) as { name?: string }).name === name) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) throw new Error(`no package.json named ${name} above ${fromFile}`);
    dir = parent;
  }
}

/** Core's copy first, then the one nested under `@x402/stellar` when there is one. */
export async function stellarSdkCopies(): Promise<readonly StellarSdk[]> {
  const x402Root = packageRoot(fileURLToPath(import.meta.resolve("@x402/stellar")), "@x402/stellar");
  const nested = path.join(x402Root, "node_modules", "@stellar", "stellar-sdk");
  if (!existsSync(path.join(nested, "package.json"))) return [coreSdk];
  const manifest = JSON.parse(readFileSync(path.join(nested, "package.json"), "utf8")) as {
    exports: { ".": { import: string } };
  };
  const entry = pathToFileURL(path.join(nested, manifest.exports["."].import)).href;
  const copy = (await import(entry)) as StellarSdk;
  return copy.rpc.Server === coreSdk.rpc.Server ? [coreSdk] : [coreSdk, copy];
}
