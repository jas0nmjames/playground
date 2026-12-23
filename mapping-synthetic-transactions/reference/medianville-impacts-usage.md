# Medianville usage and cost per milestone (impacts I4)

Impacts plan step I4, Dec 23, 2026: how many tokens Medianville's Claude sessions used, on which models, and what that would cost at API list prices, milestone by milestone from M0 to the work after v7. Every figure comes from a record; where no record exists the row says "not recorded". Nothing here is estimated. The per-session data is in [`medianville-impacts-usage-sessions.csv`](medianville-impacts-usage-sessions.csv), one row per session and model.

This is an account of the work, not a bill. The cost column is the API list-price equivalent of the tokens, which is a way to compare sessions and milestones, not what Jason paid: the work ran on a Claude subscription. It doesn't touch the README's energy table, which waits on Jason's decisions about the [I3 research](medianville-impacts-energy-research.md).

## Per milestone

Recorded sessions only. Tokens are summed over every model a session used, subagents and builders included.

| Milestone | Sessions recorded | Input | Cache write | Cache read | Output | Total tokens | List-price cost | Cost by model | Cost without a per-model split |
|---|---|---|---|---|---|---|---|---|---|
| M1–M2 | 1 | 210 | 570k | 29.9M | 112k | 30.6M | $12.78 | Opus 100% | none |
| M3 | 1 | 74k | 986k | 36.2M | 123k | 37.3M | $17.56 | Opus 100%, Haiku <1% | none |
| M4 | 1 | 4k | 58k | 2.9M | 17k | 3.0M | $1.40 | Opus 100% | none |
| M6 | 17 | 437k | 16.1M | 584.6M | 2.4M | 603.5M | $217.86 | Opus 78%, Sonnet 22%, Haiku 1% | none |
| M7 | 1 | 7k | 1.3M | 65.9M | 186k | 67.4M | $27.67 | Opus 100% | none |
| M8 to v6 | 7 | 702k | 13.4M | 535.6M | 2.5M | 552.2M | $172.97 | Opus 69%, Sonnet 30%, Haiku 1% | none |
| M8 v6 to v7 | 38 | 1.2M | 22.2M | 862.6M | 2.8M | 888.8M | $310.26 | Opus 84%, Sonnet 15%, Haiku <1% | 77% |
| After v7 | 6 | 536k | 1.8M | 73.0M | 320k | 75.7M | $34.56 | Opus 100% | 100% |
| **All recorded** | **72** | 3.0M | 56.5M | 2,190.7M | 8.4M | **2,258.6M** | **$795.06** | Opus 81%, Sonnet 19%, Haiku 1% | 34% |

"Cost by model" counts a session's total under its main model when the record has no per-model split (last column). Those sessions mostly ran on their main model alone, but some started Sonnet or Haiku helpers, so the Opus share after v6 is an upper bound.

**What the record doesn't cover, per milestone.** These are left out of the totals above, not estimated:

| Milestone | Not recorded | Token counts from the README (transcripts, not in the totals) |
|---|---|---|
| M0 The idea | All of it: the thinking and planning chats in the Claude app | none |
| M1 and M2 | The first day, generated in the Claude app with Fable 5.2 on Nov 16; the research, city design and visual prototypes in the Claude app | none |
| M3 | Evidence research in the Claude app; phase 2 home downloads on the Mac (Nov 19) | none |
| M4 | Systems lens and data explorer (Claude app); tagging records with the lens blocks (cloud, session not found); intro and About page (Mac) | Rename to Medianville: 197 requests, about 50M tokens |
| M5 | Phase 3 batches on the Mac | Phase 4: 215 requests, about 92M tokens. Phase 5: 300 requests, about 106M. Phase 6: 181 requests, about 42M |
| M6 | Sources and docs review; the Nov 23 direct pushes (WebGL fallback, horizontal lines, lens colours review, design critique, menu); Nov 30 labs import and era kits lab (Mac); labs and the project plan in the Claude app | Polish pass: 120 requests, about 18M tokens. Public sharing: 150 requests, about 34M. Lens on laptops: 70 requests, about 8.5M |
| M7 | Nothing known | (The README's 165 requests and about 54M tokens are the same session as the record, counted mid-session) |
| M8 to v6 | v6 docs pass (Mac, Dec 9) | none |
| M8 v6 to v7 | Social video and total transactions (Mac, Dec 10); the claude.ai planning chats behind the handoff and the impacts plan | none |
| After v7 | The threads started on the night of Dec 22 (this one included) are still running; two counted ones are partial | none |

M5 has no session record at all: all of its work ran in Claude Code on Jason's Mac. Its README counts add up to about 240M tokens, which would put it between M7 and M8 in size.

## What the numbers say

- **72 sessions recorded, about 2.26 billion tokens, $795 at list prices.** 97% of the tokens are cache reads: the same project context read again on every step. Output, the text and code Claude actually wrote, is 8.4M tokens.
- **The work grew with the city.** M1 to M4 together are under $32 of recorded work. M6 (refinements, the city plan and the Full scale city) is $218, M8 up to v6 is $173, and the v6-to-v7 stretch, when the project ran as many threads at once, is $310 over 38 sessions.
- **The biggest single sessions** were the long build runs: fidelity 3's six districts ($65.22, Dec 15), wave 3v's valley city ($59.68, Dec 8), the wave 3a Full scale build ($56.16, Dec 1), the milestones and GitHub sync ($53.77, Nov 24) and the M8 tracks ($52.77, Dec 8).
- **Sonnet wrote as much as Opus.** Where the record splits by model, Sonnet produced 2.94M output tokens and Opus 2.90M, but Opus was about three quarters of the cost: Sonnet did the long builds, Opus planned and reviewed.
- **Haiku is under 1% of the cost**, mostly web searches and short helper calls.

## Method

**Sources.** Claude Code sessions that ran in the cloud (Nov 17 to Dec 15) and as project threads (Dec 15 on) keep a server-side record of their usage:

- Each turn's result event carries the session's running usage per model: input, cache write, cache read and output tokens, and a cost in US dollars with cost basis "list". The newest result event holds the session's totals. 30 sessions were read this way, so their rows are split by model (`model_split` = yes).
- The session record also holds a compact total (input, cache write, cache read, output, cost) without a per-model split. 42 sessions were read this way; their rows carry the session's main model (`model_split` = no). For one session read both ways (fidelity 3), the two totals differ by 0.06%.

**Cost.** The records' own cost figure, at API list prices for each model. Not what was paid, and not adjusted for subscription limits or discounts.

**Milestones.** Each session is assigned by date and by the pull requests it opened, against the "When" sections of the milestone READMEs in [`story/`](../story/). M1 and M2 share one session (v1 and v3 came into the repo together on Nov 17). M8 is split at the v6 release (Dec 9) because v6 and v7 are separate builds. The Dec 23 rows are "After v7"; the plan hasn't named a milestone for them.

**Counted once.** A thread's subagents and builders are inside its own record. Threads started by a coordinator are separate sessions with their own records, so a coordinator's total doesn't include its threads'.

**Limits of the record.**
- Claude Code sessions run on Jason's Mac (the bridge sessions) leave usage only in the Mac's local transcripts, so they are "not recorded" here. The README's counts for some of them came from those transcripts and are shown above, separately.
- Claude app and claude.ai chats aren't visible from Claude Code at all.
- The record counts tokens and cost, not model requests, so it can't be turned into the README's 18 Wh-per-request energy figure directly. Per-token energy figures are discussed in the [I3 research](medianville-impacts-energy-research.md).
- The running totals appear to carry across a session's restarts (checked on one session where the turn counter reset and the totals kept growing). If some session lost its totals on a restart, its row would be low.
- Two rows are still running and partial: the Dec 23 coordinator (the first Opus 5.6 session) and "Rethink zooming down to street level".
- Sessions outside Medianville (other playground projects) are left out.

**Joining with energy.** The CSV's `milestone` column is the key the impacts page (I6) can use to put these figures beside the README's energy rows.

## Keeping it current

Each new milestone adds its sessions: read each session's newest result event (or its record's total), add one row per model to the CSV, and recompute the table. A session on the Mac can be added from its local transcript if Jason runs a count there.
