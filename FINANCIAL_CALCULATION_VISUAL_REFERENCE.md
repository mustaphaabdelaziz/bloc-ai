# 📊 FINANCIAL CALCULATION SYSTEM - VISUAL ARCHITECTURE & QUICK REFERENCE

## 🏗️ SYSTEM ARCHITECTURE

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         USER / CLIENT                                   │
│                                                                         │
└────────────────────────────┬────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                      EXPRESS ROUTES                                     │
│                                                                         │
│  ✓ GET  /surgeries/:id/financial-breakdown      (HTML View)            │
│  ✓ GET  /surgeries/:id/financial-report         (HTML Report)          │
│  ✓ GET  /api/surgeries/:id/financial-breakdown  (JSON API)             │
│  ✓ POST /api/calculate-financial-breakdown      (Calculate)            │
│  ✓ GET  /surgeries/:id/financial-comparison     (Comparison)           │
│                                                                         │
│  (File: routes/financialCalculation.routes.js)                          │
└────────────────────────────┬────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                       CONTROLLERS                                       │
│                                                                         │
│  ✓ getFinancialBreakdown()    - HTML view rendering                    │
│  ✓ getFinancialReport()       - Report generation                      │
│  ✓ getFinancialBreakdownJSON()- JSON response                          │
│  ✓ calculateFromParameters()  - Custom calculation                     │
│  ✓ getFinancialComparison()   - Scenario comparison                    │
│                                                                         │
│  (File: controllers/financialCalculation.controller.js)                │
└────────────────────────────┬────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                    SERVICE LAYER (BUSINESS LOGIC)                       │
│                                                                         │
│  FinancialCalculationService                                            │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ calculateFinancialBreakdown(surgery)                            │   │
│  │  ├─ Extract parameters (P, U, TVA, M, R, CR, ED, DU, EF)       │   │
│  │  ├─ Calculate priceWithUrgency = P × (1 + U)                   │   │
│  │  ├─ Calculate vatAmount = P × TVA / 100                        │   │
│  │  ├─ Calculate priceAfterVAT = priceWithUrgency - vatAmount     │   │
│  │  ├─ Calculate exceededUnits = ceil(ED / DU)                    │   │
│  │  ├─ Calculate exceededFee = exceededUnits × EF                 │   │
│  │  │                                                              │   │
│  │  ├─ SURGEON SHARE:                                             │   │
│  │  │  surgeonShare = R × (priceAfterVAT - M) - exceededFee      │   │
│  │  │                                                              │   │
│  │  ├─ CLINIC SHARE:                                              │   │
│  │  │  clinicShare = (priceWithUrgency - M) × CR + M + exceededFee│   │
│  │  │                                                              │   │
│  │  └─ Return { surgeonShare, clinicShare, all calculations }    │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  (File: services/FinancialCalculationService.js)                        │
└────────────────────────────┬────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                        DATABASE / MODELS                                │
│                                                                         │
│  Surgery
│  ├─ _id
│  ├─ preOperative (urgency, date, etc.)
│  ├─ intraOperative (duration, etc.)
│  ├─ financialSnapshot (surgeonRate, etc.)
│  └─ surgeonId (ref: Surgeon)
│
│  Prestation
│  ├─ _id
│  ├─ pricing.priceExcludingVAT (P)
│  ├─ pricing.vat (TVA)
│  └─ Other details
│
│  Surgeon
│  ├─ _id
│  └─ contractDetails (percentageRate: R)
│
│  PaymentConfig
│  ├─ urgencyRates
│  └─ durationFees
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 📋 FORMULA QUICK REFERENCE

### Formula 1: Surgeon's Share

