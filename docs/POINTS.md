# C>Connect — Points System

> The full points economy: values, verification, levels, rewards, roles and fraud rules.
> **Source of truth in code:** [`src/points.js`](../src/points.js). Change numbers there; this doc explains them.
> _Built 2026-12-11 · v2 same day (Stevan): visit = fair, Builder 2,000 / Constructor 5,000, no caps, students & alumni only._

---

## 1. Principles
- **One currency: points.** Every approved activity earns points.
- **No cash. Ever.** Non-profit status. Points have no cash value and can't be exchanged for money.
- **Points buy** gift cards, merch, experiences and level perks.
- **No caps.** Ambassadors can do as many activities as they like — but **nothing pays until it's verified**.
- **Students and alumni only.** Parents are not in the points system.
- **Regional Managers do almost nothing.** Most items verify themselves. People only see what the system can't confirm.
- **Reward outcomes, not volume.** Lists and leads pay properly only when something real happens.
- **Budget anchor (internal only):** 10 points ≈ €1 of reward cost.

## 2. Four numbers per ambassador
| Number | Meaning |
|---|---|
| **Lifetime** | All approved points. Drives the level. Never goes down (except fraud clawback). |
| **Balance** | Spendable in the Rewards store. |
| **Pending** | Submitted, being verified. |
| **Locked** | School & lead points. Count toward the level now; become spendable after an outcome. |

## 3. Points table
**A school visit and a fair are worth the same** (500 ≈ €50 of rewards). **A fair of 5h+ earns double** (1,000 ≈ €100). **Alumni earn double** on visits, fairs and the long-fair bonus.

| Activity | Points | Verified by | Cap |
|---|---|---|---|
| **Get started** | | | |
| Complete profile | 20 | Auto | Once |
| Finish ambassador training (module + quiz) | 50 | Auto | Once |
| **Visits & events** | | | |
| Complete a school visit | 500 (alumni 1,000) | School (1-click email) | Per visit |
| Staff a fair or expo | 500 (alumni 1,000) | Auto (stand code) | Per fair |
| Long fair bonus (5h+) | +500 (alumni +1,000) | Supervisor | Per fair |
| Host an info session / webinar (5+ registered) | 300 | Auto (registration link) | Per session |
| Bring a prospective student to campus (open day or tour) | 500 | Auto (event check-in) | Per prospect |
| Your campus guest applies | +500 | Auto (Salesforce) | Per prospect |
| Join an RM on a recruitment trip | 300 | RM (1 tap) | Per day |
| **Schools & leads** — _locked until outcome_ | | | |
| Add a new school + contact emails | 20 🔒 | Auto (Salesforce dedupe, domain, bounce) | Per school |
| Add a counselor / principal contact | 10 🔒 | Auto (bounce check) | Per contact |
| Refer a prospective student | 10 🔒 | Auto (double opt-in) | Per student |
| Your referral applies | 100 | Auto (Salesforce) | Per student |
| Your referral enrols | 2,000 | Auto (Salesforce) | Per student |
| Sign-up sheet lead (confirmed) | 5 | Auto (opt-in link) | Per lead |
| **Help prospective students** — _goes to the Regional Manager_ | | | |
| Talk to a prospective or admitted student | 50 | RM | Per conversation |
| Give a campus tour (students) | 150 | Supervisor | Per tour |
| Share insight about your country | 50 | RM | Per report |
| **Content** — _marketing reviews it anyway_ | | | |
| Day-in-the-life video (students) | 250 | Marketing | 1 / year |
| Alumni interview | 250 | Marketing | Once |
| Short reel / TikTok | 100 | Marketing | Per reel |
| Photos for social media (5+) | 50 | Marketing | Per set |
| Public post tagging Constructor | 30 | Supervisor | Per post |
| Translate a page or brochure | 100 | Marketing | Per piece |
| Connect us with a creator who posts | 200–1,000 by reach | Marketing | When they post |
| **Train & mentor** | | | |
| Run a training for new ambassadors (3+ check in) | 150 | Auto (session code) | Per session — Constructor |
| Trainee completes a first activity within 30 days | 100 | Auto | Per trainee — Constructor |
| Review a peer submission | 5 | Auto | Per review — Builder+ |
| **Bonuses** | | | |
| 3-month streak (1+ approved activity each month) | 100 | Auto | Every 3 months |
| Top 3 in region this season | 300 + prize | Auto | Per season |

