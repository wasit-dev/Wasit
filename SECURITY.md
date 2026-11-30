# Security Policy

Wasit runs real payment flows against live services and signs with a real key.
That makes it a tool that can spend money, permanently close a payment channel,
and — if pointed at infrastructure you do not own — put load and unwanted
transactions on somebody else's service. This document states how it handles
keys, what it will and will not do on its own, and how to report a problem.

## Testnet by default

Wasit is built and tested for testnets: Stellar testnet, and for the x402
payment checks Base Sepolia, Ethereum Sepolia and Solana devnet, whose mainnets
it does not pay on at all. Several checks settle real transactions, and one
permanently closes a payment channel.

Every payment on a network that is not a test network is refused before a key
is read, with one exception: the mainnet opt-in (beta, below), which pays x402
on `stellar:pubnet` in USDC only. MPP never pays on mainnet.

The opt-in was validated on 2026-11-23 on a service of our own, with two
dedicated accounts of the maintainer's: paid runs within the caps were read back
from the chain and matched the run ledger; a payment above the cap, a run that
could spend above the run cap, another payee, another asset and another network
were each refused before anything was signed; and a service that settles what
it should refuse failed the two checks that cover it, with both settlements
named ([the record, with each transaction](.planning/instawards/sow2/03-mpp-and-validation.md)).
Those were minutes of runs on one service of ours, from the command line and the
MCP server. Not run on mainnet: the Action's paid path, a service that is not
ours, a window of days, and MPP. The destructive check is irreversible wherever
it runs.

