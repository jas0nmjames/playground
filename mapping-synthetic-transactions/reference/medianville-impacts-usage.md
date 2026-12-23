# Medianville usage and cost per milestone (impacts I4)

Impacts plan step I4, Dec 23, 2026: how many tokens Medianville's Claude sessions used, on which models, and what that would cost at API list prices, milestone by milestone from M0 to the work after v7. Every figure comes from a record; where no record exists the row says "not recorded". Nothing here is estimated. The per-session data is in [`medianville-impacts-usage-sessions.csv`](medianville-impacts-usage-sessions.csv), one row per session and model.

This is an account of the work, not a bill. The cost column is the API list-price equivalent of the tokens, which is a way to compare sessions and milestones, not what Jason paid: the work ran on a Claude subscription. It doesn't touch the README's energy table, which waits on Jason's decisions about the [I3 research](medianville-impacts-energy-research.md).

## Per milestone

Counted sessions only: 72 Claude Code sessions with a server-side record (cloud and project threads) and 26 Claude Code sessions run on Jason's Mac, counted from the Mac's local logs. Tokens are summed over every model a session used, subagents and builders included. Only the server records carry a cost, so the Mac sessions have tokens and request counts but no price.

| Milestone | Sessions: record + Mac | Input | Cache write | Cache read | Output | Total tokens | List-price cost (session records only) | Cost by model | Cost without a per-model split |
|---|---|---|---|---|---|---|---|---|---|
| M1–M2 | 1 + 0 | 210 | 570k | 29.9M | 112k | 30.6M | $12.78 | Opus 100% | none |
| M3 | 1 + 0 | 74k | 986k | 36.2M | 123k | 37.3M | $17.56 | Opus 100%, Haiku <1% | none |
| M4 | 1 + 3 | 5k | 850k | 69.2M | 213k | 70.2M | $1.40 (+3 Mac sessions not priced) | Opus 100% | none |
| M5 | 0 + 4 | 2k | 7.1M | 443.5M | 1.4M | 452.1M | not recorded | no cost record | — |
| M6 | 17 + 16 | 441k | 21.7M | 1,242.0M | 4.3M | 1,268.4M | $217.86 (+16 Mac sessions not priced) | Opus 78%, Sonnet 22%, Haiku 1% | none |
| M7 | 1 + 0 | 7k | 1.3M | 65.9M | 186k | 67.4M | $27.67 | Opus 100% | none |
| M8 to v6 | 7 + 1 | 702k | 13.6M | 541.1M | 2.5M | 557.8M | $172.97 (+1 Mac session not priced) | Opus 69%, Sonnet 30%, Haiku 1% | none |
| M8 v6 to v7 | 38 + 2 | 1.2M | 22.6M | 883.5M | 2.9M | 910.2M | $310.26 (+2 Mac sessions not priced) | Opus 84%, Sonnet 15%, Haiku <1% | 77% |
| After v7 | 6 + 0 | 536k | 1.8M | 73.0M | 320k | 75.7M | $34.56 | Opus 100% | 100% |
| **All counted** | **72 + 26** | 3.0M | 70.5M | 3,384.2M | 12.1M | **3,469.9M** | **$795.06** (+26 Mac sessions not priced) | Opus 81%, Sonnet 19%, Haiku 1% | 34% |

"Cost by model" counts a session's total under its main model when the record has no per-model split (last column). Those sessions mostly ran on their main model alone, but some started Sonnet or Haiku helpers, so the Opus share after v6 is an upper bound.

**Requests on the Mac.** The Mac's logs also give the number of model requests, which the server records don't: 269 in M4, 1,189 in M5, 2,077 in M6, 51 in M8 up to v6 and 107 from v6 to v7, 3,693 in all. These are the unit the README's energy method uses (18 Wh per request); applying it waits on the I3 decisions.

**What isn't counted, per milestone.** Left out of the totals above, not estimated:

| Milestone | Not recorded |
|---|---|
| M0 The idea | All of it: the thinking and planning chats in the Claude app |
| M1 and M2 | The first day, generated in the Claude app with Fable 5.2 on Nov 16; the research, city design and visual prototypes in the Claude app |
| M3 | Evidence research in the Claude app |
| M4 | Systems lens and data explorer (Claude app; the README estimates about 90 and 70 requests); tagging records with the lens blocks (a cloud session not found) |
| M6 | Labs, research pass E and the project plan in the Claude app |
| M8 v6 to v7 | The claude.ai planning chats behind the handoff and the impacts plan |
| After v7 | The threads started on the night of Dec 22 are still running; two counted ones are partial |

## What the numbers say

