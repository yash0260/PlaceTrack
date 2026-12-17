# PlaceTrack — RICE Prioritization & MoSCoW MVP Cut

## Scoring Formula & Scales
$$\text{RICE Score} = \frac{\text{Reach} \times \text{Impact} \times \text{Confidence}}{\text{Effort}}$$

- **Reach**: Estimated active students impacted per quarter (out of 5,000 Q1 target MAU).
- **Impact**: `3` = Massive, `2` = High, `1` = Medium, `0.5` = Low, `0.25` = Minimal.
- **Confidence**: `1.0` (100% validated), `0.8` (80% high), `0.5` (50% hypothesis).
- **Effort**: Engineering + design person-weeks.

## RICE Prioritization Matrix (16 Features)

| Rank | Feature | Reach | Impact | Confidence | Effort (wks) | RICE Score | MoSCoW | Release |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **1** | **Quick Add JD Parser (2-click URL/Text)** | 4,800 | 3.0 | 0.9 | 2.0 | **6,480** | **Must** | MVP |
| **2** | **Auto-Reminders (+7d / +2d / -3d deadlines)** | 4,500 | 3.0 | 0.9 | 2.0 | **6,075** | **Must** | MVP |
| **3** | **Dashboard "Today" 3-Action Queue** | 4,600 | 2.5 | 0.9 | 2.0 | **5,175** | **Must** | MVP |
| **4** | **AI Match Ring + 3 Reasons + 3 Bullet Rewrites** | 4,400 | 3.0 | 0.85 | 2.5 | **4,488** | **Must** | MVP |
| **5** | **Kanban + Table Tracker with Bulk Actions** | 4,900 | 2.5 | 0.95 | 3.0 | **3,879** | **Must** | MVP |
| **6** | **3-Step Activation Onboarding + Checklist** | 5,000 | 2.0 | 0.85 | 2.5 | **3,400** | **Must** | MVP |
| **7** | **Gap-Driven Interview Prep (10Q + Checklist)** | 3,800 | 2.5 | 0.8 | 2.5 | **3,040** | **Should** | MVP |
| **8** | **Pipeline Analytics + Plain-English Insights** | 3,500 | 2.0 | 0.85 | 2.5 | **2,380** | **Should** | MVP |
| **9** | **Weekly Digest Email Summary** | 3,900 | 1.5 | 0.8 | 2.0 | **2,340** | **Should** | MVP (Preview) / V1 |
| **10** | **CSV Export & Multi-Resume Version Tagging** | 3,000 | 1.5 | 0.9 | 2.0 | **2,025** | **Must** | MVP |
| **11** | **Chrome Clipper Extension (LinkedIn/Superset)** | 4,200 | 2.5 | 0.7 | 4.5 | **1,633** | **Should** | V1 |
| **12** | **Gmail Status Auto-Sync (OA / Rejection parser)** | 4,000 | 3.0 | 0.6 | 6.0 | **1,200** | **Could** | V1 |
| **13** | **Alumni Referral Finder & Outreach Templates** | 2,800 | 2.0 | 0.7 | 3.5 | **1,120** | **Could** | V1 |
| **14** | **Offer Comparison & Compensation Calculator** | 1,600 | 2.0 | 0.8 | 2.5 | **1,024** | **Could** | V2 |
| **15** | **Peer Mock Interview Matching** | 2,200 | 2.0 | 0.5 | 5.0 | **440** | **Won't (yet)** | V2 |
| **16** | **Campus TPO Admin Portal (B2B)** | 900 | 3.0 | 0.6 | 8.0 | **203** | **Won't (yet)** | V2 |

## MoSCoW MVP Cut Summary
- **Must Have (Shipped in MVP)**: Quick Add JD Parser, Auto-Reminders, Today 3-Action Queue, AI Match Ring + Bullet Rewrites, Kanban/Table Tracker, 3-Step Onboarding, Resume Versioning + CSV Export.
- **Should Have (Shipped in MVP / Polished for V1)**: Gap-Driven Interview Prep, Pipeline Analytics with Insights, Weekly Digest Preview, Chrome Clipper (V1).
- **Could Have (V1/V2)**: Gmail Auto-Sync, Referral Templates, Offer Comparator.
- **Won't Have in MVP**: Peer Mock Marketplace, TPO B2B Portal (deferred until student retention > 40% at W4).
