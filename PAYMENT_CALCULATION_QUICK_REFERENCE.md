# Payment Calculation - Quick Reference Card

## ✅ Your Example Calculation

**Given:**
- Prestation price: 100,000 DA
- Surgeon rate: 40%

### Now Correctly Calculated As:

| Component | Calculation | Result |
|-----------|-------------|--------|
| **Clinic Fee** | 100,000 × (1 - 0.40) = 100,000 × 0.60 | **60,000 DA** ✅ |
| **Surgeon Fee** | 100,000 × 0.40 | **40,000 DA** ✅ |
| **Total** | 60,000 + 40,000 | **100,000 DA** ✅ |

---

## Calculation Formulas

### Method 1: Allocation (Operating Room)
```
Clinic Share = Allocation Rate × Duration (hours)
+ Exceeded Duration Fees
+ Personnel Rate
× Urgency Multiplier (if applicable)
```

**Example:** 20,000 DA/hour × 2 hours = 40,000 DA

### Method 2: Percentage (Procedure Revenue)
```
Clinic Rate = 1 - Surgeon Rate
Clinic Share = Procedure Price × Clinic Rate
+ Exceeded Duration Fees
× Urgency Multiplier (if applicable)

Surgeon Share = Procedure Price × Surgeon Rate
× Urgency Multiplier (if applicable)
```

**Example:** 100,000 DA × (1 - 0.40) = 60,000 DA (clinic), 40,000 DA (surgeon)

---

## Common Scenarios

### Scenario 1: Elective Surgery, 40% Surgeon Rate
```
Procedure Price: 100,000 DA
Surgeon Rate: 40%

Clinic Fee: 100,000 × 0.60 = 60,000 DA
Surgeon Fee: 100,000 × 0.40 = 40,000 DA
Total: 100,000 DA
```

### Scenario 2: Urgent Surgery, 40% Surgeon Rate, 20% Multiplier
```
Procedure Price: 100,000 DA
Surgeon Rate: 40%
Urgency Multiplier: 1.20

Base Clinic Fee: 100,000 × 0.60 = 60,000 DA
With Urgency: 60,000 × 1.20 = 72,000 DA

Base Surgeon Fee: 100,000 × 0.40 = 40,000 DA
With Urgency: 40,000 × 1.20 = 48,000 DA

Total: 120,000 DA
```

### Scenario 3: Emergency with Exceeded Duration
```
Procedure Price: 100,000 DA
Surgeon Rate: 40%
Scheduled Duration: 60 min
Actual Duration: 90 min
Exceeded Fee: 5,000 DA per 30-min unit
Emergency Multiplier: 1.35

Base Clinic: 100,000 × 0.60 = 60,000 DA
Exceeded Units: ceil((90-60)/30) = 1
Exceeded Fee: 1 × 5,000 = 5,000 DA
Subtotal: 65,000 DA
With Emergency: 65,000 × 1.35 = 87,750 DA

Base Surgeon: 100,000 × 0.40 = 40,000 DA
With Emergency: 40,000 × 1.35 = 54,000 DA

Total: 141,750 DA
```

---

## Data Storage

**Where rates are stored:**
```
Surgeon.contractDetails.percentageRate = 0.40 (40%)
           OR
Surgeon.contractDetails.allocationRate = 20000 (20,000 DA/hour)

When surgery is created:
  Surgery.financialSnapshot.surgeonRate = copied from Surgeon contract
  Surgery.financialSnapshot.surgeonContractType = 'allocation' or 'percentage'
  Surgery.financialSnapshot.procedurePrice = copied from Prestation

At payment time:
  Use Surgery.financialSnapshot.surgeonRate (not config default!)
```

---

## Corrected Calculation Functions

### Function 1: Clinic Share (Percentage)
```javascript
let surgeonRate = surgery.financialSnapshot.surgeonRate;  // 0.40
let clinicRate = 1 - surgeonRate;                          // 0.60
let clinicShare = procedurePrice * clinicRate;             // 100000 * 0.60 = 60000
```

### Function 2: Surgeon Share (Percentage) - NEW
```javascript
let surgeonRate = surgery.financialSnapshot.surgeonRate;   // 0.40
let surgeonShare = procedurePrice * surgeonRate;           // 100000 * 0.40 = 40000
```

### Function 3: Clinic Share (Allocation)
```javascript
let clinicShare = allocationRate * durationHours;          // 20000 * 2 = 40000
```

---

## Error Log

### ❌ Previous Error
**Symptom:** Clinic fee always ~30% regardless of surgeon contract rate

**Cause:** Used global default rate instead of surgeon's individual rate
```javascript
// WRONG
let clinicShare = procedurePrice * config.method2.defaultClinicRate;  // Always 30%
```

**Fix:** Use surgeon's actual contract rate from surgery record
```javascript
// CORRECT
let surgeonRate = surgery.financialSnapshot.surgeonRate;
let clinicShare = procedurePrice * (1 - surgeonRate);
```

---

## Files Modified

| File | Changes | Status |
|------|---------|--------|
| `controllers/reports.controller.js` | Fixed `calculatePercentageClinicShare()`, added `calculatePercentageSurgeonShare()`, updated `getClinicShareBreakdown()` | ✅ Complete |
| `CALCULATION_LOGIC_ANALYSIS.md` | Detailed analysis | ✅ Created |
| `TEST_PAYMENT_CALCULATIONS.js` | Test cases with expected results | ✅ Created |
| `PAYMENT_CALCULATION_CORRECTIONS.md` | Change documentation | ✅ Created |
| `PAYMENT_CALCULATION_BEFORE_AFTER.md` | Before/after comparison | ✅ Created |
| `ALLOCATION_METHOD_ANALYSIS.md` | Allocation method verification | ✅ Created |

---

## Verification Checklist

- [✅] Clinic rate = 1 - Surgeon rate
- [✅] Clinic share = Procedure Price × Clinic rate
- [✅] Surgeon share = Procedure Price × Surgeon rate
- [✅] Both rates use surgeonRate from financialSnapshot
- [✅] Urgency multipliers applied to both parties
- [✅] Exceeded fees only apply to clinic
- [✅] Allocation method unchanged (working correctly)
- [✅] All revenue accounts for 100% of procedure price

---

## Test Your Configuration

**To verify correct calculation in reports:**

1. Go to: Reports → Clinic Share Breakdown
2. Find a percentage method surgery
3. Check the math:
   - Clinic Share should equal: Procedure Price × (1 - Surgeon Rate)
   - Surgeon Share should equal: Procedure Price × Surgeon Rate
   - Total should equal: Procedure Price (before urgency/exceeded fees)

**Example Check:**
- Procedure: 100,000 DA
- Surgeon Rate: 40%
- Expected Clinic: 60,000 DA
- Expected Surgeon: 40,000 DA

If you see these numbers → ✅ **Calculations are correct!**

---

## Support

**Questions about your specific rates?**

Example with your exact numbers:
- Prestation: 100,000 DA ✅
- Surgeon Rate: 40% ✅
- Clinic gets: 100,000 × 60% = **60,000 DA** ✅
- Surgeon gets: 100,000 × 40% = **40,000 DA** ✅

This is now the **correct behavior**!

