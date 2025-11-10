// Payment Calculation Test Cases
// File: test-payment-calculations.js

/**
 * TEST CASE 1: Percentage Method - Basic Case
 * 
 * Data:
 * - Procedure price: 100,000 DA
 * - Surgeon rate: 40% (0.40)
 * - Contract type: percentage
 * - Urgency: elective (no multiplier)
 * 
 * Expected Results:
 * - Clinic rate: 1 - 0.40 = 60%
 * - Clinic fee: 100,000 × 0.60 = 60,000 DA ✓
 * - Surgeon fee: 100,000 × 0.40 = 40,000 DA ✓
 * - Total: 60,000 + 40,000 = 100,000 DA ✓
 */
const test1 = {
  name: 'Percentage Method - Basic Case',
  input: {
    procedurePrice: 100000,
    surgeonRate: 0.40,
    contractType: 'percentage',
    urgency: 'elective'
  },
  expected: {
    clinicShare: 60000,
    surgeonShare: 40000,
    total: 100000
  },
  calculation: `
    Clinic rate = 1 - 0.40 = 0.60
    Clinic share = 100000 × 0.60 = 60000
    Surgeon share = 100000 × 0.40 = 40000
  `
};

/**
 * TEST CASE 2: Percentage Method - Different Rates
 * 
 * Data:
 * - Procedure price: 50,000 DA
 * - Surgeon rate: 30% (0.30)
 * - Contract type: percentage
 * - Urgency: elective
 * 
 * Expected Results:
 * - Clinic rate: 1 - 0.30 = 70%
 * - Clinic fee: 50,000 × 0.70 = 35,000 DA ✓
 * - Surgeon fee: 50,000 × 0.30 = 15,000 DA ✓
 * - Total: 35,000 + 15,000 = 50,000 DA ✓
 */
const test2 = {
  name: 'Percentage Method - Different Rates',
  input: {
    procedurePrice: 50000,
    surgeonRate: 0.30,
    contractType: 'percentage',
    urgency: 'elective'
  },
  expected: {
    clinicShare: 35000,
    surgeonShare: 15000,
    total: 50000
  },
  calculation: `
    Clinic rate = 1 - 0.30 = 0.70
    Clinic share = 50000 × 0.70 = 35000
    Surgeon share = 50000 × 0.30 = 15000
  `
};

/**
 * TEST CASE 3: Percentage Method - With Urgency Multiplier
 * 
 * Data:
 * - Procedure price: 100,000 DA
 * - Surgeon rate: 40% (0.40)
 * - Contract type: percentage
 * - Urgency: urgent (20% multiplier = 1.20)
 * 
 * Expected Results:
 * - Clinic rate: 1 - 0.40 = 60%
 * - Base clinic share: 100,000 × 0.60 = 60,000 DA
 * - Clinic share with urgency: 60,000 × 1.20 = 72,000 DA ✓
 * - Base surgeon share: 100,000 × 0.40 = 40,000 DA
 * - Surgeon share with urgency: 40,000 × 1.20 = 48,000 DA ✓
 * - Total: 72,000 + 48,000 = 120,000 DA ✓
 */
const test3 = {
  name: 'Percentage Method - With Urgency Multiplier',
  input: {
    procedurePrice: 100000,
    surgeonRate: 0.40,
    contractType: 'percentage',
    urgency: 'urgent',
    urgencyMultiplier: 1.20
  },
  expected: {
    clinicShare: 72000,
    surgeonShare: 48000,
    total: 120000
  },
  calculation: `
    Clinic rate = 1 - 0.40 = 0.60
    Base clinic share = 100000 × 0.60 = 60000
    Clinic share with urgency = 60000 × 1.20 = 72000
    
    Base surgeon share = 100000 × 0.40 = 40000
    Surgeon share with urgency = 40000 × 1.20 = 48000
  `
};