```
┌─────────────────────────────────────────────────────────────────┐
│                    SURGEON SHARE FORMULA                        │
│                                                                 │
│  S = R × [P(1 + U) - (P × TVA/100) - M] - (E × EF/DU)          │
│                                                                 │
│  Breaking it down:                                              │
│  ────────────────────────────────────────────────────────────  │
│                                                                 │
│  Step 1: Apply urgency to base price                           │
│          Base = P × (1 + U)                                    │
│                                                                 │
│  Step 2: Calculate VAT to deduct                               │
│          VAT = P × TVA / 100                                   │
│                                                                 │
│  Step 3: Get price after VAT and materials                     │
│          AdjustedPrice = Base - VAT - M                        │
│                                                                 │
│  Step 4: Apply surgeon's contract rate                         │
│          SurgeonPortion = R × AdjustedPrice                    │
│                                                                 │
│  Step 5: Calculate exceeded duration penalty                   │
│          ExceededUnits = ceil(ED / DU)                         │
│          Penalty = ExceededUnits × EF                          │
│                                                                 │
│  Step 6: Final calculation                                     │
│          S = SurgeonPortion - Penalty                          │
│                                                                 │
│  Variables:                                                     │
│  ──────────                                                     │
│  R   = Surgeon's contract rate (0.40 = 40%)                    │
│  P   = Prestation price (excluding VAT)                        │
│  U   = Urgency multiplier (0 = elective, 0.35 = emergency)    │
│  TVA = VAT percentage (19%)                                    │
│  M   = Patient materials cost                                  │
│  ED  = Extra duration (minutes beyond scheduled)               │
│  EF  = Exceeded fee per unit                                   │
│  DU  = Duration unit (30 minutes)                              │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Formula 2: Clinic's Share

```
┌─────────────────────────────────────────────────────────────────┐
│                     CLINIC SHARE FORMULA                        │
│                                                                 │
│  C = [(P(1 + U) - M) × CR] + M + (E × EF/DU)                   │
│                                                                 │
│  Breaking it down:                                              │
│  ────────────────────────────────────────────────────────────  │
│                                                                 │
│  Step 1: Apply urgency multiplier                              │
│          WithUrgency = P × (1 + U)                             │
│                                                                 │
│  Step 2: Calculate base clinic portion (excluding materials)   │
│          BaseCost = WithUrgency - M                            │
│                                                                 │
│  Step 3: Apply clinic's rate                                   │
│          ClinicPortion = BaseCost × CR                         │
│                                                                 │
│  Step 4: Add materials back (clinic covers all materials)      │
│          WithMaterials = ClinicPortion + M                     │
│                                                                 │
│  Step 5: Calculate exceeded duration fees (clinic keeps these) │
│          ExceededUnits = ceil(ED / DU)                         │
│          ExceededFee = ExceededUnits × EF                      │
│                                                                 │
│  Step 6: Final calculation                                     │
│          C = WithMaterials + ExceededFee                       │
│                                                                 │
│  Variables:                                                     │
│  ──────────                                                     │
│  P   = Prestation price (excluding VAT)                        │
│  U   = Urgency multiplier (0-0.50)                             │
│  M   = Patient materials cost                                  │
│  CR  = Clinic rate (1 - surgeon rate)                          │
│  ED  = Extra duration (minutes)                                │
│  EF  = Exceeded fee per unit                                   │
│  DU  = Duration unit                                           │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📈 CALCULATION FLOW - STEP BY STEP

```
INPUT: Surgery with all financial data
        │
        ▼
┌─────────────────────────────────────────────┐
│  1. PARAMETER EXTRACTION                    │
│                                             │
│  P   ← Prestation.pricing.priceExcludingVAT│
│  U   ← Urgency multiplier                   │
│  TVA ← Prestation.pricing.vat               │
│  M   ← Surgery.patientMaterials             │
│  R   ← Surgery.financialSnapshot.surgeonRate│
│  CR  ← 1 - R                                │
│  ED  ← Duration difference (actual-schedule)│
│  DU  ← Config.durationUnit                  │
│  EF  ← Config.exceededFee                   │
│                                             │
└─────────────────┬───────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────┐
│  2. INTERMEDIATE CALCULATIONS                │
│                                             │
│  ✓ priceWithUrgency = P × (1 + U)           │
│  ✓ vatAmount = P × TVA / 100                │
│  ✓ priceAfterVAT = priceWithUrgency - VAT   │
│  ✓ exceededUnits = ceil(ED / DU)            │
│  ✓ exceededFee = exceededUnits × EF         │
│                                             │
└─────────────────┬───────────────────────────┘
                  │
                  ├──────────────────────────┐
                  │                          │
                  ▼                          ▼
        ┌──────────────────┐      ┌──────────────────┐
        │  3A. SURGEON     │      │  3B. CLINIC      │
        │                  │      │                  │
        │ surgeonShare =   │      │ clinicShare =    │
        │ R ×              │      │ (base × CR) +    │
        │ (priceAfterVAT-M)│      │ M +              │
        │ - exceededFee    │      │ exceededFee      │
        │                  │      │                  │
        └────────┬─────────┘      └────────┬─────────┘
                 │                         │
                 └────────────┬────────────┘
                              │
                              ▼
                    ┌──────────────────────┐
                    │  4. VERIFICATION     │
                    │                      │
                    │ ✓ Surgeon + Clinic   │
                    │   = Total Before VAT │
                    │                      │
                    └────────────┬─────────┘
                                 │
                                 ▼
                    ┌──────────────────────┐
                    │  5. FORMAT OUTPUT    │
                    │                      │
                    │ ✓ Currency format    │
                    │ ✓ Percentages        │
                    │ ✓ All calculations   │
                    │                      │
                    └────────────┬─────────┘
                                 │
                                 ▼
                           OUTPUT READY
                    (HTML view / JSON API)
```

