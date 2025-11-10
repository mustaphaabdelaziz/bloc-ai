# Payment Management System - Documentation

## Overview

Complete payment management and reporting system for surgical clinic operations, implementing two contract methods with sophisticated financial calculations.

## Contract Methods

### Method 1: Operating Room Allocation
The surgeon pays the clinic for room allocation and materials used.

**Formula:**
```
Clinic Share = (Allocation Rate × Duration in hours)
             + Materials Cost (all consumables)
             + Personnel Fees
             + Urgent Surcharge (Personnel Rate × Urgent Rate)
             + Exceeded Duration Fees
```

**Key Features:**
- Only clinic's total share is displayed
- Surgeon pays the clinic
- Includes all materials and personnel costs
- No revenue split

### Method 2: Percentage
Both surgeon and clinic shares are calculated based on procedure price.

**Surgeon Share Formula:**
```
Surgeon Share = ((Prestation Price + Urgent Surcharge - Patient Materials) × Surgeon Rate)
              - Exceeded Duration Fee
```

**Clinic Share Formula:**
```
Clinic Share = ((Prestation Price + Urgent Surcharge - Patient Materials) × Clinic Rate)
             + Patient Materials
             + Exceeded Duration Fee
```

**Key Features:**
- Revenue split between surgeon and clinic
- Patient-provided materials excluded from surgeon's share
- Exceeded fees deducted from surgeon, added to clinic

## Extra Duration Calculation

```javascript
let extraDuration = actualDuration - prestationDuration;
let extraUnits = 0;
if (extraDuration > 0 && extraDuration >= durationUnit) {
    extraUnits = Math.ceil(extraDuration / durationUnit);
}
let extraFee = feePerUnit * extraUnits;
```

**Rules:**
- Only charges if exceeded duration >= duration unit
- Rounds up to nearest unit (ceiling function)
- Configurable per method

## Urgent Rates

Multipliers applied based on surgery urgency:
- **Elective**: 0% (no surcharge)
- **Urgent**: 20% default
- **Emergency**: 35% default
- **Life-threatening**: 50% default

## Models

### PaymentConfig
Stores global configuration for payment calculations.

**Fields:**
- `method1`: Allocation settings (rate, duration unit, exceeded fee, personnel rate)
- `method2`: Percentage settings (default clinic rate, duration unit, exceeded fee)
- `urgentRates`: Multipliers for each urgency level
- `currency`: Currency code (DZD)
- `isActive`: Boolean flag for active configuration

### SurgeonContract
Tracks individual surgeon contract terms.

**Fields:**
- `surgeon`: Reference to MedicalStaff
- `contractMethod`: 1 or 2
- `method1Settings`: Override rates for Method 1 (optional)
- `method2Settings`: Surgeon and clinic rates (required for Method 2)
- `startDate`, `endDate`: Contract validity period
- `isActive`: Boolean flag

**Validation:**
- Method 2 requires surgeon rate + clinic rate = 1.0

### Payment
Records payment details for each surgery.

**Fields:**
- `surgery`, `surgeon`, `contract`: References
- `contractMethod`: 1 or 2
- `method1Breakdown` or `method2Breakdown`: Calculation details
- `durationData`: Planned, actual, extra duration and units
- `surgeonAmount`: Amount owed to surgeon (Method 2 only)
- `clinicAmount`: Amount owed to/from clinic
- `paymentStatus`: pending, paid, partially_paid, overdue
- `paymentDate`: Date of full payment
- `partialPayments`: Array of partial payment records

### Surgery Model Updates

**New Fields:**
- `consumedMaterials[].isPatientProvided`: Boolean flag for patient materials
- `patientMaterialsCost`: Total cost of patient-provided materials
- `actualDurationMinutes`: Actual surgery duration for payment calculations

## Controllers

### Payment Controller

**Routes:**
- `GET /payments` - List all payments with filtering
- `GET /payments/:id` - View payment details
- `POST /payments/generate/:surgeryId` - Generate payment for surgery
- `POST /payments/:id/mark-paid` - Mark payment as paid
- `POST /payments/:id/partial-payment` - Add partial payment
- `GET /payments/reports/surgeons` - Surgeon payment summary report
- `GET /payments/reports/staff` - Staff participation report
- `POST /payments/recalculate` - Recalculate payments for surgeon/period
- `GET /payments/config/view` - View payment configuration
- `POST /payments/config/update` - Update payment configuration
- `GET /payments/contracts/list` - List surgeon contracts
- `POST /payments/contracts/create` - Create new contract
- `POST /payments/contracts/:id/update` - Update contract
- `DELETE /payments/contracts/:id/delete` - Delete contract

## Services

### PaymentCalculationService

**Methods:**
- `calculateExtraDurationFee(planned, actual, unit, feePerUnit)` - Calculate overtime fees
- `getUrgentRate(urgencyLevel, config)` - Get urgency multiplier
- `calculateMethod1(surgery, contract, config)` - Method 1 calculation
- `calculateMethod2(surgery, contract, config)` - Method 2 calculation
- `generatePayment(surgery, userId)` - Generate/update payment record
- `recalculateSurgeonPayments(surgeonId, startDate, endDate, userId)` - Bulk recalculation

## Reports

### Surgeon Report
Shows for each surgeon within a date range:
- Total surgeries performed
- Total surgeon amount (Method 2)
- Total clinic amount
- Number of paid surgeries
- Number of pending surgeries

