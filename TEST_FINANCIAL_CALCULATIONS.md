/**
 * Financial Calculation - Test Cases & Quick Reference
 * 
 * This file contains comprehensive test cases and examples for the
 * surgeon and clinic share calculations
 */

/**
 * TEST CASE 1: Basic Scenario (No Urgency, No Extra Duration)
 */
const test1 = {
  name: 'Basic Calculation - Elective Surgery',
  input: {
    P: 100000,           // Prestation price excluding VAT
    U: 0,                // No urgency multiplier (elective)
    TVA: 19,             // 19% VAT
    M: 0,                // No patient materials
    R: 0.40,             // Surgeon gets 40%
    CR: 0.60,            // Clinic gets 60%
    ED: 0,               // No extra duration
    DU: 30,              // Duration unit (minutes)
    EF: 5000,            // Exceeded fee per unit
    actualDuration: 60,
    scheduledDuration: 60
  },
  calculation: `
    Price with urgency: 100,000 × (1 + 0) = 100,000
    VAT: 100,000 × 19/100 = 19,000
    Price after VAT: 100,000 - 19,000 = 81,000
    
    Surgeon Share: 0.40 × 81,000 - 0 = 32,400 DA
    Clinic Share: (100,000 × 0.60) + 0 + 0 = 60,000 DA
    
    Total: 32,400 + 60,000 = 92,400 DA
  `,
  expected: {
    surgeonShare: 32400,
    clinicShare: 60000,
    totalBeforeVAT: 92400,
    surgeonPercentage: '35.06%',
    clinicPercentage: '64.94%'
  }
};

/**
 * TEST CASE 2: Emergency Surgery with Urgency Multiplier
 */
const test2 = {
  name: 'Emergency Surgery with 35% Urgency',
  input: {
    P: 100000,
    U: 0.35,             // Emergency: 35% urgency multiplier
    TVA: 19,
    M: 0,
    R: 0.40,
    CR: 0.60,
    ED: 0,
    DU: 30,
    EF: 5000,
    actualDuration: 60,
    scheduledDuration: 60
  },
  calculation: `
    Price with urgency: 100,000 × (1 + 0.35) = 135,000
    VAT: 100,000 × 19/100 = 19,000
    Price after VAT: 135,000 - 19,000 = 116,000
    
    Surgeon Share: 0.40 × 116,000 - 0 = 46,400 DA
    Clinic Share: (135,000 × 0.60) + 0 + 0 = 81,000 DA
    
    Total: 46,400 + 81,000 = 127,400 DA
  `,
  expected: {
    surgeonShare: 46400,
    clinicShare: 81000,
    totalBeforeVAT: 127400,
    surgeonPercentage: '36.41%',
    clinicPercentage: '63.59%'
  }
};

/**
 * TEST CASE 3: Surgery with Patient-Provided Materials
 */
const test3 = {
  name: 'Surgery with Patient Materials - 10,000 DA',
  input: {
    P: 100000,
    U: 0,
    TVA: 19,
    M: 10000,            // Patient provided materials
    R: 0.40,
    CR: 0.60,
    ED: 0,
    DU: 30,
    EF: 5000,
    actualDuration: 60,
    scheduledDuration: 60
  },
  calculation: `
    Price with urgency: 100,000 × (1 + 0) = 100,000
    VAT: 100,000 × 19/100 = 19,000
    Price after VAT: 100,000 - 19,000 = 81,000
    
    Surgeon Share: 0.40 × (81,000 - 10,000) - 0 = 0.40 × 71,000 = 28,400 DA
    Clinic Share: (100,000 - 10,000) × 0.60 + 10,000 + 0 = 54,000 + 10,000 = 64,000 DA
    
    Total: 28,400 + 64,000 = 92,400 DA
  `,
  expected: {
    surgeonShare: 28400,
    clinicShare: 64000,
    totalBeforeVAT: 92400,
    surgeonPercentage: '30.78%',
    clinicPercentage: '69.22%'
  }
};

/**
 * TEST CASE 4: Surgery with Exceeded Duration
 */
const test4 = {
  name: 'Surgery Exceeding Scheduled Duration by 30 Minutes',
  input: {
    P: 100000,
    U: 0,
    TVA: 19,
    M: 0,
    R: 0.40,
    CR: 0.60,
    ED: 30,              // Exceeded duration: 30 minutes
    DU: 30,              // Duration unit: 30 minutes
    EF: 5000,            // Exceeded fee: 5,000 DA per unit
    actualDuration: 90,  // 90 minutes actual
    scheduledDuration: 60 // 60 minutes scheduled
  },
  calculation: `
    Price with urgency: 100,000 × (1 + 0) = 100,000
    VAT: 100,000 × 19/100 = 19,000
    Price after VAT: 100,000 - 19,000 = 81,000
    
    Exceeded Duration: 90 - 60 = 30 minutes
    Exceeded Units: ceil(30 / 30) = 1 unit
    Exceeded Fee: 1 × 5,000 = 5,000 DA
    
    Surgeon Share: 0.40 × 81,000 - 5,000 = 32,400 - 5,000 = 27,400 DA
    Clinic Share: (100,000 × 0.60) + 0 + 5,000 = 60,000 + 5,000 = 65,000 DA
    
    Total: 27,400 + 65,000 = 92,400 DA
  `,
  expected: {
    surgeonShare: 27400,
    clinicShare: 65000,
    totalBeforeVAT: 92400,
    surgeonPercentage: '29.68%',
    clinicPercentage: '70.32%'
  }
};

