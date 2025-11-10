# Payment Calculation Logic - Corrections Applied

## Date: November 9, 2025

---

## ISSUE IDENTIFIED

The percentage method calculation was **incorrect** because it used a global default clinic rate instead of the surgeon's individual contract rate.

### ❌ Previous Logic (WRONG)
```javascript
let clinicShare = procedurePrice * config.method2.defaultClinicRate;
```

**Problem:** 
- Used global `defaultClinicRate` (typically 30%) regardless of surgeon's actual contract
- Example: Prestation 100,000 DA with surgeon rate 40% would calculate:
  - Clinic share: 100,000 × 0.30 = **30,000 DA** ❌ WRONG
  - Should be: 100,000 × (1 - 0.40) = 60,000 DA

---

## ✅ CORRECTIONS APPLIED

### File: `controllers/reports.controller.js`

#### 1. Fixed `calculatePercentageClinicShare()` Function

**NEW Logic:**
```javascript
const calculatePercentageClinicShare = async (surgery) => {
  const config = await PaymentConfig.getActiveConfig();
  
  // Use surgeon's actual contract rate
  let procedurePrice = surgery.financialSnapshot?.procedurePrice || 0;
  let surgeonRate = surgery.financialSnapshot?.surgeonRate || 0;
  
  // Clinic gets the remaining percentage
  let clinicRate = 1 - surgeonRate;  // e.g., 1 - 0.40 = 0.60
  let clinicShare = procedurePrice * clinicRate;
  
  // Add exceeded duration fees if applicable
  // Apply urgency multiplier
  // Return rounded result
};
```

**Example Calculation Now Correct:**
- Procedure price: 100,000 DA
- Surgeon rate: 40% (0.40)
- Clinic rate: 1 - 0.40 = 0.60 (60%)
- **Clinic share: 100,000 × 0.60 = 60,000 DA** ✅ CORRECT

---

#### 2. Added New `calculatePercentageSurgeonShare()` Function

```javascript
const calculatePercentageSurgeonShare = async (surgery) => {
  const config = await PaymentConfig.getActiveConfig();
  
  let procedurePrice = surgery.financialSnapshot?.procedurePrice || 0;
  let surgeonRate = surgery.financialSnapshot?.surgeonRate || 0;
  
  // Surgeon gets their contracted percentage
  let surgeonShare = procedurePrice * surgeonRate;
  
  // Apply urgency multiplier
  // Return rounded result
};
```

**Example Calculation:**
- Procedure price: 100,000 DA
- Surgeon rate: 40% (0.40)
- **Surgeon share: 100,000 × 0.40 = 40,000 DA** ✅ CORRECT

---

#### 3. Updated `getClinicShareBreakdown()` Function

**Enhanced Data Collection:**
```javascript
for (const surgery of surgeries) {
  let method = surgery.financialSnapshot?.surgeonContractType;
  
  if (method === 'percentage') {
    clinicShare = await calculatePercentageClinicShare(surgery);
    surgeonShare = await calculatePercentageSurgeonShare(surgery);  // NEW
    percentageTotal += clinicShare;
    percentageSurgeonTotal += surgeonShare;  // NEW
  }
  
  breakdown.push({
    // ... existing fields ...
    surgeonShare: surgeonShare,  // NEW FIELD
    // ... other fields ...
  });
}
```

**Enhanced Report Totals:**
```javascript
totals: {
  totalClinicShare: Math.round(totalClinicShare * 100) / 100,
  totalSurgeonShare: Math.round(totalSurgeonShare * 100) / 100,  // NEW
  allocationTotal: Math.round(allocationTotal * 100) / 100,
  percentageTotal: Math.round(percentageTotal * 100) / 100,
  percentageSurgeonTotal: Math.round(percentageSurgeonTotal * 100) / 100,  // NEW
  // ... count fields ...
}
```

---

## CALCULATION EXAMPLES

### ✅ Example 1: Percentage Method - Basic Case
| Item | Value |
|------|-------|
| Procedure Price | 100,000 DA |
| Surgeon Rate | 40% (0.40) |
| Clinic Rate | 60% (1 - 0.40) |
| **Clinic Share** | **100,000 × 0.60 = 60,000 DA** |
| **Surgeon Share** | **100,000 × 0.40 = 40,000 DA** |
| **Total** | **100,000 DA** |

### ✅ Example 2: Percentage Method - With Urgency Multiplier
| Item | Value |
|------|-------|
| Procedure Price | 100,000 DA |
| Surgeon Rate | 40% |
| Urgency | Emergency (×1.35) |
| Base Clinic Share | 100,000 × 0.60 = 60,000 DA |
| **Final Clinic Share** | **60,000 × 1.35 = 81,000 DA** |
| Base Surgeon Share | 100,000 × 0.40 = 40,000 DA |
| **Final Surgeon Share** | **40,000 × 1.35 = 54,000 DA** |
| **Total** | **135,000 DA** |

### ✅ Example 3: Percentage Method - With Exceeded Duration
| Item | Value |
|------|-------|
| Procedure Price | 100,000 DA |
| Surgeon Rate | 40% |
| Scheduled Duration | 60 min |
| Actual Duration | 90 min |
| Exceeded Fee per 30min | 5,000 DA |
| Base Clinic Share | 100,000 × 0.60 = 60,000 DA |
| Exceeded Units | ceil((90-60)/30) = 1 |
| Exceeded Fee | 1 × 5,000 = 5,000 DA |
| **Final Clinic Share** | **60,000 + 5,000 = 65,000 DA** |
| **Surgeon Share** | **40,000 DA** (no exceeded) |
| **Total** | **105,000 DA** |

---

## DATA FLOW

```
Surgery Creation
    ↓
Surgeon.contractDetails.allocationRate/percentageRate captured
    ↓
Stored in Surgery.financialSnapshot.surgeonRate
    ↓
At Payment Calculation Time:
    │
    ├─ Method 1 (Allocation):
    │   └─ Clinic share = allocationRate × durationHours
    │
    └─ Method 2 (Percentage):
        ├─ Clinic share = procedurePrice × (1 - surgeonRate)
        └─ Surgeon share = procedurePrice × surgeonRate
```

---

## FILES MODIFIED

1. **`controllers/reports.controller.js`**
   - ✅ Fixed `calculatePercentageClinicShare()` 
   - ✅ Added `calculatePercentageSurgeonShare()`
   - ✅ Updated `getClinicShareBreakdown()` to include surgeon shares

## FILES CREATED

1. **`CALCULATION_LOGIC_ANALYSIS.md`** - Detailed analysis of calculation logic
2. **`TEST_PAYMENT_CALCULATIONS.js`** - Test cases with expected results

---

## VERIFICATION

To verify the calculations are correct, check the report breakdown page:
- Navigate to Reports → Clinic Share Breakdown
- Verify that for percentage method surgeries:
  - Clinic Share = Procedure Price × (1 - Surgeon Rate)
  - Surgeon Share = Procedure Price × Surgeon Rate
  - Total = Clinic Share + Surgeon Share = Procedure Price

---

## NEXT STEPS (Optional Enhancements)

1. Update the view template to display surgeon shares alongside clinic shares
2. Create a "Surgeon Revenue Report" showing surgeon earnings by method
3. Add validation to ensure surgeonRate is between 0 and 1 (0% - 100%)
4. Create detailed invoice templates showing both clinic and surgeon fees
5. Add financial reconciliation reports to verify all calculations balance