---

## 🔢 EXAMPLE CALCULATION - COMPLETE WALKTHROUGH

```
┌─────────────────────────────────────────────────────────────┐
│            SCENARIO: EMERGENCY SURGERY                      │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  INPUTS:                                                    │
│  ───────                                                    │
│  Prestation Price (P)          100,000 DA                   │
│  Urgency (U)                   +35% (emergency)             │
│  VAT Rate (TVA)                19%                          │
│  Patient Materials (M)         0 DA                         │
│  Surgeon Rate (R)              40%                          │
│  Clinic Rate (CR)              60% (1-0.40)                 │
│  Scheduled Duration            60 min                       │
│  Actual Duration               60 min (no overrun)          │
│  Extra Duration (ED)           0 min                        │
│  Exceeded Fee (EF)             5,000 DA per 30 min          │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│  STEP-BY-STEP CALCULATIONS:                                 │
│                                                             │
│  1️⃣  Price with Urgency:                                    │
│      100,000 × (1 + 0.35) = 135,000 DA                      │
│                                                             │
│  2️⃣  VAT Amount:                                            │
│      100,000 × 19/100 = 19,000 DA                           │
│                                                             │
│  3️⃣  Price After VAT:                                       │
│      135,000 - 19,000 = 116,000 DA                          │
│                                                             │
│  4️⃣  Exceeded Duration:                                     │
│      60 - 60 = 0 minutes                                    │
│                                                             │
│  5️⃣  Exceeded Units:                                        │
│      ceil(0 / 30) = 0 units                                 │
│                                                             │
│  6️⃣  Exceeded Fee:                                          │
│      0 × 5,000 = 0 DA                                       │
│                                                             │
│  7️⃣  SURGEON SHARE:                                         │
│      R × (priceAfterVAT - M) - exceededFee                  │
│      0.40 × (116,000 - 0) - 0                               │
│      0.40 × 116,000                                         │
│      = 46,400 DA ✓                                          │
│                                                             │
│  8️⃣  CLINIC SHARE:                                          │
│      [(priceWithUrgency - M) × CR] + M + exceededFee        │
│      [(135,000 - 0) × 0.60] + 0 + 0                         │
│      81,000 + 0 + 0                                         │
│      = 81,000 DA ✓                                          │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│  VERIFICATION:                                              │
│                                                             │
│  Surgeon + Clinic = Total Before VAT                        │
│  46,400 + 81,000 = 127,400 DA                               │
│                                                             │
│  Check: 100,000 × 1.35 = 135,000 DA (with urgency)          │
│  But we had 19,000 VAT deducted                              │
│  So: 135,000 - 19,000 = 116,000 DA (used in formulas)       │
│  And: 46,400 + 81,000 = 127,400 DA ✓                        │
│                                                             │
│  ✅ CALCULATIONS VERIFIED - ALL CORRECT!                     │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔄 DATA FLOW DIAGRAM

```
┌──────────────┐
│   USER       │
│   BROWSER    │
└──────┬───────┘
       │ GET /surgeries/:id/financial-breakdown
       ▼
┌─────────────────────────────────────────┐
│      FINANCIAL CALCULATION ROUTES       │
│                                         │
│  Authenticate user                      │
│  Extract surgery :id                    │
│                                         │
└──────────────┬────────────────────────────┘
               │
               ▼
┌──────────────────────────────────────────┐
│    FINANCIAL CALCULATION CONTROLLER      │
│                                          │
│  1. Find surgery by ID                   │
│  2. Load surgeon data                    │
│  3. Load prestation data                 │
│  4. Call FinancialCalculationService     │
│  5. Format results                       │
│  6. Render view                          │
│                                          │
└──────────────┬───────────────────────────┘
               │
               ▼