/**
 * TEST CASE 5: Complex Scenario - All Parameters Combined
 */
const test5 = {
  name: 'Complex: Emergency + Materials + Exceeded Duration',
  input: {
    P: 100000,
    U: 0.35,             // Emergency
    TVA: 19,
    M: 10000,            // Patient materials
    R: 0.40,
    CR: 0.60,
    ED: 30,              // Exceeded by 30 min
    DU: 30,
    EF: 5000,
    actualDuration: 90,
    scheduledDuration: 60
  },
  calculation: `
    Price with urgency: 100,000 × (1 + 0.35) = 135,000
    VAT: 100,000 × 19/100 = 19,000
    Price after VAT: 135,000 - 19,000 = 116,000
    
    Exceeded Units: ceil(30/30) = 1
    Exceeded Fee: 1 × 5,000 = 5,000 DA
    
    Surgeon Share: 0.40 × (116,000 - 10,000) - 5,000 
                 = 0.40 × 106,000 - 5,000 
                 = 42,400 - 5,000 
                 = 37,400 DA
    
    Clinic Share: (135,000 - 10,000) × 0.60 + 10,000 + 5,000
                = 125,000 × 0.60 + 10,000 + 5,000
                = 75,000 + 10,000 + 5,000
                = 90,000 DA
    
    Total: 37,400 + 90,000 = 127,400 DA
  `,
  expected: {
    surgeonShare: 37400,
    clinicShare: 90000,
    totalBeforeVAT: 127400,
    surgeonPercentage: '29.35%',
    clinicPercentage: '70.65%'
  }
};

/**
 * TEST CASE 6: Different Surgeon Rate (50% / 50% Split)
 */
const test6 = {
  name: 'Equal Split - 50% Surgeon / 50% Clinic',
  input: {
    P: 100000,
    U: 0,
    TVA: 19,
    M: 0,
    R: 0.50,             // Surgeon rate: 50%
    CR: 0.50,            // Clinic rate: 50%
    ED: 0,
    DU: 30,
    EF: 5000,
    actualDuration: 60,
    scheduledDuration: 60
  },
  calculation: `
    Price with urgency: 100,000 × (1 + 0) = 100,000
    VAT: 100,000 × 19/100 = 19,000
    Price after VAT: 100,000 - 19,000 = 81,000
    
    Surgeon Share: 0.50 × 81,000 - 0 = 40,500 DA
    Clinic Share: (100,000 × 0.50) + 0 + 0 = 50,000 DA
    
    Total: 40,500 + 50,000 = 90,500 DA
  `,
  expected: {
    surgeonShare: 40500,
    clinicShare: 50000,
    totalBeforeVAT: 90500,
    surgeonPercentage: '44.75%',
    clinicPercentage: '55.25%'
  }
};

/**
 * TEST CASE 7: High Urgency - Life Threatening (50% Multiplier)
 */
const test7 = {
  name: 'Life-Threatening Emergency - 50% Urgency Multiplier',
  input: {
    P: 100000,
    U: 0.50,             // Life-threatening: 50% urgency
    TVA: 19,
    M: 0,
    R: 0.40,
    CR: 0.60,
    ED: 0,
    DU: 30,
    EF: 5000,
    actualDuration: 60,
    scheduledDuration: 60
  },
  calculation: `
    Price with urgency: 100,000 × (1 + 0.50) = 150,000
    VAT: 100,000 × 19/100 = 19,000
    Price after VAT: 150,000 - 19,000 = 131,000
    
    Surgeon Share: 0.40 × 131,000 - 0 = 52,400 DA
    Clinic Share: (150,000 × 0.60) + 0 + 0 = 90,000 DA
    
    Total: 52,400 + 90,000 = 142,400 DA
  `,
  expected: {
    surgeonShare: 52400,
    clinicShare: 90000,
    totalBeforeVAT: 142400,
    surgeonPercentage: '36.80%',
    clinicPercentage: '63.20%'
  }
};

/**
 * TEST CASE 8: Large Exceeded Duration - 2 Hours
 */
