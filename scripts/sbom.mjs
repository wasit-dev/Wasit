#!/usr/bin/env node
/**
 * Writes the software bill of materials attached to a release, in
 * CycloneDX 1.5 JSON as `npm sbom` produces it. One file for each way
 * Wasit reaches a user:
 *
 * - `wasit-<version>-npm.cdx.json`: the tree a clean install of
 *   @wasit-dev/core, cli and server resolves. By default from the packed
 *   workspaces, which is what `npm publish` would upload; with
 *   `--registry`, from the packages npm serves at this version, which is
 *   the file to attach once they are published.
 * - `wasit-<version>-action.cdx.json`: the tree the GitHub Action
 *   installs. It runs `npm ci` on this repository's package-lock.json at
 *   the ref it is pinned to, dev dependencies included (it builds there),
 *   so run this script at the release tag.
 *
 * `npm sbom` refuses a tree with an unmet peer range, and @stellar/mpp's
 * peer ranges are not met (https://github.com/wasit-dev/Wasit/issues/3).
 * The tree is therefore read with --legacy-peer-deps, which leaves peer
 * edges out of that validation; the packages it reads are the same. The
 * unmet ranges are printed, so the release notes can name them.
 *
 * Each file is checked against the tree it describes, as `npm ls` reads
 * it: every installed name@version must be a component, and nothing else.
 * A file that fails the check is not written.
 *
 * Usage: node scripts/sbom.mjs [--registry] [--out <dir>]   (`npm run sbom`)
 */

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = resolve(fileURLToPath(import.meta.url), "..", "..");
const WORKSPACES = ["packages/core", "packages/cli", "packages/server"];
const USAGE = "Usage: node scripts/sbom.mjs [--registry] [--out <dir>]";

// ---- arguments ---------------------------------------------------------
let fromRegistry = false;
let outDir = join(REPO, "sbom");
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i += 1) {
  if (argv[i] === "--registry") fromRegistry = true;
  else if (argv[i] === "--out" && argv[i + 1]) outDir = resolve(argv[++i]);
  else {
    console.error(`Unknown argument: ${argv[i]}\n${USAGE}`);
    process.exit(2);
  }
}

const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));

const manifests = WORKSPACES.map((w) => readJson(join(REPO, w, "package.json")));
const versions = new Set(manifests.map((m) => m.version));
if (versions.size !== 1) {
  console.error(`The workspaces disagree on their version: ${[...versions].join(", ")}`);
  process.exit(1);
}
const [version] = versions;

