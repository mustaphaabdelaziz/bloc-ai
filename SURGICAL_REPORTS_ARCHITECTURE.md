# Surgical Reports - Architecture & Flow Diagrams

## 1. System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    REPORTS DASHBOARD                        │
│                   /reports (GET)                            │
│        Reports Dashboard with Quick Access Cards            │
└────────────┬────────────────────────────────────────────────┘
             │
    ┌────────┴────────┬──────────────────────┬────────────────┐
    │                 │                      │                │
    ▼                 ▼                      ▼                ▼
 [Report 1]      [Report 2]             [Report 3]       [API Endpoint]
SURGEON         MEDICAL STAFF         CLINIC SHARE       SUMMARY STATS
REVENUE         PARTICIPATION         BREAKDOWN
```

---

## 2. Data Flow - Surgeon Revenue Report

```
USER REQUEST
    │
    ▼
GET /reports/surgeon-revenue?startDate=X&endDate=Y&surgeonId=Z
    │
    ▼
┌─────────────────────────────────┐
│  Controller: getSurgeonRevenue  │
│         (Build Filters)          │
└────────────┬────────────────────┘
             │
             ▼
        ┌─────────────────────────────────────────┐
        │ Query Surgery Collection                │
        │ - Match: status = "completed"           │
        │ - Match: scheduledDate in range         │
        │ - Match: primarySurgeon = surgeonId     │
        │ - Populate: surgeon, procedure data     │
        └────────────┬────────────────────────────┘
                     │
                     ▼
            ┌──────────────────────┐
            │ Aggregate by Surgeon │
            │ - Group by surgeon ID│
            │ - SUM surgeon rates  │
            │ - COUNT surgeries    │
            └────────────┬─────────┘
                         │
                         ▼
                ┌─────────────────────┐
                │ Sort by Total Amt   │
                │ (Descending)        │
                └────────────┬────────┘
                             │
                             ▼
                    ┌────────────────────┐
                    │ Render View        │
                    │ surgeon-revenue.ejs│
                    └────────────┬───────┘
                                 │
                                 ▼
                        Display to User
```

---

## 3. Data Flow - Medical Staff Participation Report

```
USER REQUEST
    │
    ▼
GET /reports/medical-staff-participation?startDate=X&endDate=Y
    │
    ▼
┌─────────────────────────────────────┐
│  Controller: getMedicalStaffPartic   │
│       (Build Filters)                │
└────────────┬────────────────────────┘
             │
             ▼
        ┌──────────────────────────────────┐
        │ Query Surgery Collection          │
        │ - Match: status = "completed"    │
        │ - Match: scheduledDate in range  │
        │ - Populate: anesthesiologist     │
        │ - Populate: additionalStaff      │
        └────────────┬─────────────────────┘
                     │
                     ▼
       ┌──────────────────────────────────┐
       │ Extract Staff from Each Surgery  │
       │ ├─ anesthesiologist             │
       │ └─ additionalStaff (array)      │
       └────────────┬─────────────────────┘
                    │
                    ▼
         ┌────────────────────────────────┐
         │ Aggregate by Staff Member      │
         │ - Group by staff ID            │
         │ - COUNT surgeries              │
         │ - Collect unique ROLES         │
         └────────────┬───────────────────┘
                      │
                      ▼
             ┌─────────────────────────┐
             │ Sort by Surgery Count   │
             │ (Descending)            │
             └────────────┬────────────┘
                          │
                          ▼
                ┌─────────────────────────────┐
                │ Render View                 │
                │ staff-participation.ejs     │
                └────────────┬────────────────┘
                             │
                             ▼
                    Display to User
```

---

## 4. Data Flow - Clinic Share Breakdown Report

```
USER REQUEST
    │
    ▼
GET /reports/clinic-share-breakdown?method=allocation|percentage
    │
    ▼