/**
 * TEST CASE 4: Percentage Method - With Exceeded Duration Fee
 * 
 * Data:
 * - Procedure price: 100,000 DA
 * - Surgeon rate: 40% (0.40)
 * - Scheduled duration: 60 minutes
 * - Actual duration: 90 minutes
 * - Exceeded fee per 30-min unit: 5,000 DA
 * - Contract type: percentage
 * - Urgency: elective
 * 
 * Expected Results:
 * - Base clinic share: 100,000 × 0.60 = 60,000 DA
 * - Exceeded minutes: 90 - 60 = 30 minutes
 * - Exceeded units: ceil(30 / 30) = 1 unit
 * - Exceeded fee: 1 × 5,000 = 5,000 DA
 * - Total clinic share: 60,000 + 5,000 = 65,000 DA ✓
 * - Surgeon share: 100,000 × 0.40 = 40,000 DA (no exceeded fee) ✓
 * - Total: 65,000 + 40,000 = 105,000 DA ✓
 */
const test4 = {
  name: 'Percentage Method - With Exceeded Duration Fee',
  input: {
    procedurePrice: 100000,
    surgeonRate: 0.40,
    contractType: 'percentage',
    urgency: 'elective',
    scheduledDuration: 60,
    actualDuration: 90,
    exceededFeePerUnit: 5000,
    durationUnit: 30
  },
  expected: {
    clinicShare: 65000,
    surgeonShare: 40000,
    total: 105000
  },
  calculation: `
    Base clinic share = 100000 × 0.60 = 60000
    Exceeded minutes = 90 - 60 = 30
    Exceeded units = ceil(30 / 30) = 1
    Exceeded fee = 1 × 5000 = 5000
    Total clinic share = 60000 + 5000 = 65000
    
    Surgeon share = 100000 × 0.40 = 40000 (no exceeded fee for surgeon)
  `
};

/**
 * TEST CASE 5: Allocation Method - Basic Case
 * 
 * Data:
 * - Allocation rate: 20,000 DA/hour
 * - Actual duration: 2 hours
 * - Contract type: allocation
 * - Urgency: elective
 * 
 * Expected Results:
 * - Clinic share: 20,000 × 2 = 40,000 DA ✓
 * - Surgeon fee: Determined separately by surgeon contract ✓
 * - Note: Allocation and surgeon fees are independent
 */
const test5 = {
  name: 'Allocation Method - Basic Case',
  input: {
    allocationRate: 20000,
    actualDuration: 2, // in hours
    contractType: 'allocation',
    urgency: 'elective'
  },
  expected: {
    clinicShare: 40000
  },
  calculation: `
    Clinic share = 20000 × 2 = 40000
    Note: Surgeon fee is determined separately by their contract
  `
};

/**
 * TEST CASE 6: Allocation Method - With Urgency Multiplier
 * 
 * Data:
 * - Allocation rate: 20,000 DA/hour
 * - Actual duration: 2 hours
 * - Contract type: allocation
 * - Urgency: emergency (35% multiplier = 1.35)
 * 
 * Expected Results:
 * - Base clinic share: 20,000 × 2 = 40,000 DA
 * - Clinic share with urgency: 40,000 × 1.35 = 54,000 DA ✓
 */
const test6 = {
  name: 'Allocation Method - With Urgency Multiplier',
  input: {
    allocationRate: 20000,
    actualDuration: 2,
    contractType: 'allocation',
    urgency: 'emergency',
    urgencyMultiplier: 1.35
  },
  expected: {
    clinicShare: 54000
  },
  calculation: `
    Base clinic share = 20000 × 2 = 40000
    Clinic share with emergency multiplier = 40000 × 1.35 = 54000
  `
};

/**
 * SUMMARY OF KEY CHANGES
 * 
 * ✅ Percentage Method Now Uses Surgeon Rate:
 *    - OLD: clinicShare = procedurePrice × config.method2.defaultClinicRate
 *    - NEW: clinicShare = procedurePrice × (1 - surgeonRate)
 *    - This ensures clinic gets the complement of surgeon rate
 * 
 * ✅ Added Surgeon Share Calculation:
 *    - surgeonShare = procedurePrice × surgeonRate
 *    - Both clinic and surgeon apply urgency multipliers
 *    - Provides complete financial transparency
 * 
 * ✅ Allocation Method Remains Unchanged:
 *    - Fixed hourly rate for operating room
 *    - Independent of procedure price
 *    - Surgeon fees determined by their contract separately
 */

module.exports = { test1, test2, test3, test4, test5, test6 };