**Lock → unlock:** school points unlock when the school replies or a visit happens. Lead points unlock when the student confirms interest.

## 3b. Amazon vouchers — on top of points
Some activities also earn an **Amazon voucher**. It is released when the activity is approved and goes out in the **monthly batch**, with the store rewards.

| Activity | Voucher |
|---|---|
| Complete a school visit | €50 |
| Staff a fair or expo | €50 |
| Long fair bonus (5h+) | +€50 → **€100 per long fair** |
| Host an info session / webinar | €20 |
| Bring a prospective student to campus | €20 |
| Day-in-the-life video | €25 |
| Alumni interview | €25 |
| Short reel / TikTok | €10 |
| Photos for social media (5+) | €10 |
| Public post tagging Constructor | €5 |
| Connect us with a creator | Possible — decided case by case |
| Translate a page or brochure | **None** — points only |

_Set by Stevan (2026-12-17): visit €50, info session €20, campus guest 500–1,000 pts + €20, translation no voucher. Reel €10, photos €10, post €5, video/interview €25 are proposed defaults — to confirm._

## 4. Levels
| Level | Needs | Unlocks |
|---|---|---|
| **Catalyst** | From the first point | Merch store · welcome pack + digital badge |
| **Builder** | 2,000 lifetime | Gift cards · free named hoodie · peer reviewer (+5 per review) |
| **Constructor** | 5,000 lifetime **and** an outcome: 1 enrolment traced to you, or 3 trainees activated | **Train new ambassadors and earn** · premium kit + reference letter · priority for RM trips · level perks |

Constructor needs points _and_ a proven outcome — Constructor Theory: cause a change, then do it again, reliably.

## 5. Rewards store
| Group | Item | Points |
|---|---|---|
| Merch | Sticker & pin pack | 50 |
| | Tote bag | 120 |
| | Water bottle | 150 |
| | T-shirt | 200 |
| | Named hoodie (free at Builder) | 400 |
| | Premium backpack | 600 |
| Gift cards (Builder+) | €10 / €25 / €50 Amazon | 100 / 250 / 500 |
| Experiences | Lunch with the recruitment team | 300 |
| | LinkedIn recommendation from RM (Builder+) | 400 |
| | VIP seat at a university event | 500 |
| | Reference letter (Constructor) | Free |
| Level perks (Constructor, current students) | Campus housing priority Y2 & Y3 · scholarship consideration | Subject to university approval |

- Gift cards: **no monthly limit**.
- Points are **reserved** on request; the ambassador can cancel until the batch ships.
- **Fulfilment: one batch on the 1st of each month** by the admin. Export → bulk-order cards → ship merch → tap "sent".

## 6. Who verifies what (minimum supervisor work)
| Layer | Who | Handles | Effort |
|---|---|---|---|
| 0 · Auto | System | Check-in codes, school 1-click confirmation, lead double opt-in, Salesforce match, quiz, caps, dedupe | None |
| 1 · Supervisor | **Student assistants** + Builder+ **peer reviewers** | Visits the school didn't confirm in 7 days, social posts, long-event bonus | ~5 min/day, 2 taps per item |
| 2 · Marketing | Marketing team | Videos, reels, photos, interviews, translations, creators | Already reviewing for use |
| 3 · RM | Regional Manager | RM-trip joins + escalations only (>500 pts not auto-verified, doubts) | A few taps a week |
| Admin | Recruitment | Monthly rewards batch, 5% random audits, level perks | ~1 hour a month |

**Trusted fast-track (off by default):** 5+ approved and 0 declined → items ≤ 100 points auto-approve, 10% random audit. Off = a person approves everything that isn't verified by a code, the school or Salesforce.

