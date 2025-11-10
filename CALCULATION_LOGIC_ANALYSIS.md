# Payment Calculation Logic Analysis

## Current Issue

The current calculation logic has a fundamental problem:

### **Problem with Percentage Method (Method 2)**

**Current Implementation:**
```javascript
let clinicShare = procedurePrice * config.method2.defaultClinicRate;
```

**Your Example:**
- Prestation price: 100,000 DA
- Surgeon rate: 40% (surgeon gets 40%)
- Clinic rate should be: 60% (clinic gets 60%)

**Expected Calculation:**
- Surgeon fee: 100,000 × 0.40 = 40,000 DA
- Clinic fee: 100,000 × 0.60 = 60,000 DA

**Current Problem:**
The code uses `config.method2.defaultClinicRate` which is a GLOBAL default rate (typically 30%), NOT the surgeon's individual contract rate. This means:
- If defaultClinicRate = 0.30 (30%)
- Clinic fee calculated: 100,000 × 0.30 = 30,000 DA ❌ **WRONG!**
- Missing surgeon's individual rate consideration

---

## Corrected Calculation Logic

### **Method 1: Allocation (Operating Room Rate)**

This method charges a fixed rate per unit of time for the operating room.

**Current Logic (Appears Correct):**
```javascript
let clinicShare = config.method1.allocationRate * durationHours;
// Adds exceeded fees and personnel rate
// Applies urgency multiplier
```

**Interpretation:**
- The clinic charges a flat allocation rate per hour for room usage
- Surgeon fees are determined separately by their contract
- This is independent of procedure price

✅ **This method is correct** - it's a separate fee system

---

### **Method 2: Percentage (Corrected)**

This method splits the procedure price between clinic and surgeon based on percentages.

**Corrected Logic:**
```javascript
const calculatePercentageClinicShare = async (surgery) => {
  const config = await PaymentConfig.getActiveConfig();
  
  // Use surgeon's actual contract rate from financial snapshot
  let procedurePrice = surgery.financialSnapshot?.procedurePrice || 0;
  let surgeonRate = surgery.financialSnapshot?.surgeonRate || 0; // e.g., 0.40 for 40%
  
  // Clinic gets the remainder
  let clinicRate = 1 - surgeonRate; // e.g., 1 - 0.40 = 0.60
  
  // Calculate clinic share
  let clinicShare = procedurePrice * clinicRate;
  
  // Calculate exceeded duration fee if applicable
  const durationUnit = config.method2.durationUnit || 30; // minutes
  const scheduledDuration = (surgery.operatingRoom.scheduledEndTime - surgery.operatingRoom.scheduledStartTime) / 60000;
  
  if (surgery.actualDurationMinutes > scheduledDuration) {
    const exceededMinutes = surgery.actualDurationMinutes - scheduledDuration;
    const exceededUnits = Math.ceil(exceededMinutes / durationUnit);
    clinicShare += config.method2.exceededFeePerUnit * exceededUnits;
  }
  
  // Apply urgency multiplier
  if (surgery.preOperative?.urgency && surgery.preOperative.urgency !== 'elective') {
    const urgencyMultiplier = 1 + (config.urgentRates[surgery.preOperative.urgency] || 0);
    clinicShare *= urgencyMultiplier;
  }
  
  return Math.round(clinicShare * 100) / 100;
};
```

**Example Calculation:**
- Procedure price: 100,000 DA
- Surgeon rate: 40% (stored as 0.40)
- Clinic rate: 1 - 0.40 = 60%
- Clinic share: 100,000 × 0.60 = 60,000 DA ✅ **CORRECT!**
- Surgeon share: 100,000 × 0.40 = 40,000 DA ✅ **CORRECT!**

---

## Additional Calculations Needed

### **Surgeon Fee Calculation Function**

Add a function to calculate surgeon share for transparency:

```javascript
const calculatePercentageSurgeonShare = async (surgery) => {
  try {
    let procedurePrice = surgery.financialSnapshot?.procedurePrice || 0;
    let surgeonRate = surgery.financialSnapshot?.surgeonRate || 0;
    
    // Calculate surgeon share
    let surgeonShare = procedurePrice * surgeonRate;
    
    // Apply urgency multiplier (surgeon also benefits)
    if (surgery.preOperative?.urgency && surgery.preOperative.urgency !== 'elective') {
      const urgencyMultiplier = 1 + (config.urgentRates[surgery.preOperative.urgency] || 0);
      surgeonShare *= urgencyMultiplier;
    }
    
    return Math.round(surgeonShare * 100) / 100;
  } catch (error) {
    console.error('Error calculating surgeon share:', error);
    return 0;
  }
};
```

---

## Summary of Changes Needed

| Component | Current | Issue | Fix |
|-----------|---------|-------|-----|
| **Percentage Method** | Uses `defaultClinicRate` | Ignores surgeon's individual rate | Use `surgeonRate` from `financialSnapshot` |
| **Surgeon Fee** | Not calculated separately | No visibility into surgeon earnings | Add `calculatePercentageSurgeonShare()` function |
| **Allocation Method** | Uses fixed hourly rate | Correct for operating room allocation | No change needed - working as intended |

---

## Data Flow

```
Surgery Created
  ↓
Captures surgeonRate from Surgeon.contractDetails
  ↓
Stored in financialSnapshot.surgeonRate
  ↓
At payment calculation time:
  ├─ Method 1 (Allocation): Uses config.method1.allocationRate
  └─ Method 2 (Percentage): Uses financialSnapshot.surgeonRate
```