function run(command, args, cwd) {
  return execFileSync(command, args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
}

/**
 * `npm ls` exits non-zero whenever the tree has a problem, and the unmet
 * peer ranges above are always one, so its JSON is read either way.
 */
function npmLs(cwd, extra = []) {
  try {
    return JSON.parse(run("npm", ["ls", "--all", "--json", ...extra], cwd));
  } catch (error) {
    if (error.stdout) return JSON.parse(error.stdout);
    throw error;
  }
}

function installedSet(tree) {
  const found = new Set();
  const walk = (node) => {
    for (const [name, dep] of Object.entries(node.dependencies ?? {})) {
      if (dep.version) found.add(`${name}@${dep.version}`);
      walk(dep);
    }
  };
  walk(tree);
  return found;
}

/**
 * Generates the SBOM of the project in `cwd`. The root is the release as
 * a whole rather than a package anyone can install, so it gets the name
 * and version of the release and no package URL. A `file:` download link
 * points into the deleted staging directory and is dropped; the hash of
 * the tarball stays.
 */
function generate(cwd, extra = []) {
  const bom = JSON.parse(
    run(
      "npm",
      ["sbom", "--sbom-format", "cyclonedx", "--sbom-type", "application", "--legacy-peer-deps", ...extra],
      cwd,
    ),
  );
  const root = bom.metadata.component;
  root.name = "wasit";
  root.version = version;
  delete root.purl;
  // npm 10 names a workspace by its folder ("core") in a lockfile-only
  // tree, although its bom-ref and package URL carry the package name;
  // npm 12 uses the package name. Both end up with the package name.
  for (const m of manifests) {
    const workspace = bom.components.find((c) => c["bom-ref"] === `${m.name}@${m.version}`);
    if (workspace) workspace.name = m.name;
  }
  for (const component of bom.components) {
    if (!component.externalReferences) continue;
    component.externalReferences = component.externalReferences.filter(
      (ref) => !(ref.type === "distribution" && ref.url.startsWith("file:")),
    );
  }
  return bom;
}

let failures = 0;

/** Compares the SBOM's components with what `npm ls` says is installed. */
function verify(label, bom, tree) {
  const listed = new Set(bom.components.map((c) => `${c.name}@${c.version}`));
  const installed = installedSet(tree);
  const missing = [...installed].filter((id) => !listed.has(id)).sort();
  const extra = [...listed].filter((id) => !installed.has(id)).sort();
  const ok = missing.length === 0 && extra.length === 0;
  if (!ok) failures += 1;
  console.log(
    `${ok ? "PASS" : "FAIL"}  ${label}: ${listed.size} components, ${installed.size} installed name@version`,
  );
  for (const id of missing) console.log(`        not in the SBOM: ${id}`);
  for (const id of extra) console.log(`        not installed:   ${id}`);
  // "invalid: name@version /path/in/staging": the path is gone after the run.
  const problems = new Set((tree.problems ?? []).map((p) => p.split(" ").slice(0, 2).join(" ")));
  for (const problem of [...problems].sort()) console.log(`      note  ${problem}`);
  return ok;
}

function write(name, bom) {
  const path = join(outDir, name);
  const text = `${JSON.stringify(bom, null, 2)}\n`;
  writeFileSync(path, text);
  const sha256 = createHash("sha256").update(text).digest("hex");
  console.log(`      wrote ${path}\n      sha256 ${sha256}\n`);
}

mkdirSync(outDir, { recursive: true });
const staging = mkdtempSync(join(tmpdir(), "wasit-sbom-"));
try {
  // ---- 1. the npm packages, as a clean install resolves them ------------
  const consumer = join(staging, "consumer");
  mkdirSync(consumer);
  writeFileSync(
    join(consumer, "package.json"),
    JSON.stringify({ name: "wasit", version, private: true }, null, 2),
  );
  let specs;
  if (fromRegistry) {
    specs = manifests.map((m) => `${m.name}@${version}`);
    console.log(`Installing ${specs.join(", ")} from the registry...`);
  } else {
    // Packed together and installed together, so the CLI and the server
    // take this core rather than one already on the registry.
    specs = WORKSPACES.map((workspace) => {
      const out = run("npm", ["pack", "-w", workspace, "--pack-destination", staging], REPO);
      return join(staging, out.trim().split("\n").pop().trim());
    });
    console.log(`Installing the packed workspaces (${version})...`);
  }
  run("npm", ["install", "--no-audit", "--no-fund", "--ignore-scripts", ...specs], consumer);
  for (const m of manifests) {
    const got = readJson(join(consumer, "node_modules", ...m.name.split("/"), "package.json")).version;
    if (got !== version) {
      console.error(`${m.name} installed as ${got}, expected ${version}`);
      process.exit(1);
    }
  }
  const npmBom = generate(consumer);
  if (verify("npm packages", npmBom, npmLs(consumer))) write(`wasit-${version}-npm.cdx.json`, npmBom);

  // ---- 2. the Action, from the lockfile it installs ----------------------
  //
  // A copy, because npm cannot name a package URL for a root without a
  // version, and the repository's root package.json has none.
  const lock = join(staging, "action");
  for (const workspace of WORKSPACES) {
    mkdirSync(join(lock, workspace), { recursive: true });
    copyFileSync(join(REPO, workspace, "package.json"), join(lock, workspace, "package.json"));
  }
  copyFileSync(join(REPO, "package-lock.json"), join(lock, "package-lock.json"));
  writeFileSync(
    join(lock, "package.json"),
    JSON.stringify({ ...readJson(join(REPO, "package.json")), version }, null, 2),
  );
  const actionBom = generate(lock, ["--package-lock-only"]);
  if (verify("Action (package-lock.json)", actionBom, npmLs(lock, ["--package-lock-only"]))) {
    write(`wasit-${version}-action.cdx.json`, actionBom);
  }
} finally {
  rmSync(staging, { recursive: true, force: true });
}

if (!fromRegistry) {
  console.log(
    "NOTE  built from the packed workspaces. Once the packages are on npm, run\n" +
      "      `npm run sbom -- --registry` at the release tag and attach that output.",
  );
}
console.log(failures === 0 ? "SBOM written and checked." : `${failures} check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