**Visit confirmation flow:** ambassador submits photos + report → school contact gets "Did [name] visit on [date]? Yes / No" → Yes = approved. No reply in 7 days → supervisor queue.

**Fair check-in:** RM (or any staff) shows the stand code → ambassadors enter it → credited instantly.

## 7. Anti-fraud rules
- School and lead points stay **locked** until a real outcome.
- Salesforce **dedupe**: only the first person to add a school earns.
- Emails must match the school's domain and not bounce. No personal addresses.
- **No caps, but approval gates:** nothing pays until verified, so volume can't be farmed.
- Reviewers never check their own, their trainees' or the same school's work.
- Gift cards only from Builder — new accounts can't farm cards.
- Fake submission → all pending voided, points clawed back, access removed.

## 7b. Marketing guidelines (draft)
Shown on every video and photo submission, marked _"Draft — marketing team to finalise"_. Content that doesn't follow them is declined (no points).
- **Video:** real and natural · say "Constructor University Bremen", never "CU" · best quality, good light and sound · only licensed music · everyone filmed agreed · reels 9:16, 15–45 s; day in the life 60–90 s.
- **Photo:** 5+ sharp, well-lit photos · real moments, people · no heavy filters · consent from anyone recognisable · original files, not WhatsApp-compressed.

## 8. Student ambassadors who train others
- Unlocks at **Constructor**.
- Run a 30-minute training with the official slides. Attendees check in with the session code → **+150**.
- Each trainee who completes a first approved activity within 30 days → **+100**. Pays for real activation, not attendance.
- 3 activated trainees also counts as the Constructor "outcome" — so great trainers can reach the top level.

## 9. What's in the app now
- **Activities tab (students & alumni):** every activity in one place, grouped — Visits & fairs · Students & leads · Photos & videos · On campus · Train & mentor. Each shows its points and **where it goes** (School, Automatic, Regional Manager, Marketing, Recruitment team). Fairs moved here from the tab bar.
- **Refer a student with feedback:** interest level, level of study, area of interest, start date, the ambassador's notes and contact consent. Goes straight to the Regional Manager's **Student leads** screen (email / WhatsApp / mark contacted).
- **Ambassador (student / alumni):** Points tab (wallet, level progress, journey) · Earn catalog with verification for every activity · generic Submit form · Rewards store with redeem/cancel · Points history · Season leaderboard · Fair check-in · Train & mentor (Constructor) · Review peers (Builder+).
- **Regional Manager:** Points banner in Inbox · Points & rewards admin (Needs you · Rewards batch · Points table · Automation switches + fair codes) · People ranked by points and level.
- **Vouchers:** shown on Activities, Earn, Submit, visit/fair/video screens. Points tab has an **Amazon vouchers** row (earned · in this month's batch · pending). History shows each voucher (on approval → in monthly batch → sent). RM **Rewards batch** lists vouchers due with a € total; **Mark batch as sent** covers store rewards and vouchers. Reviewers see the voucher next to the points.
- **Logins:** only three — Student, Alumni, Constructor University Bremen. The admin login is shared by Regional Managers and student assistants. Marketing has no login; whoever is on duty reviews photos and videos against marketing's guidelines.
- **Admin Inbox:** Points & rewards · Submissions to review · Photos & videos · Student leads.
- **Backend:** `points_ledger`, `redemptions`, `points_balances` view in `supabase/schema.sql`; the app mirrors to them when Supabase is configured.
- Demo data is shared across roles: approve something as Constructor University Bremen and it appears in the student's wallet.

## 10. Still needed for production
- **Finance/legal check** on gift cards (tax treatment as a non-profit) and the housing/scholarship perks.
- Real **school confirmation email** + **lead opt-in link** (email service).
- **Salesforce** match for dedupe, applications and enrolments.
- **Auth + roles** (ambassador, student assistant, marketing, RM, admin) and tightened RLS policies.
- Admin **CSV export** of the monthly batch.
- **Marketing to finalise** the video and photo guidelines (draft is in the app on every content submission).
- Parents: not in the points system (decided).
