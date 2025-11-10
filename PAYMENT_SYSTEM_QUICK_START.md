# Payment Management System - Quick Start Guide

## 🚀 Getting Started

### Step 1: Configure Payment Settings
1. Navigate to: **Payments → Configuration** (`/payments/config/view`)
2. Set up **Method 1** parameters:
   - Allocation Rate: e.g., 50000 DZD/hour
   - Duration Unit: e.g., 60 minutes
   - Exceeded Fee Per Unit: e.g., 5000 DZD
   - Personnel Rate: e.g., 10000 DZD
3. Set up **Method 2** parameters:
   - Default Clinic Rate: e.g., 0.30 (30%)
   - Duration Unit: e.g., 30 minutes
   - Exceeded Fee Per Unit: e.g., 3000 DZD
4. Configure **Urgent Rates**:
   - Urgent: 0.20 (20%)
   - Emergency: 0.35 (35%)
   - Life-threatening: 0.50 (50%)
5. Click **Save Configuration**

### Step 2: Create Surgeon Contracts
1. Navigate to: **Payments → Contracts** (`/payments/contracts/list`)
2. Click **New Contract**
3. Select:
   - Surgeon
   - Contract Method (1 or 2)
   - For **Method 1**: Optional custom allocation/personnel rates
   - For **Method 2**: Surgeon rate (e.g., 0.70) and Clinic rate (e.g., 0.30)
   - Start date (default: today)
   - End date (optional, leave empty for ongoing)
4. Add notes if needed
5. Click **Create Contract**

### Step 3: Complete Surgery & Generate Payment
1. After surgery completion, ensure:
   - Surgery status is **completed** or **post-op**
   - `actualDurationMinutes` field is populated
   - Patient-provided materials are marked with `isPatientProvided: true`
   - `patientMaterialsCost` is calculated
2. Navigate to surgery details
3. Click **Generate Payment** (or use API endpoint)
4. System automatically:
   - Finds active surgeon contract
   - Applies correct calculation method
   - Calculates urgent rates if applicable
   - Computes exceeded duration fees
   - Creates payment record

### Step 4: Process Payment
1. Navigate to: **Payments → List** (`/payments`)
2. Find the payment
3. Click **View Details**
4. Options:
   - **Mark as Paid**: Enter payment date, click button
   - **Partial Payment**: Enter amount and note, click Add
5. Payment status updates automatically

## 📊 Generating Reports

### Surgeon Report
1. Navigate to: **Payments → Surgeon Report** (`/payments/reports/surgeons`)
2. Select date range (optional)
3. Click **Filter**
4. View summary cards and detailed table
5. Click **Print** to export

### Staff Participation Report
1. Navigate to: **Payments → Staff Report** (`/payments/reports/staff`)
2. Select date range (optional)
3. Click **Filter**
4. View participation statistics
5. Click **Print** to export

## 🔍 Key Features

### Filtering Payments
On the payments list page, filter by:
- Surgeon
- Contract Method (1 or 2)
- Payment Status (pending, paid, partially paid, overdue)
- Date range

### Payment Breakdown
Each payment detail page shows:
- General information (surgeon, patient, date)
- Contract method used
- Complete calculation breakdown
- Duration analysis (planned vs actual)
- Materials consumed
- Payment status and history

## 📝 Examples

### Example 1: Method 1 Calculation
**Scenario:**
- Allocation rate: 50,000 DZD/hour
- Actual duration: 3 hours
- Materials cost: 15,000 DZD
- Personnel: 2 additional staff @ 10,000 DZD each
- Urgency: Urgent (20% surcharge)
- Exceeded time: 30 minutes (1 unit @ 5,000 DZD)

**Calculation:**
```
Allocation fee    = 50,000 × 3 = 150,000 DZD
Materials cost    = 15,000 DZD
Personnel fees    = 10,000 × 2 = 20,000 DZD
Urgent surcharge  = 10,000 × 0.20 = 2,000 DZD
Exceeded fee      = 5,000 × 1 = 5,000 DZD
─────────────────────────────────────────
Clinic Total      = 192,000 DZD
```

### Example 2: Method 2 Calculation
**Scenario:**
- Prestation price: 200,000 DZD
- Patient materials: 30,000 DZD
- Urgency: Emergency (35% surcharge)
- Surgeon rate: 70%
- Clinic rate: 30%
- Exceeded time: 1 hour (2 units @ 3,000 DZD)

**Calculation:**
```
Base price           = 200,000 DZD
Urgent surcharge     = 200,000 × 0.35 = 70,000 DZD
Patient materials    = -30,000 DZD
Base amount          = 240,000 DZD
─────────────────────────────────────────
Surgeon share        = (240,000 × 0.70) - 6,000 = 162,000 DZD
Clinic share         = (240,000 × 0.30) + 30,000 + 6,000 = 108,000 DZD
```

## ⚠️ Important Notes

### Method 1
- Surgeon **pays** the clinic
- Only clinic total is shown
- All materials are included in cost
- No revenue split

### Method 2
- Revenue **split** between surgeon and clinic
- Patient materials excluded from surgeon's share
- Exceeded fees deducted from surgeon, added to clinic
- Rates must add up to 100% (1.0)

### Extra Duration
- Only charges if exceeded ≥ duration unit
- Uses ceiling function (rounds up)
- Example: 45 min exceeded with 30 min unit = 2 units

### Urgent Rates
- Applied to both methods
- Multiplies base amount
- Configurable per urgency level
- "Elective" has 0% surcharge

## 🔧 Troubleshooting

### Payment Not Generated
✓ Check surgeon has active contract  
✓ Verify surgery status is completed  
✓ Ensure actualDurationMinutes is set  
✓ Confirm payment config exists  

### Wrong Calculation
✓ Review contract method and rates  
✓ Check urgent rate multiplier  
✓ Verify patient materials flagged correctly  
✓ Confirm prestation price in financial snapshot  

### Contract Validation Error
✓ Method 2: Rates must sum to 1.0  
✓ Check date ranges don't overlap  
✓ Verify surgeon reference exists  

## 📞 Support

For technical support:
1. Check server logs: `npm start`
2. Review documentation: `PAYMENT_SYSTEM_DOCUMENTATION.md`
3. Verify database connection
4. Check authentication status

## 🎯 Best Practices

1. **Always configure settings first** before creating contracts
2. **Test with one surgeon** before rolling out to all
3. **Verify calculations** manually for first few payments
4. **Keep contracts updated** when terms change
5. **Regular backups** of payment data
6. **Audit reports** monthly for accuracy
7. **Document special cases** in payment notes

---

**Quick Links:**
- Payment List: `/payments`
- Contracts: `/payments/contracts/list`
- Configuration: `/payments/config/view`
- Surgeon Report: `/payments/reports/surgeons`
- Staff Report: `/payments/reports/staff`
