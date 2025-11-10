# Surgical Reports Implementation Guide

## Overview
This implementation adds comprehensive surgical reporting features to track surgeon revenue, medical staff participation, and clinic share calculations across different payment methods.

## Features Implemented

### 1. Surgeon Revenue Summary
**Route:** `/reports/surgeon-revenue`

**Functionality:**
- Displays total amount of surgeries per surgeon for a given period
- Supports filtering by:
  - Date range (start date and end date)
  - Specific surgeon
  - Medical specialty
- Shows:
  - Total surgeries count per surgeon
  - Total amount (sum of all surgeon fees)
  - Expandable details showing individual surgeries

**Calculation:**
```javascript
totalAmount = SUM(surgery.financialSnapshot.surgeonRate) for all surgeries by surgeon
```

**Data Aggregation:**
- Groups surgeries by primary surgeon
- Aggregates `financialSnapshot.surgeonRate` values
- Sorts by total amount in descending order

---

### 2. Medical Staff Participation Report
**Route:** `/reports/medical-staff-participation`

**Functionality:**
- Displays total number of surgeries per medical staff member during a given period
- Tracks participation in two categories:
  - Anesthesiologist (from `surgicalTeam.anesthesiologist`)
  - Additional staff members (from `surgicalTeam.additionalStaff`)
- Supports filtering by:
  - Date range
  - Specific staff member
  - Function/role

**Calculation:**
```javascript
surgeryCount = COUNT(surgeries) where staff participated in surgicalTeam
```

**Data Displayed:**
- Employee ID and name
- All roles the staff member performed
- Total surgery participation count
- List of surgeries with dates and roles

---

### 3. Clinic Share Breakdown Report
**Route:** `/reports/clinic-share-breakdown`

**Functionality:**
- Calculates clinic's share in both payment methods
- Separates results by payment method (Allocation vs Percentage)
- Supports filtering by:
  - Date range
  - Payment method
  - Surgeon

#### Method 1: Allocation Method
**Clinic Share Calculation:**
```javascript
clinicShare = (allocationRate × durationInHours) + exceededFeePerUnit × exceededUnits + personnelRate
```

**Components:**
1. **Base allocation fee:** `allocationRate × (actualDurationMinutes / 60)`
2. **Exceeded duration fee:** If actual duration > scheduled duration
   - `exceededUnits = CEIL((actualDuration - scheduledDuration) / durationUnit)`
   - Fee = `exceededFeePerUnit × exceededUnits`
3. **Personnel rate:** Fixed rate added per surgery
4. **Urgency multiplier:** Applied to total
   - Urgent: +20%
   - Emergency: +35%
   - Life-threatening: +50%

**Important Note:** In allocation method, only clinic share is displayed because surgeon price is determined by the surgeon's contract, not by the clinic.

#### Method 2: Percentage Method
**Clinic Share Calculation:**
```javascript
clinicShare = (procedurePrice × defaultClinicRate) + exceededFeePerUnit × exceededUnits
```

**Components:**
1. **Base percentage:** `procedurePrice × defaultClinicRate` (e.g., 30%)
2. **Exceeded duration fee:** If actual duration > scheduled duration
3. **Urgency multiplier:** Applied to total
4. Surgeon rate is separate and also shown

**Display:** Shows full breakdown including surgeon rate, procedure price, and clinic share.

---

## Database Models Used

### Surgery Model
- `financialSnapshot.surgeonContractType` - Payment method type
- `financialSnapshot.surgeonRate` - Surgeon's fee for this surgery
- `financialSnapshot.procedurePrice` - Procedure price
- `surgicalTeam.primarySurgeon` - Main surgeon reference
- `surgicalTeam.anesthesiologist` - Anesthesiologist reference
- `surgicalTeam.additionalStaff` - Array of additional staff
- `operatingRoom.scheduledDate` - Surgery date
- `operatingRoom.scheduledStartTime` - Scheduled start
- `operatingRoom.scheduledEndTime` - Scheduled end
- `intraOperative.actualStartTime` - Actual start
- `intraOperative.actualEndTime` - Actual end
- `preOperative.urgency` - Urgency level
- `status` - Surgery status (must be 'completed')

### PaymentConfig Model
Configuration for payment calculations:
- `method1.allocationRate` - Hourly rate for allocation
- `method1.durationUnit` - Time unit in minutes (default: 60)
- `method1.exceededFeePerUnit` - Fee for exceeded time
- `method1.personnelRate` - Fixed personnel fee
- `method2.defaultClinicRate` - Percentage for percentage method
- `method2.durationUnit` - Time unit for exceeded fees
- `method2.exceededFeePerUnit` - Fee for exceeded time
- `urgentRates` - Multipliers for urgent surgeries

### Surgeon Model
- `code` - Surgeon code
- `firstName`, `lastName` - Name
- `specialties` - Array of specialties

