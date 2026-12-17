# C>Connect — Business & Product Notes

> **Living document.** Stevan's business-side thinking for C>Connect, segmented by topic so
> it's easy to search and skip what isn't relevant. Claude maintains it and **appends new
> notes here** as they come up. This is product/business intent — not the code.
>
> Tags: **[Decided]** settled · **[Idea]** proposed, not final · **[Open]** needs a decision ·
> _In app_ / _Partly in app_ / _Not yet_ = where the current demo stands.
>
> _Last updated: 2026-12-17 (gamification specifics + Salesforce as the single approval hub; Activities tab, referrals with feedback, Marketing review — see [POINTS.md](POINTS.md))._

---

## Contents
1. [Vision — a gamified recruitment engine](#1-vision)
2. [People & engagement model (WhatsApp, RMs, student assistants)](#2-people)
3. [Points & rewards economy](#3-economy)
4. [Earning activities — the catalog](#4-activities)
5. [School-visit email flow](#5-email)
6. [Schools data & map (Salesforce)](#6-schools)
7. [Content & marketing review (SharePoint)](#7-marketing)
8. [Regional Manager — minimal effort + travel calendar](#8-rm)
9. [Admin / recruitment controls](#9-admin)
10. [Integrations](#10-integrations)
11. [Rewards catalog & non-profit constraints](#11-rewards)
12. [Open questions / decisions needed](#12-open)

---

<a id="1-vision"></a>
## 1. Vision — a gamified recruitment engine
- **[Decided]** The app turns students, alumni and parents into recruiters, and should be **fun** — gamification is the core, not a nice-to-have.
- **[Decided]** Students log in and **earn points + money + merch + status** for recruitment activities. (Almost) every approved activity earns something.
- **[Decided]** Points value for every activity — see [POINTS.md](POINTS.md).
- _In app_: full points system — wallet, earn catalog, rewards store, history, leaderboard, supervisor queue, RM admin.
- **[Decided]** **Gamification specifics:** a **leaderboard** where ambassadors **compete**, earn **points**, climb **levels** (Catalyst → Builder → Constructor), and redeem for **branded merch (hoodies), gift cards, experiences and level perks**. _In app._
- **[Decided]** **Open to the whole university + alumni** — any current student or alumnus can join, compete and contribute.
- **[Decided]** Ambassadors also **teach / onboard new ambassadors** (student assistants train their peers), and earn for it.

<a id="2-people"></a>
## 2. People & engagement model (WhatsApp, RMs, student assistants)
- **[Decided]** A **WhatsApp group per region**.
- **[Decided]** **Regional Managers (RMs)** and their **student assistants** engage students in the group.
- **[Decided]** Recruitment **trains the student assistants**, who then recruit other students to become **ambassadors**. A student assistant can also be an ambassador.
- **[Decided]** RMs / assistants nudge via WhatsApp, e.g. _"Doing a trip home? There's an activity in the app — go earn money / get merch / become an ambassador."_
- **[Decided]** Students need **more personal, human contact** than a pure app flow. Motivators, in order of pull: **money → merch → ambassador status**.

<a id="3-economy"></a>
## 3. Points & rewards economy
- **[Decided]** Every **approved** activity = **points**. Points drive tier/level progression.
- **[Decided 2026-12-11]** **No cash** — non-profit status. Everything is **points**. Points buy (a) **gift cards** (Builder+, no monthly limit), (b) **merch**, (c) **experiences**, (d) **level perks** (housing, scholarship — university approval). Budget anchor: 10 pts ≈ €1.
- **[Decided]** Lifetime points drive the level; balance is spendable; school/lead points are **locked** until an outcome.
- **[Decided — anti-fraud]** **Amazon gift cards NOT for adding school lists.** If adding a list pays cash/gift cards, people submit **fake lists** to farm rewards. Lists/leads must be **verified** before any monetary reward; adding a list earns **points only**, pending approval.
- **[Decided]** If a student **enrolls later from a lead** a person gave us: we **can't pay cash**, but we **can give something** (non-cash reward — points, merch, perk).
- **[Decided]** Point values + verification per activity → [POINTS.md §3](POINTS.md#3-points-table).

<a id="4-activities"></a>
## 4. Earning activities — the catalog
Everything that is **useful to marketing/recruitment** should be able to earn. For each: reward type + **approval gate**.

**Visits & schools**
- **School visit** (present at a school, upload photos + short report) — _cash + points_, marketing/RM approval. _In app._
- **Add a school + contact emails** — _points only, approval required, NO gift card_ (fake-list risk). _Partly in app (RM add-school)._
- **Give a lead / prospective-student contact** — _points_; if that lead **enrolls**, a **non-cash** reward. _Not yet._
- **Connect us with a school contact / counselor** — _points_. _Not yet._

**Content (all → marketing approval, see §7)**
- **Day-in-the-life video** (and other video types) — _points + cash_. _In app (students)._
- **Reels / short social videos** — _points_. _Not yet (as distinct type)._
- **Photos from a visit / campus** — _points_. _Partly (visit photos)._
- **Alumni written/filmed interview** — _points + cash_. _In app (alumni)._
- **Social posts tagging/mentioning Constructor** (verified reach) — _points_. _Idea._

**Referrals & reach**
- **Refer a student who enrols** — €200 Amazon gift card. _In app._
- **Connect an influencer** who then posts for us → reward the **connector** (and possibly the influencer), scaled by reach. _Idea / Not yet._
- **Attend a fair** — _cash + points_. _In app._

**[Idea] More marketing-useful earners to consider**
- Collect **sign-up-sheet leads** at a visit (points per verified lead).
- **Host an info session / webinar** at their old school.
- **Local-language** translation / content.
- Bring a **prospective student** to a Constructor event.

> **[Decided] Points (v2):** profile 20 · training 50 · **visit 500 = fair 500** (≈ €50) · **fair 5h+ = 1,000** (≈ €100) · **alumni double** on visits & fairs · info session 300 · add school 20🔒 · lead 10🔒 → applies +100 → enrols +2,000 · day-in-life 250 · interview 250 · reel 100 · photo set 50 · social post 30 · creator 200–1,000 · train session 150 · activated trainee 100 · peer review 5. Full table: [POINTS.md](POINTS.md).
- **[Decided]** **Levels:** Builder **2,000**, Constructor **5,000** + an outcome.
- **[Decided]** **No caps** on activities or gift cards — unlimited, but **everything is verified before it pays**.
- **[Decided]** **Marketing writes guidelines for videos and photos** (draft in app, marketing to finalise).
- **[Decided]** Points are for **students and alumni only** — not parents.
- **[Decided]** **Constructor-level ambassadors train new ambassadors** and earn (+150 per session, +100 per trainee who completes a first activity).

**[Decided 2026-12-17] Activities tab** — one tab listing everything students and alumni can do, each showing its points and who receives it:
- Photos for social media, videos, reels → **Marketing** reviews them in-app.
- Refer a student **with feedback** (interest, programme area, start date, notes, consent) → straight to the **Regional Manager**'s Student leads.
- New: talk to a prospective/admitted student · give a campus tour · share insight about your country.
- Fairs moved inside Activities (tab bar stays at 5).

<a id="5-email"></a>
## 5. School-visit email flow
- **[Decided]** A **pre-made template**. Each high school usually has **several contact emails → all go to BCC**; the RM is in **CC**.
- **[Decided]** **Dates:** student picks dates in the app → **auto-inserted** into the email. Formatting rule:
  - **> 4 consecutive days → a range** ("from 16 to 22 January").
  - Otherwise, list specific days, combining runs into ranges, e.g. _"12–16 January, also 17, 19, and 23–28 January."_
- **[Decided]** **Flow:** student submits request → **RM reviews** (sees the BCC recipient list, can **delete any recipient**), then **approves** → the email **sends from the student's own email address** directly to the school (RM in CC).
- _Partly in app:_ date picking, email preview, RM approval exist. _New:_ BCC of multiple school emails, send-from-student's-own-address, RM deleting recipients, the exact template.

**[Decided] Template skeleton** (placeholders in brackets; dates auto-filled):
> **Subject:** A visit from Constructor University Bremen
> **Cc:** [Regional Manager, e.g. Stefan — Africa]  · **Bcc:** [all of the school's contact emails]
>
> Dear **[High School Name]**,
>
> My name is **[Student Name]**, a student at **Constructor University Bremen** — the best-ranked private university in Germany. In copy is **[RM Name]**, our Regional Manager for **[Region]**.
>
> I'm originally from **[Country]** and will be home over the holidays. I'd love to visit **[High School Name]** to speak with your students about studying in Germany and life as an international student, and about the strong **scholarships Constructor offers [Country] students this year** — and to help them apply.
>
> I'm available **[auto-filled dates]**. Please let me know a time that works.
>
> Warm regards,
> **[Student Name]** · Constructor University Bremen

<a id="6-schools"></a>
## 6. Schools data & map (Salesforce)
- **[Decided]** **Salesforce is the source of truth** for schools (names, addresses, contacts). These are shown **directly in the app**.
- **[Decided]** Student picks a **country** (e.g. Kenya) → sees **all its schools** on the map + list. _Map built on mock data; Salesforce integration is new._
- **[Decided]** Students can **add schools + emails** for **points** (approval required; no gift card — §3).

<a id="7-marketing"></a>
## 7. Content & marketing review (SharePoint)
- **[Decided]** All content uploads (photos, reels, videos, day-in-the-life) go to **marketing approval**.
- **[Decided]** Store / connect uploads to **SharePoint**; marketing reviews there.
- **[Decided]** Approval **gates the reward** (points/cash released on approval).

<a id="8-rm"></a>
## 8. Regional Manager — minimal effort + travel calendar
- **[Decided]** RMs should do **almost nothing**: **approve** requests and **suggest activities**. That's it.
- **[Decided]** **Travel calendar / "current recruitment travel plan":** RMs post **where they'll be and when**. Students see it and can say _"I'm there at that time — I'll come and join."_
- **[Decided]** **Join requests always route through admin ("us")** — we may decline (school already visited, not wanted right now, etc.). _Not yet in app._

<a id="9-admin"></a>
## 9. Admin / recruitment controls
- **[Decided]** Admin **assigns who the RMs are** in the system.
- **[Decided]** Recruiters (admin) can **turn off / disable a school** for a period.
- **[Decided]** Admin approves / overrides join requests and activities.
- **[Decided]** **Verification layers** to keep RM work near zero: Auto (codes, school 1-click confirmation, lead opt-in, Salesforce) → **Student assistants / Builder+ peer reviewers** → Marketing (content) → RM only for escalations & RM trips. Admin fulfils rewards in **one monthly batch**. _In app: Student Assistant role + RM Points & rewards screen._

<a id="10-integrations"></a>
## 10. Integrations
- **[Decided]** **Salesforce** — schools/CRM; read schools into the app, (likely) push leads/visits back. _Not yet._
- **[Decided]** **Salesforce is the single approval hub.** Every request (school visit, event, join-a-trip, lead, add-school) **routes directly into Salesforce**; recruitment, marketing and communications **approve or decline right there — no second platform to learn**. One system = less overhead and easier work for the whole team (marketing, communications, recruitment).
- **[Decided]** **SharePoint** — marketing content store + review. _Not yet._
- **[Decided]** **Email** — visit emails **send from the student's own address** (needs a mail integration / OAuth per student, or send-as). _Not yet._
- _Today the demo is backed by Supabase (uploads/approvals slice) + mock data; the above are the production integrations._

<a id="11-rewards"></a>
## 11. Rewards catalog & non-profit constraints
- **[Decided 2026-12-17]** **Amazon vouchers on top of points** for key activities: school visit €50, fair €50 (5h+ fair €100), info session €20, bringing a prospective student to campus €20 (+500 pts on check-in, +500 if they apply). Content earns smaller vouchers. **Translation: points only.** Creator intros: possible voucher. Sent in the monthly batch. See [POINTS.md §3b](POINTS.md#3b-amazon-vouchers--on-top-of-points).
- **[Decided]** ~~Cash per activity~~ → **no cash** (non-profit). Rewards store: merch, gift cards, experiences, level perks — see [POINTS.md §5](POINTS.md#5-rewards-store).
- **[Idea] High-value perks for first-years who reach a level:**
  - **Guaranteed campus housing for Year 2 & Year 3.**
  - Potentially **~7% off tuition** (scholarship).
- **[Open]** **Non-profit status** limits some cash/discount mechanics — **legal/finance review needed** before promising housing/tuition/cash perks.
- **[Open]** Define the **contents** of the tier merch (currently labels only): "Welcome pack" (Catalyst), "Named, branded hoodie" (Builder), "Premium ambassador kit + reference letter" (Constructor).

<a id="12-open"></a>
## 12. Open questions / decisions needed
- [x] **Point values** for every activity → [POINTS.md](POINTS.md).
- [x] Cash vs gift card vs points → **all points, no cash**; points redeem in the store.
- [x] **Anti-fraud**: locked points until outcome, Salesforce dedupe, caps, double opt-in, trusted fast-track + audits.
- [ ] **Finance check** on gift-card tax treatment for a non-profit.
- [ ] **Non-profit / legal** limits on cash, gift cards, tuition discount, housing guarantee.
- [ ] **Merch contents** per tier.
- [ ] **Salesforce / SharePoint / email-provider** specifics (which orgs, auth, send-as).
- [x] Move the app from a **tier-by-counts** model to a **points** model.
- [ ] Tune point values after the first season (Winter 2026/27).
- [ ] **Marketing** to finalise video & photo guidelines.
- [ ] Confirm proposed voucher amounts: reel €10, photos €10, post €5, video/interview €25; creator vouchers case by case.
- [ ] **Finance check** on Amazon vouchers for a non-profit (same as gift cards).