┌─────────────────────────────────────────┐
│  Controller: getClinicShareBreakdown    │
│        (Build Filters)                  │
└────────────┬────────────────────────────┘
             │
             ▼
        ┌────────────────────────────────┐
        │ Query Surgery Collection        │
        │ - Match: status = "completed"  │
        │ - Match: scheduledDate range   │
        │ - Filter by payment method     │
        │ - Populate surgeon, procedure  │
        └────────────┬───────────────────┘
                     │
        ┌────────────┴────────────┐
        │                         │
        ▼                         ▼
   ┌──────────────────┐  ┌──────────────────┐
   │ Allocation       │  │ Percentage       │
   │ Method Surgeries │  │ Method Surgeries │
   └────────┬─────────┘  └────────┬─────────┘
            │                     │
            ▼                     ▼
   ┌──────────────────────┐ ┌──────────────────────┐
   │ ALLOCATION CALC:     │ │ PERCENTAGE CALC:     │
   │ ┌────────────────┐   │ │ ┌────────────────┐   │
   │ │ base = rate ×  │   │ │ │ base = price × │   │
   │ │   hours        │   │ │ │   clinic %     │   │
   │ ├────────────────┤   │ │ ├────────────────┤   │
   │ │ if exceeded:   │   │ │ │ if exceeded:   │   │
   │ │  + fee × units │   │ │ │  + fee × units │   │
   │ ├────────────────┤   │ │ ├────────────────┤   │
   │ │ + personnel    │   │ │ │                    │
   │ ├────────────────┤   │ │ ├────────────────┤   │
   │ │ × urgency      │   │ │ │ × urgency      │   │
   │ │   multiplier   │   │ │ │   multiplier   │   │
   │ └────────────────┘   │ │ └────────────────┘   │
   └────────┬─────────────┘ └────────┬──────────────┘
            │                        │
            ▼                        ▼
   ┌──────────────────────┐ ┌──────────────────────┐
   │ ALLOCATION TOTALS:   │ │ PERCENTAGE TOTALS:   │
   │ - Clinic Share       │ │ - Clinic Share       │
   │ - Surgery Count      │ │ - Surgeon Rate       │
   └────────┬─────────────┘ └────────┬──────────────┘
            │                        │
            └────────────┬───────────┘
                         │
                         ▼
            ┌──────────────────────────┐
            │ Combine Both Methods     │
            │ - Calculate grand total  │
            │ - Sort surgeries        │
            │ - Prepare display data  │
            └────────────┬─────────────┘
                         │
                         ▼
                ┌─────────────────────────┐
                │ Render View with Tabs   │
                │ clinic-share.ejs        │
                │ ├─ Allocation Tab       │
                │ └─ Percentage Tab       │
                └────────────┬────────────┘
                             │
                             ▼
                    Display to User
