<!-- wasit-report -->
**Wasit: ✅ conformant.** 1 graded, 2 no verdict on local, stellar:testnet. Wasit 0.8.0-beta.3 (core 0.8.0-beta.3), built from commit 48a0aa6, x402 v2, @x402/core 2.32.0, @x402/stellar 2.32.0, @stellar/mpp 0.7.1, mppx 0.8.14, @stellar/stellar-sdk 16.4.1.

| Endpoint | Protocol | Outcome | Checks |
| --- | --- | --- | --- |
| quote-of-the-day | x402 | ✅ conformant | challenge 5/5; payment not run: read-only tier |
| quote-mpp-charge | mpp-charge | ⚠️ no-verdict | MPP charge not run: read-only tier |
| quote-mpp-channel | mpp-channel | ⚠️ no-verdict | MPP channel not run: read-only tier |

### ✅ quote-of-the-day · x402 · conformant

|   | Check | Result |
| --- | --- | --- |
| ✅ | X402-01 402 Response Status | PASS |
| ✅ | X402-02 Payment Header Present | PASS |
| ✅ | X402-03 Header Payload Decodable | PASS |
| ✅ | X402-04 Required Fields Present | PASS |
| ✅ | X402-05 Network Identifier Valid | PASS |
| ⚪ | X402-06 Signature Resubmit Accepted | SKIP |
| ⚪ | X402-07 Invalid Signature Rejected | SKIP |
| ⚪ | X402-08 Payment Replay Rejected | SKIP |
| ⚪ | X402-09 Underpayment Rejected | SKIP |
| ⚪ | X402-10 Expired Authorization Rejected | SKIP |
| ⚪ | X402-11 Rejected Request Not Settled | SKIP |

### ⚠️ quote-mpp-charge · mpp-charge · no-verdict

|   | Check | Result |
| --- | --- | --- |
| ⚪ | MPP-01 Charge Settlement On-Chain | SKIP |

### ⚠️ quote-mpp-channel · mpp-channel · no-verdict

|   | Check | Result |
| --- | --- | --- |
| ⚪ | MPP-10 Channel Deploy | SKIP |
| ⚪ | MPP-11 Cumulative Commitment Ordering | SKIP |
| ⚪ | MPP-12 Challenge Replay Rejection | SKIP |
| ⚪ | MPP-14 Commitment Replay Rejection | SKIP |

### Not graded
- **quote-mpp-charge**: no-verdict. Payment checks not run: pull request
- **quote-mpp-channel**: no-verdict. Payment checks not run: pull request

### Changed since main
Compared with the last green run on main: run 46315876338, started 2026-11-29 22:07 UTC. Runs on main that failed after it are counted under Recent failures on main, not here.
No change since main.

### Recent failures on main
- quote-of-the-day X402-06: could not run in 1 of the last 16 runs on main
- quote-mpp-channel MPP-11: could not run in 1 of the last 3 runs on main
- quote-mpp-channel MPP-12: could not run in 1 of the last 3 runs on main
- quote-mpp-channel MPP-14: could not run in 1 of the last 3 runs on main

### Notes
- Tier: read-only \(payment checks not run: pull request\). Nothing was signed.

<details><summary>Details of each check</summary>

**quote-of-the-day**

- ✅ X402-01 402 Response Status: Server responded with 402 as required.
- ✅ X402-02 Payment Header Present: Payment header found.
- ✅ X402-03 Header Payload Decodable: Header decoded to valid JSON.
- ✅ X402-04 Required Fields Present: All required v2 fields present.
- ✅ X402-05 Network Identifier Valid: Network identifier "stellar:testnet" is valid.
- ⚪ X402-06 Signature Resubmit Accepted: Skipped: payment checks not run: pull request
- ⚪ X402-07 Invalid Signature Rejected: the same reason as above.
- ⚪ X402-08 Payment Replay Rejected: the same reason as above.
- ⚪ X402-09 Underpayment Rejected: the same reason as above.
- ⚪ X402-10 Expired Authorization Rejected: the same reason as above.
- ⚪ X402-11 Rejected Request Not Settled: the same reason as above.

**quote-mpp-charge**

- ⚪ MPP-01 Charge Settlement On-Chain: Skipped: payment checks not run: pull request

**quote-mpp-channel**

- ⚪ MPP-10 Channel Deploy: Skipped: payment checks not run: pull request
- ⚪ MPP-11 Cumulative Commitment Ordering: the same reason as above.
- ⚪ MPP-12 Challenge Replay Rejection: the same reason as above.
- ⚪ MPP-14 Commitment Replay Rejection: the same reason as above.

</details>