### MedicalStaff Model
- `employeeId` - Employee ID
- `firstName`, `lastName` - Name
- `functions` - Array of functions

---

## Routes

### Dashboard
```
GET /reports
```
Shows main reports dashboard with quick links to all reports.

### Surgeon Revenue Report
```
GET /reports/surgeon-revenue?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD&surgeonId=ID&specialtyId=ID
```

### Medical Staff Participation Report
```
GET /reports/medical-staff-participation?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD&staffId=ID
```

### Clinic Share Breakdown Report
```
GET /reports/clinic-share-breakdown?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD&paymentMethod=allocation|percentage&surgeonId=ID
```

### Summary Statistics API
```
GET /reports/api/summary-statistics?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
```
Returns JSON with:
- `totalSurgeries` - Total completed surgeries in period
- `totalClinicShare` - Total clinic share
- `allocationClinicShare` - Clinic share from allocation method
- `percentageClinicShare` - Clinic share from percentage method
- `uniqueSurgeons` - Count of unique surgeons
- `uniqueStaff` - Count of unique staff members

---

## View Templates

### Dashboard (`reports/dashboard.ejs`)
- Main entry point with quick-access cards
- Filter forms for all three main reports
- Quick statistics section with date range filter

### Surgeon Revenue (`reports/surgeon-revenue.ejs`)
- Filterable table of surgeon revenue
- Summary statistics (total surgeons, surgeries, amount)
- Expandable rows showing individual surgery details
- Currency formatting (DZD)

### Medical Staff Participation (`reports/medical-staff-participation.ejs`)
- Filterable table of staff participation
- Shows all roles performed by each staff member
- Surgery count with expandable details
- Tracks dates and roles for each participation

### Clinic Share Breakdown (`reports/clinic-share-breakdown.ejs`)
- Tabbed interface (Allocation vs Percentage)
- Separate tables for each method
- Summary cards showing totals by method
- Detailed breakdown including:
  - Case number
  - Surgeon name
  - Procedure name
  - Urgency level
  - All relevant amounts

---

## Features

### Filtering
All reports support period-based filtering:
- Date range filters (start and end dates)
- Entity-specific filters (surgeon, staff, specialty)
- Payment method filter (for clinic share breakdown)

### Currency Formatting
All amounts displayed using Algerian Dinar (DZD) format:
- Locale: `fr-DZ`
- No decimal places for currency display
- Automatic thousands separator

### Data Accuracy
- Only includes completed surgeries (`status: 'completed'`)
- Handles edge cases (null dates, missing durations)
- Rounds calculations to 2 decimal places
- Respects contract type when calculating shares

### User Interface
- Bootstrap 5 styling
- Responsive tables
- Expandable rows for details
- Tab interface for method separation
- Color-coded urgency badges
- Summary cards with key metrics

---

## Implementation Files

1. **Controller:** `/controllers/reports.controller.js`
   - All report generation logic
   - Calculation functions for clinic share
   - Filtering and aggregation logic

2. **Routes:** `/routes/reports.routes.js`
   - All report endpoints
   - Middleware authentication checks

3. **Views:**
   - `/views/reports/dashboard.ejs` - Main dashboard
   - `/views/reports/surgeon-revenue.ejs` - Surgeon report
   - `/views/reports/medical-staff-participation.ejs` - Staff report
   - `/views/reports/clinic-share-breakdown.ejs` - Share breakdown

---

## Usage Examples

### Example 1: Get Surgeon Revenue for January 2024
```
GET /reports/surgeon-revenue?startDate=2024-01-01&endDate=2024-01-31
```

### Example 2: Get Specific Surgeon's Surgeries
```
GET /reports/surgeon-revenue?surgeonId=507f1f77bcf86cd799439011
```

### Example 3: Get Staff Participation for Q1 2024
```
GET /reports/medical-staff-participation?startDate=2024-01-01&endDate=2024-03-31
```

### Example 4: Get Allocation Method Clinic Share
```
GET /reports/clinic-share-breakdown?paymentMethod=allocation&startDate=2024-01-01&endDate=2024-12-31
```

---

## Notes

- All reports query only completed surgeries
- Surgeon revenue uses `financialSnapshot.surgeonRate` (captured at surgery time)
- Staff participation counts each surgery instance per staff member
- Clinic share calculations respect payment method and urgency
- Reports handle surgeries without actual end time (uses scheduled end or estimates)
- Results are sorted by highest values first (revenue, participation count)

---

## Future Enhancements

Possible extensions:
1. Export to CSV/PDF functionality
2. Chart visualizations (graphs, pie charts)
3. Recurring report scheduling
4. Email notifications
5. Drill-down analysis by date, room, or specialty
6. YoY (Year-over-Year) comparisons
7. Performance metrics and KPIs
8. Staff utilization analysis
9. Revenue forecasting
10. Anomaly detection for unusual patterns