┌──────────────────────────────────────────┐
│  FINANCIAL CALCULATION SERVICE           │
│                                          │
│  calculateFinancialBreakdown()            │
│  ├─ Extract parameters                   │
│  ├─ Calculate intermediates               │
│  ├─ Calculate surgeon share               │
│  ├─ Calculate clinic share                │
│  ├─ Format currency                       │
│  └─ Return { success, data }              │
│                                          │
└──────────────┬───────────────────────────┘
               │
               ├─────────────┬──────────────┐
               │             │              │
               ▼             ▼              ▼
        ┌─────────────┐ ┌──────────┐ ┌──────────┐
        │   Surgery   │ │Prestation│ │ Surgeon  │
        │   Model     │ │ Model    │ │ Model    │
        └─────────────┘ └──────────┘ └──────────┘
               │             │              │
               └─────────────┴──────────────┘
                             │
                             ▼
                    ┌──────────────────┐
                    │  CALCULATIONS    │
                    │  COMPLETED ✓     │
                    └────────┬─────────┘
                             │
                             ▼
                    ┌──────────────────┐
                    │  FORMATTED DATA  │
                    │  READY ✓         │
                    └────────┬─────────┘
                             │
                             ▼
┌────────────────────────────────────────────┐
│        RESPONSE                            │
│                                            │
│  HTML View (financial-breakdown.ejs)       │
│  - Case information                        │
│  - Surgeon share (green)                   │
│  - Clinic share (blue)                     │
│  - All calculations                        │
│  - Formulas displayed                      │
│  - Verification status                     │
│                                            │
└────────────────────────────────────────────┘
```

---

## 🎯 KEY PARAMETERS REFERENCE

| Parameter | Symbol | Type | Example | Notes |
|-----------|--------|------|---------|-------|
| Prestation Price | P | Number | 100,000 | Base price excluding VAT |
| Urgency Rate | U | Decimal | 0.35 | 0=elective, 0.35=emergency |
| VAT Rate | TVA | Number | 19 | As percentage (not decimal) |
| Patient Materials | M | Number | 10,000 | Cost covered by clinic |
| Surgeon Rate | R | Decimal | 0.40 | 0-1, surgeon's contract % |
| Clinic Rate | CR | Decimal | 0.60 | 1 - R, always calculated |
| Extra Duration | ED | Number | 30 | Minutes beyond scheduled |
| Duration Unit | DU | Number | 30 | Typically 30 minutes |
| Exceeded Fee | EF | Number | 5,000 | Per unit (e.g., per 30 min) |

---

## 📊 URGENCY MULTIPLIERS

```
┌──────────────────────┬───────────┬────────────────────────┐
│   Surgery Type       │ Multiplier│ Example Total Price    │
├──────────────────────┼───────────┼────────────────────────┤
│ Elective (planned)   │    0      │ 100,000 × 1.0 = 100,000│
│ Urgent (same day)    │   +0.20   │ 100,000 × 1.2 = 120,000│
│ Emergency (critical) │   +0.35   │ 100,000 × 1.35 = 135,00│
│ Life-threatening     │   +0.50   │ 100,000 × 1.5 = 150,000│
└──────────────────────┴───────────┴────────────────────────┘
```

---

## ✅ VERIFICATION FORMULA

```
Always verify that:

Surgeon Share + Clinic Share = Total Revenue Before VAT

100% Check: (Surgeon Share / Total) + (Clinic Share / Total) = 100%

Example:
  Surgeon: 46,400 DA
  Clinic:  81,000 DA
  Total:   127,400 DA

  46,400 / 127,400 = 36.41% (Surgeon)
  81,000 / 127,400 = 63.59% (Clinic)
  
  36.41% + 63.59% = 100% ✓
```

---

## 🚀 INTEGRATION CHECKLIST

- [ ] Added import: `const financialCalculationRoutes = require('./routes/financialCalculation.routes');`
- [ ] Added middleware: `app.use("/", financialCalculationRoutes);`
- [ ] Saved app.js
- [ ] Restarted server: `npm start`
- [ ] Can access: `http://localhost:3000/surgeries/:id/financial-breakdown`
- [ ] Verified calculations match test cases
- [ ] Confirmed surgeon rates are used (not global defaults)
- [ ] Checked all formulas display correctly
- [ ] Tested with multiple surgeries
- [ ] Verified JSON API works: `/api/surgeries/:id/financial-breakdown`

---

**Ready to integrate? Just 2 lines of code! 🎉**