const test8 = {
  name: 'Large Exceeded Duration - 120 Minutes',
  input: {
    P: 100000,
    U: 0,
    TVA: 19,
    M: 0,
    R: 0.40,
    CR: 0.60,
    ED: 120,             // Exceeded by 2 hours
    DU: 30,
    EF: 5000,
    actualDuration: 180, // 3 hours
    scheduledDuration: 60 // 1 hour
  },
  calculation: `
    Price with urgency: 100,000 × (1 + 0) = 100,000
    VAT: 100,000 × 19/100 = 19,000
    Price after VAT: 100,000 - 19,000 = 81,000
    
    Exceeded Units: ceil(120 / 30) = 4 units
    Exceeded Fee: 4 × 5,000 = 20,000 DA
    
    Surgeon Share: 0.40 × 81,000 - 20,000 = 32,400 - 20,000 = 12,400 DA
    Clinic Share: (100,000 × 0.60) + 0 + 20,000 = 60,000 + 20,000 = 80,000 DA
    
    Total: 12,400 + 80,000 = 92,400 DA
  `,
  expected: {
    surgeonShare: 12400,
    clinicShare: 80000,
    totalBeforeVAT: 92400,
    surgeonPercentage: '13.43%',
    clinicPercentage: '86.57%'
  }
};

/**
 * FORMULA REFERENCE
 */
const formulaReference = `
SURGEON'S SHARE FORMULA
═════════════════════════════════════════════════════════════════════════════════
S = R × [P(1 + U) - (P × TVA/100) - M] - (Exceeded Units × EF)

Breaking Down the Components:
  1. P(1 + U)                    → Price with urgency multiplier applied
  2. P × TVA/100                 → VAT amount to deduct
  3. Subtract M                  → Deduct patient-provided materials
  4. Multiply by R               → Apply surgeon's contractual rate
  5. Subtract exceeded fees      → Deduct for procedures exceeding scheduled duration

Example: S = 0.40 × [100,000(1 + 0) - 19,000 - 0] - 0
         S = 0.40 × 81,000 - 0
         S = 32,400 DA


CLINIC'S SHARE FORMULA
═════════════════════════════════════════════════════════════════════════════════
C = [(P(1 + U) - M) × CR] + M + (Exceeded Units × EF)

Breaking Down the Components:
  1. P(1 + U)                    → Price with urgency applied
  2. Subtract M                  → Remove patient materials from price
  3. Multiply by CR              → Apply clinic rate (1 - surgeon rate)
  4. Add M back                  → Add patient materials as flat contribution
  5. Add exceeded fees           → Add fees for exceeded duration

Example: C = [(100,000(1 + 0) - 0) × 0.60] + 0 + 0
         C = [100,000 × 0.60] + 0 + 0
         C = 60,000 DA


KEY PARAMETERS
═════════════════════════════════════════════════════════════════════════════════
P   = Prestation price (excluding VAT)
U   = Urgency rate (elective: 0, urgent: 0.20, emergency: 0.35, life-threatening: 0.50)
TVA = VAT rate (%) - typically 19%
M   = Patient-provided materials (DZD)
R   = Surgeon's contractual rate (0-1, e.g., 0.40 = 40%)
CR  = Clinic rate = 1 - R (e.g., 0.60 = 60%)
ED  = Extra duration (minutes beyond scheduled)
DU  = Duration unit (typically 30 minutes)
EF  = Exceeded fee per unit (DZD)

VERIFICATION
═════════════════════════════════════════════════════════════════════════════════
Surgeon Share + Clinic Share = Total Revenue (before VAT) ✓
`;

/**
 * QUICK CALCULATION REFERENCE
 */
const quickReference = {
  urgencyMultipliers: {
    elective: 0,
    urgent: 0.20,
    emergency: 0.35,
    'life-threatening': 0.50
  },
  
  commonRates: {
    '30% surgeon / 70% clinic': { R: 0.30, CR: 0.70 },
    '40% surgeon / 60% clinic': { R: 0.40, CR: 0.60 },
    '50% surgeon / 50% clinic': { R: 0.50, CR: 0.50 },
    '60% surgeon / 40% clinic': { R: 0.60, CR: 0.40 }
  },

  vatRates: {
    'Algeria standard': 19,
    'Reduced rate': 7,
    'Exempt': 0
  },

  durationUnits: {
    perMinute: 1,
    per15minutes: 15,
    per30minutes: 30,
    perHour: 60
  }
};

/**
 * EXPORT FOR USE IN TESTS
 */
module.exports = {
  test1, test2, test3, test4, test5, test6, test7, test8,
  formulaReference,
  quickReference
};

/**
 * USAGE IN MOCHA/JEST TESTS
 * 
 * const { test1 } = require('./TEST_FINANCIAL_CALCULATIONS.js');
 * 
 * describe('Financial Calculations', () => {
 *   it('should calculate basic scenario correctly', async () => {
 *     const result = await calculateFinancialBreakdown(mockSurgery);
 *     assert.equal(result.surgeonShare, test1.expected.surgeonShare);
 *     assert.equal(result.clinicShare, test1.expected.clinicShare);
 *   });
 * });
 */