- **98 sessions counted, about 3.47 billion tokens.** About 98% of them are cache reads: the same project context read again on every step. Output, the text and code Claude actually wrote, is 12.1M tokens.
- **The 72 sessions with a server record come to $795 at list prices.** The 26 Mac sessions, about 1.21 billion tokens, have no price in their logs.
- **M5 and M6 were bigger than the records alone showed.** M5 ran entirely on the Mac: 4 sessions, 1,189 requests, about 452M tokens. M6 is the largest milestone at about 1.27 billion tokens, half of them from the Mac, including three long sessions in parallel on Nov 23.
- **The work grew with the city.** M1 to M4 together come to about 138M tokens. M5 alone is 452M, M6 about 1.27 billion, and M8's two builds about 1.47 billion.
- **The biggest single sessions** were the long build runs: fidelity 3's six districts ($65.22, Dec 15), wave 3v's valley city ($59.68, Dec 8), the wave 3a Full scale build ($56.16, Dec 1), the milestones and GitHub sync ($53.77, Nov 24) and the M8 tracks ($52.77, Dec 8). On the Mac, the largest were the Nov 23 sessions (up to 393 requests and 182M tokens each) and the phase 2 and 3 session (479 requests, 176M tokens).
- **Opus did most of the writing early, Sonnet shared it later.** Across everything split by model, Opus wrote 6.33M output tokens, Sonnet 3.17M and Haiku 0.57M. In the cloud records from Nov 26 on, Sonnet did the long builds and wrote about as much as Opus, while Opus planned and reviewed and was about three quarters of the cost.
- **Haiku is under 1% of the cost**, mostly web searches and short helper calls.

## Method

**Server records.** Claude Code sessions that ran in the cloud (Nov 17 to Dec 15) and as project threads (Dec 15 on) keep a record of their usage on the server:

- Each turn's result event carries the session's running usage per model: input, cache write, cache read and output tokens, and a cost in US dollars with cost basis "list". The newest result event holds the session's totals. 30 sessions were read this way, so their rows are split by model (`model_split` = yes).
- The session record also holds a compact total (input, cache write, cache read, output, cost) without a per-model split. 42 sessions were read this way; their rows carry the session's main model (`model_split` = no). For one session read both ways (fidelity 3), the two totals differ by 0.06%.

**Mac logs.** Claude Code sessions run on Jason's Mac keep no usage on the server; their local logs do. With Jason's go-ahead on Dec 23, a script on the Mac read only the usage fields from the logs of the playground's project folders (session id, timestamps, working folder, git branch, and each reply's message id, model and token counts), with no message text. Each reply is counted once by its message id, and subagent logs are folded into their parent session. The logs reach back to April 2026, so none from this project had been cleared. 27 sessions were found from Nov 19 to Dec 10; one, on another playground project's branch, is left out. Sessions are matched to work by branch, date and request count: the README's transcript counts for the rename, phases 4 to 6, the polish pass, the public sharing pass, the lens on laptops and the intro agree within a few requests (the logs are a little higher, as the README's counts were taken before each session ended). Two Nov 30 sessions and one Nov 23 session ran from the repository root, so they may include a little non-Medianville work. The phase 2 and 3 session (branch `halvern-v2-phase3`, from before the rename) is put under M5, though its first hours finished M3's phase 2.

**Cost.** The server records' own cost figure, at API list prices for each model. Not what was paid, and not adjusted for subscription limits or discounts. The Mac logs carry no cost, and none is worked out for them here.

**Milestones.** Each session is assigned by date, branch and the pull requests it opened, against the "When" sections of the milestone READMEs in [`story/`](../story/). M1 and M2 share one session (v1 and v3 came into the repo together on Nov 17). M8 is split at the v6 release (Dec 9) because v6 and v7 are separate builds. The Dec 23 rows are "After v7"; the plan hasn't named a milestone for them.

**Counted once.** A thread's subagents and builders are inside its own record. Threads started by a coordinator are separate sessions with their own records, so a coordinator's total doesn't include its threads'. The README's own request and token counts for three cloud sessions (Nov 17, the milestones pass, M7) were taken mid-session and are superseded by the records; they stay in the CSV as cross-checks.

**Limits.**
- Claude app and claude.ai chats aren't visible from Claude Code at all.
- The server records count tokens and cost, not requests, so the 72 recorded sessions can't be put on the README's 18 Wh-per-request footing directly. Per-token energy figures are discussed in the [I3 research](medianville-impacts-energy-research.md).
- The running totals in a server record appear to carry across a session's restarts (checked on one session where the turn counter reset and the totals kept growing). If some session lost its totals on a restart, its row would be low.
- Two rows are still running and partial: the Dec 23 coordinator (the first Opus 5.6 session) and "Rethink zooming down to street level".
- Sessions outside Medianville (other playground projects) are left out.

**Joining with energy.** The CSV's `milestone` column is the key the impact page (I6) uses to put these figures beside the README's energy rows.

## Keeping it current

Each new milestone adds its sessions: read each session's newest result event (or its record's total), add one row per model to the CSV, and recompute the table. A session run on the Mac is added from its local log the same way as above.
