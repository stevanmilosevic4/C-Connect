# C>Connect — Business & Product Notes

> **Living document.** Stevan's business-side thinking for C>Connect, segmented by topic so
> it's easy to search and skip what isn't relevant. Claude maintains it and **appends new
> notes here** as they come up. This is product/business intent — not the code.
>
> Tags: **[Decided]** settled · **[Idea]** proposed, not final · **[Open]** needs a decision ·
> _In app_ / _Partly in app_ / _Not yet_ = where the current demo stands.
>
> _Last updated: 2026-12-11._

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
- **[Open]** Define the **points value for every activity** (see §3, §12).
- _Partly in app_: tiers (Catalyst → Builder → Constructor) and € rewards exist; a real **points** system does not yet.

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
- **[Decided]** Reward **types**: (a) **cash** per activity (e.g. a school visit = €50), (b) **merch**, (c) **Amazon gift cards** (selective), (d) **high-value perks** (housing, tuition — see §11).
- **[Decided — anti-fraud]** **Amazon gift cards NOT for adding school lists.** If adding a list pays cash/gift cards, people submit **fake lists** to farm rewards. Lists/leads must be **verified** before any monetary reward; adding a list earns **points only**, pending approval.
- **[Decided]** If a student **enrolls later from a lead** a person gave us: we **can't pay cash**, but we **can give something** (non-cash reward — points, merch, perk).
- **[Open]** Set the point values + which reward type each activity pays (draft in §4 / §12).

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

> **[Open] Draft points proposal** (starting point, numbers to confirm): profile 10 · add verified school 15 · verified lead 10 (+bonus on enrol) · completed visit 100 (+€) · fair 150 (+€) · day-in-life video 75 (+€25) · reel 40 · photo set 20 · alumni interview 75 (+€25) · refer→enrol 500 (+€200) · influencer post 100–500 by reach. **Not final.**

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

<a id="10-integrations"></a>
## 10. Integrations
- **[Decided]** **Salesforce** — schools/CRM; read schools into the app, (likely) push leads/visits back. _Not yet._
- **[Decided]** **SharePoint** — marketing content store + review. _Not yet._
- **[Decided]** **Email** — visit emails **send from the student's own address** (needs a mail integration / OAuth per student, or send-as). _Not yet._
- _Today the demo is backed by Supabase (uploads/approvals slice) + mock data; the above are the production integrations._

<a id="11-rewards"></a>
## 11. Rewards catalog & non-profit constraints
- **[Decided]** Cash per activity; **merch** tiers; **Amazon gift cards** (selective); **high-value perks**.
- **[Idea] High-value perks for first-years who reach a level:**
  - **Guaranteed campus housing for Year 2 & Year 3.**
  - Potentially **~7% off tuition** (scholarship).
- **[Open]** **Non-profit status** limits some cash/discount mechanics — **legal/finance review needed** before promising housing/tuition/cash perks.
- **[Open]** Define the **contents** of the tier merch (currently labels only): "Welcome pack" (Catalyst), "Named, branded hoodie" (Builder), "Premium ambassador kit + reference letter" (Constructor).

<a id="12-open"></a>
## 12. Open questions / decisions needed
- [ ] **Point values** for every activity → build the full table (draft in §4).
- [ ] Which activities pay **cash vs gift card vs points-only vs perk**.
- [ ] **Anti-fraud**: how leads/lists get **verified** before any monetary reward.
- [ ] **Non-profit / legal** limits on cash, gift cards, tuition discount, housing guarantee.
- [ ] **Merch contents** per tier.
- [ ] **Salesforce / SharePoint / email-provider** specifics (which orgs, auth, send-as).
- [ ] Move the app from a **tier-by-counts** model to a **points** model.