```

---

## 5. Clinic Share Calculation Details

### Allocation Method Formula
```
┌─────────────────────────────────────────────────────────┐
│              ALLOCATION METHOD FORMULA                  │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Step 1: Get Config (PaymentConfig)                    │
│  ├─ allocationRate (e.g., 10,000 DZD/hour)           │
│  ├─ durationUnit (e.g., 60 minutes)                  │
│  ├─ exceededFeePerUnit (e.g., 2,000 DZD)           │
│  └─ personnelRate (e.g., 3,000 DZD)                │
│                                                         │
│  Step 2: Calculate Base Fee                            │
│  ├─ actualDurationHours = actualDurationMinutes / 60 │
│  └─ baseFee = allocationRate × actualDurationHours   │
│                                                         │
│  Step 3: Calculate Exceeded Duration Fee               │
│  ├─ IF actualDuration > scheduledDuration:           │
│  │  ├─ exceededMinutes = actual - scheduled          │
│  │  ├─ exceededUnits = CEIL(exceededMinutes / unit)  │
│  │  └─ exceededFee = exceededFeePerUnit × units      │
│  └─ ELSE exceededFee = 0                             │
│                                                         │
│  Step 4: Add Personnel Fee                            │
│  └─ subtotal = baseFee + exceededFee + personnelRate  │
│                                                         │
│  Step 5: Apply Urgency Multiplier                     │
│  ├─ IF urgency = elective: multiplier = 1.0         │
│  ├─ IF urgency = urgent: multiplier = 1.20           │
│  ├─ IF urgency = emergency: multiplier = 1.35        │
│  ├─ IF urgency = life-threatening: multiplier = 1.50 │
│  └─ clinicShare = ROUND(subtotal × multiplier, 2)   │
│                                                         │
│  RESULT: Clinic Share (only clinic's portion)         │
│                                                         │
└─────────────────────────────────────────────────────────┘

Example:
  Config: rate=10k, unit=60min, exceeded=2k, personnel=1k
  Surgery: 135 min actual, 120 min scheduled, urgent
  
  Base:        10,000 × (135/60) = 22,500
  Exceeded:    2,000 × CEIL(15/60) = 2,000
  Personnel:   1,000
  Subtotal:    25,500
  Urgent x1.20: 30,600 DZD ← CLINIC SHARE
```

### Percentage Method Formula
```
┌─────────────────────────────────────────────────────────┐
│               PERCENTAGE METHOD FORMULA                 │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Step 1: Get Config (PaymentConfig)                    │
│  ├─ defaultClinicRate (e.g., 0.30 = 30%)            │
│  ├─ durationUnit (e.g., 30 minutes)                  │
│  ├─ exceededFeePerUnit (e.g., 2,000 DZD)           │
│  └─ procedurePrice (from surgery financial snapshot) │
│                                                         │
│  Step 2: Calculate Base Clinic Share                   │
│  └─ baseShare = procedurePrice × defaultClinicRate   │
│                                                         │
│  Step 3: Calculate Exceeded Duration Fee               │
│  ├─ IF actualDuration > scheduledDuration:           │
│  │  ├─ exceededMinutes = actual - scheduled          │
│  │  ├─ exceededUnits = CEIL(exceededMinutes / unit)  │
│  │  └─ exceededFee = exceededFeePerUnit × units      │
│  └─ ELSE exceededFee = 0                             │
│                                                         │
│  Step 4: Apply Urgency Multiplier                     │
│  ├─ IF urgency = elective: multiplier = 1.0         │
│  ├─ IF urgency = urgent: multiplier = 1.20           │
│  ├─ IF urgency = emergency: multiplier = 1.35        │
│  ├─ IF urgency = life-threatening: multiplier = 1.50 │
│  └─ subtotal = baseShare + exceededFee               │
│     clinicShare = ROUND(subtotal × multiplier, 2)   │
│                                                         │
│  RESULT: Clinic Share (percentage-based)              │
│                                                         │
└─────────────────────────────────────────────────────────┘

Example:
  Config: rate=30%, unit=30min, exceeded=2k
  Surgery: procedure=100k, 135 min actual, 120 min scheduled
  
  Base:        100,000 × 0.30 = 30,000
  Exceeded:    2,000 × CEIL(15/30) = 4,000
  Subtotal:    34,000
  Normal x1.0: 34,000 DZD ← CLINIC SHARE
  Surgeon:     70,000 DZD (separate, from contract)
```

---

## 6. Database Query Flow

```
┌──────────────────────────────────────────────────────┐
│            MONGODB QUERY STRUCTURE                   │
└──────────────────────────────────────────────────────┘

1. FIND surgeries matching:
   ├─ status: "completed"
   ├─ operatingRoom.scheduledDate: {$gte: startDate, $lte: endDate}
   ├─ surgicalTeam.primarySurgeon: surgeonId (if filtered)
   └─ financialSnapshot.surgeonContractType: method (if filtered)

2. POPULATE related data:
   ├─ surgicalTeam.primarySurgeon (Surgeon)
   ├─ surgicalTeam.anesthesiologist (MedicalStaff)
   ├─ surgicalTeam.additionalStaff.staff (MedicalStaff)
   ├─ preOperative.plannedProcedure (Prestation)
   └─ (other references as needed)

3. SORT by:
   └─ operatingRoom.scheduledDate: -1 (newest first)

4. APPLICATION-LEVEL PROCESSING:
   ├─ Loop through results
   ├─ Aggregate/group data
   ├─ Perform calculations
   └─ Format for display
```

---

## 7. Route Hierarchy

```
/reports (Application Entry Point)
│
├── GET / (dashboard)
│   │   Dashboard with filters and quick stats
│   │   
│   └── Templates:
│       └── views/reports/dashboard.ejs
│
├── GET /surgeon-revenue (getSurgeonRevenueSummary)
│   │   Queries: startDate, endDate, surgeonId, specialtyId
│   │   Returns: Surgeon total amounts with details
│   │   
│   └── Templates:
│       └── views/reports/surgeon-revenue.ejs
│
├── GET /medical-staff-participation (getMedicalStaffParticipation)
│   │   Queries: startDate, endDate, staffId, functionId
│   │   Returns: Staff participation count with roles
│   │   
│   └── Templates:
│       └── views/reports/medical-staff-participation.ejs
│
├── GET /clinic-share-breakdown (getClinicShareBreakdown)
│   │   Queries: startDate, endDate, surgeonId, paymentMethod
│   │   Returns: Clinic share by method with calculations
│   │   
│   └── Templates:
│       └── views/reports/clinic-share-breakdown.ejs
│           ├── Allocation Tab
│           └── Percentage Tab
│
└── GET /api/summary-statistics (getSummaryStatistics)
    │   Queries: startDate, endDate
    │   Returns: JSON with quick stats
    │   
    └── Response:
        {
          success: true,
          data: {
            totalSurgeries,
            totalClinicShare,
            allocationClinicShare,
            percentageClinicShare,
            uniqueSurgeons,
            uniqueStaff
          }
        }
```

---

## 8. Data Model Relationships

```
SURGERY
├─ surgicalTeam
│  ├─ primarySurgeon → SURGEON
│  │                   ├─ code
│  │                   ├─ firstName, lastName
│  │                   ├─ specialties → SPECIALTY
│  │                   └─ contractType
│  │
│  ├─ anesthesiologist → MEDICAL_STAFF
│  │                     ├─ employeeId
│  │                     ├─ firstName, lastName
│  │                     └─ functions → FUNCTION
│  │
│  └─ additionalStaff[] → MEDICAL_STAFF
│                         ├─ role
│                         └─ (same as above)
│
├─ financialSnapshot
│  ├─ surgeonContractType (allocation|percentage)
│  ├─ surgeonRate ← Used for revenue report
│  └─ procedurePrice ← Used for percentage calculation
│
├─ operatingRoom
│  ├─ room → OPERATING_ROOM
│  ├─ scheduledDate ← Used for filtering
│  ├─ scheduledStartTime
│  └─ scheduledEndTime
│
├─ intraOperative
│  ├─ actualStartTime ← Used for duration calc
│  └─ actualEndTime ← Used for duration calc
│
└─ preOperative
   └─ urgency ← Used for urgency multiplier
```

---

## 9. View Rendering Flow

```
┌─────────────────────────────────┐
│  Controller Prepares Data       │
├─────────────────────────────────┤
│ - Aggregated results            │
│ - Filter options (surgeons...)  │
│ - Current filter values         │
│ - Summary statistics            │
└────────────┬────────────────────┘
             │
             ▼
┌─────────────────────────────────┐
│  res.render('reports/...')      │
│  Passes data object to EJS      │
├─────────────────────────────────┤
│ {                               │
│   summary/participation/breakdown│
│   surgeons: [],                 │
│   specialties: [],              │
│   staff: [],                    │
│   filters: {...},               │
│   totals: {...}                 │
│ }                               │
└────────────┬────────────────────┘
             │
             ▼
┌─────────────────────────────────┐
│  EJS Template Processing        │
├─────────────────────────────────┤
│ 1. Loop through data            │
│ 2. Apply filters to dropdowns   │
│ 3. Format currency amounts      │
│ 4. Generate HTML tables         │
│ 5. Add expandable rows          │
│ 6. Embed JavaScript handlers    │
└────────────┬────────────────────┘
             │
             ▼
┌─────────────────────────────────┐
│  Browser Receives HTML          │
├─────────────────────────────────┤
│ - Render page with data         │
│ - Setup event handlers          │
│ - Ready for user interaction    │
└────────────┬────────────────────┘
             │
             ▼
┌─────────────────────────────────┐
│  User Interaction               │
├─────────────────────────────────┤
│ - Click to expand rows          │
│ - Change filters                │
│ - Submit form (loop back)       │
└─────────────────────────────────┘
```

---

## 10. Summary - Complete Request-to-Response Cycle

```
USER SELECTS REPORT
    │
    ├─→ Choose date range
    ├─→ Choose filters (optional)
    └─→ Click "Generate"
    │
    ▼
HTTP GET /reports/surgeon-revenue?filters...
    │
    ▼
EXPRESS ROUTER
    │
    ├─→ ensureAuthenticated (middleware)
    └─→ getSurgeonRevenueSummary() (controller)
    │
    ▼
MONGODB QUERY
    │
    ├─→ Find surgeries matching criteria
    ├─→ Populate references
    └─→ Return array to controller
    │
    ▼
CONTROLLER PROCESSING
    │
    ├─→ Group by surgeon
    ├─→ Sum amounts
    ├─→ Sort results
    └─→ Prepare summary data
    │
    ▼
EJS TEMPLATE RENDERING
    │
    ├─→ Generate HTML table
    ├─→ Format currency
    ├─→ Add JavaScript handlers
    └─→ Send to browser
    │
    ▼
BROWSER DISPLAY
    │
    ├─→ Render with Bootstrap styling
    ├─→ Show summary cards
    ├─→ Display data table
    └─→ Ready for interaction
    │
    ▼
USER VIEWS RESULTS
    ├─→ Can expand details
    ├─→ Can change filters
    └─→ Can run new report
```

---

This architecture ensures:
✅ Clean separation of concerns (Controller/View/Model)
✅ Efficient database queries
✅ Accurate financial calculations
✅ Responsive, user-friendly interface
✅ Security through authentication middleware
✅ Performance through proper indexing and aggregation