Nor can a target choose the network. The payment checks sign only for the
network the run names: `X402-06` to `X402-10` pay only an option on
`--network`, and `MPP-01` refuses a challenge for any other network before
anything is signed, both on its unpaid read and on the request it pays. `MPP-01`
pays through the run's RPC endpoint, not the SDK's default for the network, and
pays once per run. Before 0.7.0, `MPP-01` let the SDK sign for whichever
network the challenge named, through the SDK's default endpoint for it, so a
target asking for `stellar:pubnet` could have a mainnet transfer signed by the
payer key if that account holds mainnet funds (read from the SDK's source, not
run). Use a payer key that has never held mainnet funds. The advisory is
[GHSA-wm3g-w88q-73xx](https://github.com/wasit-dev/wasit/security/advisories/GHSA-wm3g-w88q-73xx).

In 0.7.0, `MPP-01` paid on `stellar:pubnet` when the run named it, with no cap,
and a channel commitment was signed without checking the bytes the RPC returned
for it, so a run on the test network pointed at a mainnet RPC signed a
commitment valid on mainnet. Both are fixed from 0.8.0-beta.1 on:
every network but the test networks is refused before a key is read, and a
commitment is signed only when it names the run's channel, amount and network.
The advisory is
[GHSA-7c36-rg54-r3v8](https://github.com/wasit-dev/wasit/security/advisories/GHSA-7c36-rg54-r3v8).

## Mainnet opt-in (beta)

Three switches, one per front end, never read from the config or from a tool
argument: `wasit run --mainnet`; the Action's `mainnet: true`, honoured only on
`workflow_dispatch`, on a GitHub-hosted runner, with `tier: payment`, on the
default branch, against a deployed service (no `service.start`, no local
`baseUrl`) and with nothing installed in the job before Wasit; and the
MCP server's start-up variables `WASIT_MAINNET_OPT_IN=1`, `WASIT_MAINNET_CONFIG`
and `WASIT_MAINNET_ENVIRONMENT`. A run also needs a `stellar:pubnet` environment
with `operatedByMe: true`, a pin to mainnet USDC and a payee that is not the
payer, an https RPC that serves mainnet, the key in `WASIT_MAINNET_PAYER_SECRET`
and in no other key variable, a payer holding at most $10.00 in USDC, and no
other mainnet run holding the lock (`wasit-mainnet.lock`) in its ledger's
folder. A payer that holds less than the run needs to finish its checks is
refused too, before anything is signed. It signs at most
$1.00 a payment and $5.00 a run (for the MCP server, $5.00 for its whole
process), writes every signature to its run ledger before the key signs, and
ends by comparing the payer's balances with that ledger.

- Use a dedicated account. The caps bound what Wasit signs, not what a person
  or a program holding the key can do: the bound there is that account's
  balance.
- In GitHub Actions the job rules stop a wrong workflow, not code that already
  ran in the job. Keep the key as the secret of a GitHub environment limited to
  the default branch, with a required reviewer. On GitHub Free, Pro and Team,
  required reviewers are available for public repositories only (GitHub's
  documentation on deployments and environments, read 2026-11-29).
- The MCP path is the weakest. An MCP server takes its environment from the
  client's configuration, so the key may sit in a file the agent can read, and
  an agent that reads the key is outside every limit of Wasit. Start the server
  from a shell that already holds the variable, and never write the key into an
  MCP config file. An agent with a shell can still read it.

## Authorization

**Only run Wasit against a service you own, or one whose operator has given you
explicit written permission to test.**

This is an operating policy, binding on the maintainer and on every user of the
tool. It is not a feature of the software, and it cannot be: no tool can
determine from a URL alone who owns the service behind it. The software will
not stop you from pointing it somewhere you should not. You are responsible for
where you point it.

The tool does enforce one narrower guard, described under *Destructive checks*
below, but that guard is about preventing an irreversible action taken by
mistake — not about establishing that you were authorised in the first place.

## Checks that spend money

These checks sign real payments. Each call spends; repeated calls spend
repeatedly.

| Check | What it does |
|---|---|
| `X402-06` | Settles a valid x402 payment against the target |
| `X402-07` to `X402-10` | Send payments the target must refuse: a corrupted signature, a replay, an underpayment, an expired authorization. A target that accepts the underpayment settles it |
| `X402-11` | Sends a valid payment with a request the target must refuse; a target that settles it takes the price (on Stellar, through `wasit run`) |
| `MPP-01` | Settles a full MPP charge-mode payment |

This is inherent to what they verify rather than an implementation choice: a
payment flow that was never exercised cannot be verified on-chain. `wasit run
--dry-run` shows what would be signed, but only a payment shows that it
settles. Every payment Wasit signs for a chain is held to $1.00, and a run to
$5.00; the MPP channel checks sign off-chain commitments, for which Wasit sends
no transaction, and those are not charged to the cap.

The default posture is the cheap one. `X402-06` to `X402-10` are skipped
entirely when no payer key is present, and `--read-only` (CLI) or
`readOnly: true` (MCP) restricts an x402 run to the free checks. `MPP-01` has
no read-only mode and always spends when it runs.

Over MCP these tools declare `idempotentHint: false` and say plainly in their
descriptions that each call spends, because an agent needs to know that before
deciding to retry on timeout or run a suite in a loop. An agent that retries a
spending check will drain the payer account, at which point every MPP check
fails for reasons that look nothing like the cause.

## Destructive checks

`MPP-13` closes a payment channel. The settlement is final, the channel can
never be reopened, and no later check can run against it.

It is skipped by default in both front ends. Running it requires two
independent things:

1. An explicit opt-in on the process — `--allow-destructive` on the CLI, or
   `WASIT_ALLOW_DESTRUCTIVE=1` / `--allow-destructive` when starting the MCP
   server.
2. A named channel the run is permitted to close, which must match the channel
   the target advertises in its own 402 challenge.

Neither alone is enough.

Over MCP the destructive path is a **separate tool**, registered only when the
opt-in is present at process start. Without it, `wasit_mpp_channel_test_with_close`
does not appear in `tools/list` at all. This is deliberate: an
`allowDestructive: true` parameter would be a boolean an agent could set for
itself, which is not human consent in any meaningful sense. An agent cannot
invoke a tool it cannot see.

## Key handling

Wasit signs with keys you supply. It needs them to do its job, and it does the
minimum with them.

- **Keys are read from environment variables.** Never from a config file:
  `wasit.config.json` is committed and the loader refuses a secret in it.
  `wasit run`, the Action and the MCP server take keys from the environment
  only. The older commands `wasit test`, `wasit mpp-charge` and
  `wasit mpp-channel` also accept `--payer-key` and `--commitment-key`; a key
  on a command line stays in your shell history and is visible in the process
  list, so prefer the environment variable. The CLI loads a `.env` file from the
  folder it runs in into its environment, except `wasit run` in CI and with
  `--mainnet` (whose key comes from `WASIT_MAINNET_PAYER_SECRET` in the shell
  only) and `wasit ci-report`.
- **Keys are never accepted as MCP tool arguments.** Every tool reads what it
  needs from the server's own environment, so an agent never handles a key and
  a key can never end up in a conversation transcript. A missing key returns an
  error naming the variable to set, not a prompt to supply one.
- **Keys are never logged, persisted, or transmitted anywhere except to the
  Stellar network as part of a signed transaction.** Check output reports
  public keys and transaction hashes; it does not report secrets.
- **`.env` is gitignored.** `.env.example` documents every variable by name
  with no values.

Use a dedicated testnet account with only as much balance as the run needs. Do
not reuse a key that has any other purpose.

## Install-time guarantees

What installing and starting Wasit does, as of `0.8.0-beta.3` (npm tag `beta`),
each with how it was checked. They are statements about what these packages
do, not promises about a later version: the section changes when the facts do.

- **No install scripts.** `@wasit-dev/core`, `@wasit-dev/cli` and
  `@wasit-dev/server` declare no `preinstall`, `install` or `postinstall`
  script, and neither does any package they pull in. Checked on 2026-11-30 on a
  clean `npm install @wasit-dev/cli@beta @wasit-dev/server@beta` (287 packages):
  a walk of the installed tree found none, and no package marked for a native build (gypfile). The only
  hook of the three packages is `prepack` in `@wasit-dev/server`, which copies
  `docs/CHECKS.md` when the maintainer builds the package, not when you
  install it.
- **No telemetry.** Wasit's code has no analytics, tracking or crash reporting
  (a search of the published code for the usual names found none, 2026-11-30)
  and sends nothing to us. It contacts the service you point it at; the chain
  endpoints its checks read (the public ones of the test networks by default,
  the RPC you set on mainnet); and, for the key setup of `wasit init` and
  `wasit wallet` on Stellar testnet, Friendbot and Horizon. The x402 client's
  payments go to the facilitator of the service you test.
- **Secrets come from the environment.** See Key handling above for the exact
  rule, including the `--payer-key` flags and the `.env` file the CLI loads.
  Keys are never accepted as MCP tool arguments, and `wasit init` never writes a
  secret into the config or prints one.
- **The destructive tool is behind an explicit opt-in.** `MPP-13` needs two
  things and has its own MCP tool, registered only when the opt-in is present
  at start (Destructive checks above).
- **The mainnet opt-in is off by default and capped.** It needs a switch set for
  one run, never a config value or an MCP tool argument; it signs at most $1.00 a
  payment and $5.00 a run, with the builder's own dedicated key in
  `WASIT_MAINNET_PAYER_SECRET` (Mainnet opt-in above).

## Reporting and disclosure

Three different things can be wrong, and each is told to somebody different:
a defect in Wasit itself comes to us, a defect Wasit finds in your service
goes to its operator, and a defect in an upstream SDK goes to its
maintainers. The first two are always reported privately. For an upstream
open-source SDK, a defect that is exploitable goes to its maintainers
privately, through their own security policy; a non-exploitable conformance
defect goes to their public issue tracker, where they already triage bugs.
Every upstream report Wasit has filed so far is of the second kind.

### Reporting a vulnerability in Wasit

Report privately first. Do not open a public issue for a security problem.

Email **[contact@usewasit.dev](mailto:contact@usewasit.dev?subject=Wasit%20security%20report)** with:

- What the problem is and what an attacker could do with it
- Steps to reproduce, ideally against the bundled fixture servers
- The versions involved (`@wasit-dev/core`, Node, and the relevant SDK versions)

You should get an acknowledgement within 72 hours. If a fix is warranted, it
will be released before public discussion of the details, and you will be
credited unless you prefer otherwise.

Things that are in scope: key material leaking into output, logs, or MCP tool
arguments; a destructive check running without both required opt-ins; a check
that reports PASS without actually verifying what its pass criteria in
[CHECKS.md](docs/CHECKS.md) claim.

Things that are not: the fact that some checks spend money, or that the tool
will run against a target you were not authorised to test. Both are documented
above and are properties of the tool working as designed.

### Findings about services Wasit tests

When Wasit finds a conformance defect in somebody else's service:

- The operator is told privately first, with enough detail to reproduce it.
- A reasonable window is given to respond before anything is published.
- Aggregate results may be published — how many services were tested and what
  classes of defect appeared — but **no individual service is named without its
  operator's written permission.**
- A defect that is exploitable, rather than merely non-conformant, is treated
  as a vulnerability disclosure rather than a test result, and is not published
  on a timetable of ours.

A FAIL from Wasit is a statement about a specific check against a specific
target at a specific moment. It is not a security assessment. See
[design/scope-boundary.md](docs/design/scope-boundary.md) for what a passing result
does and does not mean.

### Findings in upstream SDKs

Defects found in the official SDKs during development are documented in
[findings/upstream-sdk.md](docs/findings/upstream-sdk.md) and reported to their
maintainers — three so far, filed as
[stellar-mpp-sdk#66](https://github.com/stellar/stellar-mpp-sdk/issues/66),
[#67](https://github.com/stellar/stellar-mpp-sdk/issues/67) and
[#70](https://github.com/stellar/stellar-mpp-sdk/issues/70). Those are protocol,
packaging and developer-experience defects rather than exploitable
vulnerabilities; anything exploitable would go to the maintainers privately and
would not appear in that file until it was resolved.

## Known advisories in a clean install

In 0.8.0-beta.3 (npm tag `beta`), `npm run verify:clean-install` found no
advisory in a fresh install of all three packages (2026-11-30), as in
0.8.0-beta.2 (2026-11-28) and 0.8.0-beta.1 (2026-11-20). In 0.8.0-beta.2,
`npm audit` on an install of `@wasit-dev/cli@beta` and
`@wasit-dev/server@beta` from npm found none (2026-11-28); an install made
after `@x402/*` 2.29.0 came out resolves `@x402/core` with `zod` 4.6 and none
of the `zod` 3 advisory (GHSA-mrhx-c7xc-m3w5) that 2.28.0 carried, which
0.8.0-beta.3 pins out. That install also holds two majors of
`@stellar/stellar-sdk`: 16.4.1 for core and MPP, 17.4.0 nested under
`@x402/stellar`. During that install npm prints two `ERESOLVE overriding peer
dependency` warnings:
`@stellar/mpp` 0.7.1 declares the peer range `@stellar/stellar-sdk ^15.1.0`,
and Wasit uses 16.4.1, with which its MPP checks passed on the Stellar test
network (2026-11-16, and on the release build of 0.8.0-beta.2 on 2026-11-28).
The rest of this section describes 0.7.0.

`npm audit` on a fresh install of all three packages (0.7.0, measured
2026-10-08) reports nine packages: eight high, one moderate. Installing
`@wasit-dev/cli` alone reports eight (seven high, one moderate), since it pulls
a smaller slice of the same graph. None originate in Wasit's own code. They
arrive by two routes:

- `@stellar/mpp@0.7.1` brings older copies of two packages alongside the ones
  Wasit declares. `@stellar/stellar-sdk@15.1.0`, because `@stellar/mpp` peers on
  `^15.1.0`, brings `axios@1.15.0` and `toml@3.0.0` (high). `mppx@0.6.31`,
  because `@stellar/mpp` peers on `^0.6.29`, is matched by the "gas draining"
  advisories (moderate), which affect `mppx` before 0.8.2; the `mppx` Wasit
  declares resolves 0.8.19.
- `@stellar/stellar-sdk@16.3.1`, the version Wasit and `@x402/stellar@2.28.0`
  both resolve, pins `axios@1.18.0`, which axios advisories published since
  0.6.0 now match (fixed in axios 1.20.0). No 16.x release of the SDK moves past
  axios 1.18.0. 17.2.1 pins axios 1.20.0, but `@x402/stellar` 2.28.0, its latest,
  requires `^16.3.0`, so moving Wasit to 17 would install two copies of the SDK.

`@stellar/mpp`, `@x402/stellar` and the three `@wasit-dev/*` packages appear in
that count only because npm marks a package that depends on an affected one.
Wasit 0.7.0's own code has the two MPP defects of
[GHSA-7c36-rg54-r3v8](https://github.com/wasit-dev/wasit/security/advisories/GHSA-7c36-rg54-r3v8),
fixed in 0.8.0-beta.1; versions up to 0.6.0 have the `MPP-01` network issue
described under [Testnet by default](#testnet-by-default),
[GHSA-wm3g-w88q-73xx](https://github.com/wasit-dev/wasit/security/advisories/GHSA-wm3g-w88q-73xx).

There is no downstream fix. The levers are `@stellar/mpp`'s two peer ranges,
reported upstream as
[stellar-mpp-sdk#70](https://github.com/stellar/stellar-mpp-sdk/issues/70) and
written up in [findings/upstream-sdk.md](docs/findings/upstream-sdk.md), whose
fix has merged upstream while `@stellar/mpp@0.7.1` is still the latest on npm;
and a release of the Stellar SDK's 16 line on a fixed axios, or `@x402/stellar`
accepting 17 (all checked 2026-10-08).
`npm run verify:clean-install` installs all three packages and prints the
audit on every CI run, so the count is measured rather than remembered.

This is stated here rather than left to be discovered: a tool that checks other
people's compliance should be legible about its own supply chain.

## Supported versions

Wasit is pre-1.0 and published on npm as `@wasit-dev/core`, `@wasit-dev/cli`
and `@wasit-dev/server`. Only the latest published version and `main` are
supported. There are no backports, and check behaviour may change as the x402
and MPP specifications stabilise — which is why every check in
[CHECKS.md](docs/CHECKS.md) records the specification and SDK version it was
verified against, and why every report should record the same.