### Staff Report
Shows for each staff member within a date range:
- Total surgeries participated in
- Participation percentage
- Functions/roles

## Views

### `/payments` - Payment List
- Filterable table of all payments
- Filter by surgeon, method, status, date range
- Pagination support
- Quick status badges
- Actions: View details

### `/payments/:id` - Payment Details
- Complete breakdown of calculation
- Duration analysis
- Material costs
- Mark as paid form
- Partial payment form
- Payment history

### `/payments/reports/surgeons` - Surgeon Report
- Summary cards (totals)
- Detailed table per surgeon
- Date range filter
- Print functionality

### `/payments/reports/staff` - Staff Report
- Summary cards
- Staff participation table
- Percentage visualization
- Date range filter
- Sortable columns

### `/payments/contracts/list` - Contracts Management
- List all surgeon contracts
- Create new contract modal
- Edit contract modal
- Delete functionality
- Method-specific parameter display

### `/payments/config/view` - Configuration
- Method 1 settings form
- Method 2 settings form
- Urgent rates configuration
- Currency settings
- Formula documentation

## Usage Workflow

### Initial Setup
1. Configure payment settings: `/payments/config/view`
2. Create surgeon contracts: `/payments/contracts/list`
3. Ensure surgery model includes actual duration and patient materials

### Processing Surgery Payments
1. Complete surgery (mark status as completed/post-op)
2. Update `actualDurationMinutes` field
3. Mark patient-provided materials with `isPatientProvided: true`
4. Calculate `patientMaterialsCost`
5. Generate payment: `POST /payments/generate/:surgeryId`

### Managing Payments
1. View payment details: `/payments/:id`
2. Add partial payments as received
3. Mark as fully paid when complete

### Generating Reports
1. Surgeon summary: `/payments/reports/surgeons`
2. Staff participation: `/payments/reports/staff`
3. Apply date filters as needed
4. Export/print reports

## API Integration Example

### Generate Payment
```javascript
// After surgery completion
const surgery = await Surgery.findById(surgeryId);
surgery.actualDurationMinutes = 180; // 3 hours
surgery.patientMaterialsCost = calculatePatientMaterials(surgery);
await surgery.save();

const payment = await PaymentCalculationService.generatePayment(surgery, userId);
```

### Manual Calculation
```javascript
const config = await PaymentConfig.getActiveConfig();
const contract = await SurgeonContract.getActiveBySurgeon(surgeonId);

if (contract.contractMethod === 1) {
  const result = await PaymentCalculationService.calculateMethod1(surgery, contract, config);
} else {
  const result = await PaymentCalculationService.calculateMethod2(surgery, contract, config);
}
```

## Security & Permissions

**Roles:**
- `admin`: Full access to all payment features
- `billing`: Manage payments, mark as paid, add partial payments
- `user`: View own payments only (implement as needed)

**Protected Routes:**
- Configuration: Admin only
- Contracts: Admin only
- Payment generation: Admin/Billing
- Mark as paid: Admin/Billing
- Reports: All authenticated users

## Database Indexes

### Payment Collection
- `{ surgeon: 1, createdAt: -1 }` - Surgeon payment history
- `{ paymentStatus: 1 }` - Status filtering
- `{ createdAt: -1 }` - Date sorting
- `{ surgery: 1 }` - Unique payment per surgery

### SurgeonContract Collection
- `{ surgeon: 1, isActive: 1, startDate: 1, endDate: 1 }` - Active contract lookup

## Testing Checklist

- [ ] Create payment configuration
- [ ] Create surgeon contracts (both methods)
- [ ] Complete a surgery with all required fields
- [ ] Generate payment for Method 1 contract
- [ ] Generate payment for Method 2 contract
- [ ] Verify calculations match formulas
- [ ] Test urgent rate multipliers
- [ ] Test exceeded duration fees
- [ ] Add partial payment
- [ ] Mark payment as paid
- [ ] Generate surgeon report
- [ ] Generate staff report
- [ ] Test date range filtering
- [ ] Update configuration
- [ ] Update contract
- [ ] Recalculate payments

## Troubleshooting

### Payment Generation Fails
- Verify surgeon has active contract
- Check payment configuration exists
- Ensure surgery has required fields: `actualDurationMinutes`, `patientMaterialsCost`
- Verify prestation price in financial snapshot

### Calculation Mismatch
- Review contract method and rates
- Check urgent rate applied correctly
- Verify duration calculation
- Confirm patient materials flagged correctly

### Contract Validation Error
- Method 2: Surgeon rate + Clinic rate must equal 1.0
- Check date ranges don't overlap for same surgeon
- Verify surgeon reference is valid

## Future Enhancements

- [ ] Multiple currency support with exchange rates
- [ ] Automated payment reminders
- [ ] Email notifications for payment status
- [ ] Excel/PDF export for reports
- [ ] Payment plan/installment support
- [ ] Integration with accounting software
- [ ] Audit trail for payment modifications
- [ ] Advanced analytics dashboard
- [ ] Payment forecasting
- [ ] Batch payment processing

## Support

For issues or questions:
1. Check server logs for errors
2. Verify database connection
3. Review model validations
4. Check authentication middleware
5. Consult this documentation

---

**Version:** 1.0.0  
**Last Updated:** 2025-01-08  
**Author:** Bloc-AI Development Team
