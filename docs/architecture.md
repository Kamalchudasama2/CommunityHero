# Community Hero — System Architecture & Design Spec (Phase 1)

**Community Hero** is an AI-powered hyperlocal problem solver designed to empower citizens, community moderators, field working crews, and city managers to identify, verify, track, and remediate structural and municipal maintenance issues within 100 meters.

---

## 1. High-Level Operations Blueprint

```
                      +-------------------+
                      |   CITIZEN MOBILE  | (Voice, GPS & Multi-modal uploads)
                      +---------+---------+
                                |
                                v
                      +---------+---------+
                      |   HOST ENDPOINT   | (FastAPI / Express Aggregator)
                      +----+---------+----+
                           |         |
         +-----------------+         +-----------------+
         |                                             |
         v                                             v
+--------+--------+                           +--------+--------+
|   AI PARSING    | (YOLOv8 + Gemini 3.5)     | DUPLICATE CORE  | (Cosine & Haversine)
+--------+--------+                           +--------+--------+
         |                                             |
         +-----------------+         +-----------------+
                           |         |
                           v         v
                     +----+---------+----+
                     |   ROUTING ENGINE  | (Dynamic Department-Worker Senders)
                     +---------+---------+
                               |
                               v
                     +---------+---------+
                     | AUTHORITIES CORP  | (Analytics Heatmaps, SLA Warnings)
                     +-------------------+
```

---

## 2. Dynamic Duplicate Estimation Formula

To prevent double-reporting of the exact same broken streetlights or burst pipes, the platform implements a weighted similarity score:

$$S_{Total} = w_{img} \cdot S_{Image} + w_{gps} \cdot S_{GPS} + w_{time} \cdot S_{Time}$$

Where:
* $S_{Image}$ represents the cosine similarity of the neural image embeddings (YOLOv8 or ResNet-50 feature vector outputs).
* $S_{GPS}$ is calculated using the Haversine formula mapping the spherical surface distance between latitude/longitude points:
  $$d_{\text{Haversine}} = 2R \arcsin\left(\sqrt{\sin^2\left(\frac{\Delta\phi}{2}\right) + \cos(\phi_1)\cos(\phi_2)\sin^2\left(\frac{\Delta\lambda}{2}\right)}\right)$$
  The distance score drops exponentially as the report distance increases past 100m.
* $S_{Time}$ represents the elapsed time decay, preventing older resolved issues from cannibalizing new reports.

If $S_{Total} \ge 0.82$, the incoming submission is flagged as a duplicate, and the resident is automatically prompted to upvote the existing alert rather than create split tickets.

---

## 3. Real-Time Routing Engine Logic

Subway corridors, street lighting grids, and sewage blockages are instantly parsed via standard NLP and visual descriptors. Work orders are mapped dynamically to the respective agency:

| Issue Category | Target Public Department | Standard SLA Response Target |
| :--- | :--- | :--- |
| **Pothole** | Roads Department | 24 Hours |
| **Garbage** | Municipal & Sanitation Corporation | 48 Hours |
| **Water Leakage** | Utility & Water Department | 12 Hours |
| **Broken Streetlight** | Electricity Department | 8 Hours |
| **Drainage Blockage** | Utility & Water Department | 12 Hours |
| **Public Damage** | Municipal & Sanitation Corporation | 48 Hours |

---

## 4. Gamified Reward Structure

* **The Reporter**: Citizens who file unique, confirmed reports are awarded 50 Karma points. If the resolution is verified, they earn another 100 points!
* **The Verifier**: Members of the "Verification Squad" who review local issues and prevent spam receive 20 points per vote.
* **Badges system**:
  * *First Rep*: Issued on initial contribution.
  * *Pothole Patrol*: 5 successful road defect filings.
  * *Verification Squad*: Participating in 10 validated votes.
  * *Community Hero*: Earned when a user crosses 400 total Karma points.
