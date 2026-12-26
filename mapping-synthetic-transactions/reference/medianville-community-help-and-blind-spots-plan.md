# Help between households, and what Medianville can't see yet (plan, Dec 2, 2026)

**Status:** idea, task list and a register of blind spots; nothing to build yet (Jason, Dec 2). Sits beside `claude/medianville-lens-enabling-contexts-plan.md` (what helped) and `claude/medianville-lens-future-layer-plan.md` (the triple bottom line overlay).

## Part 1: Unpaid help between households

### The idea (Jason, Dec 2)

Medianville counts unpaid labor (13,234 unpaid jobs on the baseline day), but almost all of it happens inside a household or to the person themselves: caring for a spouse, getting a child to school, waiting on a phone line, keeping availability open. What's missing is help **between** households and toward the community, which never shows up in a ledger but makes a place feel like a community:
- One family watching another's children, or sitting with a neighbor's parent.
- Helping with a task at another home: installing a kitchen, housework, raking leaves, moving furniture.
- Giving professional skills for free, such as building a website for a friend's business or doing a neighbor's taxes.
- Volunteering through an organization: church, school, food bank, coach, fire department.
- Mutual aid: meal trains, rides, lending tools and cars, the savings circles and church ride lists the lens already describes.

**Check first (task U1):** as far as the project docs show, the run has none of these as records. The savings circles and ride lists appear only as context in the systems lens. Confirm against the simulator's job list before designing.

### Principles (draft)

1. **Two parties, no money.** A record from one household (or person) to another household or an organization, with hours and no payment. It uses the existing unpaid-work line style, drawn between two homes.
2. **Value it two ways, clearly labeled:** hours, and an estimated replacement cost (what the same work would cost to buy), as an estimate with its wage source. Many people would not put a price on helping a neighbor, so the dollar figure stays secondary.
3. **Reciprocity, not charity framing.** Help often runs both ways over time. No hero and recipient roles; no moralizing (prompt rule 6).
4. **Not stereotyped** (H1 rubric, criterion 4). Who helps whom follows the evidence by age, district and household type, not assumptions about which groups are "close-knit".
5. **It counts on the people bottom line** in the triple bottom line overlay, and works as an enabling circumstance and a balancing loop in the systems lens.

### Tasks

| # | Task | Who / model | Output |
|---|---|---|---|
| **U1** | **Audit what exists:** every unpaid job kind in the simulator and run, who the parties are, and whether any cross households or reach organizations. | Haiku inventory, Opus summary | Coverage table and gaps |
| **U2** | **Research rates and evidence:** time-use surveys (ATUS categories for helping people outside the household and volunteering); the Census and AmeriCorps survey on volunteering and informal helping; caregiving surveys on non-family caregivers; replacement-cost wage sources; differences by age, rurality, income and religion; sources across the spectrum on civil society and social capital. | Opus research (deep-research skill) | Rows added to the human-evidence set, with evidence ids |
| **U3** | **Design the jobs:** a short list of new job kinds (for example `community.help_other_household_childcare`, `community.help_other_household_project`, `community.pro_bono_skills`, `community.volunteer_org`, `community.mutual_aid`), their parties, hours, replacement cost, and when each happens (weekends, evenings, after storms). | Opus spec | Generator spec section and data dictionary entries |
| **U4** | **Link it across the project:** how the records show in the city (a line between two homes), in Data (filters and a "help given / help received" view per household), in the systems lens (each district's community circumstances and balancing loops point to real records), and in the triple bottom line overlay (the people ledger). | Opus, with Jason | Notes added to the view architecture and both plans |
| **U5** | **Change the simulator and rerun** in the next simulator phase, beside the other missing jobs, with tests that every help record has two distinct parties and no money moves. | Sonnet build, Opus review | PR into `development`, new run |
| **U6** | **Hand-written sample:** a few dozen of the new records read and written by hand, checked against the H1 rubric for plausibility and stereotypes. | Opus | Sample and grades |
| **U7** | **Review:** a fresh reader checks that community help reads as ordinary life, not charity, and isn't concentrated on stereotyped groups. | Fresh Opus | Review notes and fixes |

## Part 2: What Medianville can't see yet

A register of blind spots, so they're stated plainly instead of discovered. **Task B1:** turn it into a short "What Medianville can't see yet" section on the About page, linked from the README's "What's real and what isn't", before the next big release. Keep it current as items move into the model.

| Blind spot | Why it matters | Where it's planned |
|---|---|---|
| **Help between households and volunteering** | Much of what makes a place a community never touches a ledger | Part 1 above (U1 to U7) |
| **Costs to the planet (externalities)** | Profit and people are counted; planet mostly isn't | Triple bottom line overlay, F1 to F10 |
| **What helped places, not only what held them back** | The lens explains places mainly by constraints | Lens wave 4b, `medianville-lens-enabling-contexts-plan.md` |
| **Wealth and home equity** | Income is modeled, wealth isn't, so wealth gaps can't show | Parked mechanism I4 in `medianville-future-phases.md` |
| **History as an input** | Redlining and district history are narrative in the lens, not inputs to prices or credit | I4; phase C (circumstances drive the simulator) |
| **Time beyond the day** | Each typed day stands alone; only March carries bills and loans forward. Chains over months and years don't show | Phase G (year at 10% scale, past and future snapshots) |
| **People in no dataset** | Unhoused people, incarcerated people, undocumented people, and people who avoid surveys or banks are thin or absent in the sources | I5; say so on the About page |
| **Meaning and relationships** | A record shows a job, a cost and an outcome, not friendship, faith, grief or joy | Not planned; the human-evidence quotes and field visits are the partial answer |
| **Real places** | Everything is synthetic; it suggests questions to check with real people, it doesn't answer them | The field visits (evidence report, section 5) |

## Order

1. Now: U1, and B1's About page text drafted for Jason to edit.
2. With the triple bottom line planning (4c): U2, U3 and U4, since both share the people ledger and the lens links.
3. Next simulator phase: U5 to U7.

Model / effort / fan-out for this plan: Opus 5.5, Claude app; no subagents.
