# Job 06 — Release and final report

Status: 🟡 **IN PROGRESS** (pre-releases out) · Deliverable: **Overall** · Week: **4** (the pre-release is at the end of week 2, job 02) · Depends on: all

## Goal

The release on GitHub (and on npm for any package that changes), with green CI and
the test counts, a short video of the Action on a pull request, and a final report
of what was built and delivered, with the evidence link for each deliverable. The
opt-in is offered to builders only if the week 3 validation passed, from the commit
on `main` that passed it, until the release.

## Acceptance criteria

- [ ] The pre-release tag exists (end of week 2) and the release is published.
- [ ] CI is green and the test counts are stated.
- [ ] A short video of the Action on a pull request.
- [ ] The final report links the evidence for each deliverable (`07-evidence-submission.md`).

## Result

**Pre-releases (2026-11-20, 2026-11-28 and 2026-11-30).** `0.8.0-beta.1`, `0.8.0-beta.2` and `0.8.0-beta.3` are on GitHub and on npm under the `beta` tag; `latest` stays at 0.7.0 until the final release. For `0.8.0-beta.3`: [the release](https://github.com/wasit-dev/Wasit/releases/tag/v0.8.0-beta.3), [CI on `main`](https://github.com/wasit-dev/Wasit/actions/runs/46312832298) green, offline tests command line 489, core 1264, server 63, Action 210, every suite with payments conformant on the release build, and the example project's Action running on it on `main` ([run](https://github.com/dzakwannajmi/x402-example-paywall/actions/runs/46315876338), 3 graded). The details are in [the evidence table](07-evidence-submission.md).

Not done yet: the final release `0.8.0`, the short video of the Action on a pull request, and the final report.
