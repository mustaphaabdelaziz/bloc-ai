# Visual Diagrams: Auto-Generated Function Codes

## 1. Code Generation Flow

```
┌─────────────────────────────────────────────────────────┐
│                 USER CREATES FUNCTION                   │
│                                                          │
│  1. Click "Add Function" button                         │
│  2. See modal with auto-generated code preview          │
│  3. Enter name and description                          │
│  4. Click "Add Function"                                │
└──────────────────────────┬──────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│              SUBMIT FORM TO BACKEND                     │
│                                                          │
│  POST /functions                                        │
│  {                                                      │
│    "name": "Surgeon",                                   │
│    "description": "..."                                 │
│  }                                                      │
│  (Note: Code NOT submitted, auto-generated server-side)│
└──────────────────────────┬──────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│           CONTROLLER CREATES DOCUMENT                   │
│                                                          │
│  const newFunction = new Function({                     │
│    name: req.body.name,                                 │
│    description: req.body.description                    │
│    // code NOT provided                                 │
│  });                                                    │
│  await newFunction.save();                              │
└──────────────────────────┬──────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│            PRE-SAVE HOOK TRIGGERED                      │
│                                                          │
│  FunctionSchema.pre("save", async function(next) {     │
│    if (!this.code) {                                    │
│      this.code = await generateFunctionCode();          │
│    }                                                    │
│    this.updatedAt = new Date();                         │
│    next();                                              │
│  });                                                    │
└──────────────────────────┬──────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│       CODE GENERATOR QUERIES DATABASE                   │
│                                                          │
│  1. Find all with code: /^FUN-\d+$/                     │
│  2. Sort by code descending                             │
│  3. Get latest (if exists)                              │
│  4. Extract number from latest code                     │
│  5. Increment by 1                                      │
│  6. Pad to 4 digits                                     │
│  7. Return: FUN-0001 or FUN-0002, etc.                 │
└──────────────────────────┬──────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│         CODE ASSIGNED TO DOCUMENT                       │
│                                                          │
│  {                                                      │
│    _id: ObjectId(...),                                  │
│    code: "FUN-0001",    ← AUTO-GENERATED                │
│    name: "Surgeon",                                     │
│    description: "...",                                  │
│    createdAt: Date,     ← AUTO-ADDED                    │
│    updatedAt: Date      ← AUTO-ADDED                    │
│  }                                                      │
└──────────────────────────┬──────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│          SAVED TO DATABASE                              │
│                                                          │
│  db.functionspecialties.insertOne({...})               │
│                                                          │
│  Success! Code: FUN-0001                                │
└──────────────────────────┬──────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│         REDIRECT TO LIST WITH MESSAGE                   │
│                                                          │
│  302 Redirect to /functions                             │
│  Flash: "Function created with code FUN-0001"           │
│                                                          │
│  Table now shows:                                       │
│  ┌──────────────────────────┐                           │
│  │ [FUN-0001] │ Surgeon │...│  ← Code as badge         │
│  └──────────────────────────┘                           │
└─────────────────────────────────────────────────────────┘
```

---

## 2. Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    USER BROWSER                             │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌─────────────────────────────┐                            │
│  │  /functions (View)          │  ← User sees functions     │
│  │  - Table with codes         │    with codes as badges    │
│  │  - Add/Edit/Delete modals   │                            │
│  └────────────┬────────────────┘                            │
│               │                                              │
└───────────────┼──────────────────────────────────────────────┘
                │
                │ HTTP Requests
                │ (POST, GET, PUT, DELETE)
                ▼
┌─────────────────────────────────────────────────────────────┐
│                  EXPRESS SERVER                             │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────────────────────────┐                       │
│  │  routes/functions.routes.js      │                       │
│  │  - GET  /functions               │                       │
│  │  - POST /functions               │                       │
│  │  - GET  /api/:id                 │                       │
│  │  - PUT  /functions/:id           │                       │
│  │  - DELETE /functions/:id         │                       │
│  └────────────┬─────────────────────┘                       │
│               │                                              │
│               ▼                                              │
│  ┌──────────────────────────────────┐                       │
│  │ controllers/function.controller  │                       │
│  │ - listFunctions()                │                       │
│  │ - createFunction()               │                       │
│  │ - getFunction()                  │                       │
│  │ - updateFunction()               │                       │
│  │ - deleteFunction()               │                       │
│  │ - getNextFunctionCode()          │                       │
│  └────────────┬─────────────────────┘                       │
│               │                                              │
│               ▼                                              │
│  ┌──────────────────────────────────┐                       │
│  │ utils/codeGenerator.js           │                       │
│  │ - generateCode(prefix, model)    │                       │
│  │ - generateFunctionCode()         │                       │
│  │ (Queries DB for latest code)     │                       │
│  └────────────┬─────────────────────┘                       │
│               │                                              │
└───────────────┼──────────────────────────────────────────────┘
                │
                │ MongoDB Queries
                │ (find, save, update, delete)
                ▼
┌─────────────────────────────────────────────────────────────┐
│                   MONGODB DATABASE                          │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  functionspecialties collection:                            │
│  ┌──────────────────────────────┐                           │
│  │ {                            │                           │
│  │   _id: ObjectId,             │                           │
│  │   code: "FUN-0001" (indexed) │  ← Auto-generated         │
│  │   name: "Surgeon",           │                           │
│  │   description: "...",        │                           │
│  │   createdAt: Date,           │                           │
│  │   updatedAt: Date            │                           │
│  │ }                            │                           │
│  └──────────────────────────────┘                           │
│                                                              │
│  Index: { code: 1, unique: true, sparse: true }             │
│  ↓ Ensures no duplicate codes                               │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 3. State Diagram

```
           ┌─────────────────────┐
           │   USER ON FUNCTIONS │
           │      PAGE           │
           └──────────┬──────────┘
                      │
            ┌─────────┴──────────┐
            │                    │
            ▼                    ▼
    ┌──────────────┐    ┌──────────────┐
    │ CLICK ADD    │    │ CLICK EDIT   │
    │ FUNCTION     │    │              │
    └──────┬───────┘    └──────┬───────┘
           │                   │
           ▼                   ▼
    ┌──────────────┐    ┌──────────────┐
    │ MODAL OPENS  │    │ MODAL OPENS  │
    │ CODE PREVIEW │    │ CODE DISPLAY │
    │ FUN-0001     │    │ (READ-ONLY)  │
    └──────┬───────┘    └──────┬───────┘
           │                   │
           ▼                   ▼
    ┌──────────────┐    ┌──────────────┐
    │ ENTER NAME   │    │ EDIT NAME/   │
    │ & DESC       │    │ DESCRIPTION  │
    └──────┬───────┘    └──────┬───────┘
           │                   │
           ▼                   ▼
    ┌──────────────┐    ┌──────────────┐
    │ SUBMIT FORM  │    │ SUBMIT FORM  │
    └──────┬───────┘    └──────┬───────┘
           │                   │
           ▼                   ▼
    ┌──────────────┐    ┌──────────────┐
    │ POST /       │    │ PUT /        │
    │ functions    │    │ functions/:id│
    └──────┬───────┘    └──────┬───────┘
           │                   │
           ▼                   ▼
    ┌──────────────┐    ┌──────────────┐
    │ CODE GENERATED   │ CODE UNCHANGED   │
    │ FUN-0001     │    │ (PRESERVED)  │
    └──────┬───────┘    └──────┬───────┘
           │                   │
           └─────────┬─────────┘
                     ▼
          ┌──────────────────┐
          │ SAVE TO DATABASE │
          └──────┬───────────┘
                 ▼
          ┌──────────────────┐
          │ REDIRECT TO LIST │
          │ SHOW SUCCESS MSG │
          └──────┬───────────┘
                 ▼
          ┌──────────────────┐
          │ UPDATE TABLE     │
          │ NEW BADGE SHOWS  │
          │ [FUN-0001]       │
          └──────────────────┘
```

---

## 4. Data Flow Diagram

```
Create New Function:

User Input
    ↓
    ├─ Name: "Surgeon"
    ├─ Description: "Primary specialist"
    └─ Code: (NOT PROVIDED)
        ↓
    Browser
        ↓
    Send Form Data
        ↓
    POST /functions
        ↓
    Express Router
        ↓
    Function Controller
        ├─ Validate input
        ├─ Create new document
        │   └─ code field: null (not provided)
        └─ Save to database
            ↓
        Pre-Save Hook Triggered
            ├─ Check: code exists?
            │   └─ No, generate it
            ├─ Query DB: "What's the latest FUN-?"
            │   └─ Returns: null (first function)
            ├─ Calculate next number: 1
            ├─ Pad to 4 digits: 0001
            ├─ Format code: "FUN-0001"
            ├─ Set: this.code = "FUN-0001"
            └─ Set: this.updatedAt = now
                ↓
            Document Ready for Save:
            {
              _id: ObjectId,
              code: "FUN-0001",  ← Generated
              name: "Surgeon",
              description: "...",
              createdAt: Date,    ← Auto
              updatedAt: Date     ← Auto
            }
                ↓
            MongoDB Insert
                ↓
            Success Response
                ↓
            Controller
                ├─ Create flash message
                └─ Redirect to /functions
                    ↓
                Browser
                    ├─ Reload page
                    └─ Display table with:
                        [FUN-0001] Surgeon ...
```

---

## 5. Database Index Strategy

```
┌──────────────────────────────────────────┐
│  functionspecialties Collection          │
├──────────────────────────────────────────┤
│                                          │
│  Indexes:                                │
│  ┌────────────────────────────────────┐  │
│  │ _id (default)                      │  │
│  │ ├─ Type: Primary                   │  │
│  │ └─ Auto-created by MongoDB         │  │
│  └────────────────────────────────────┘  │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │ code (unique, sparse)   ← OUR INDEX │  │
│  │ ├─ Type: Unique                    │  │
│  │ ├─ Sparse: true (allows null)      │  │
│  │ ├─ Used for:                       │  │
│  │ │  - Prevent duplicates            │  │
│  │ │  - Fast lookups: FUN-0001        │  │
│  │ │  - Pre-save query optimization   │  │
│  │ └─ Query: Sort by code DESC        │  │
│  └────────────────────────────────────┘  │
│                                          │
│  Benefits:                               │
│  ✓ No duplicate codes possible          │
│  ✓ Fast code lookups                    │
│  ✓ Efficient pre-save queries           │
│  ✓ Minimal storage overhead             │
│                                          │
└──────────────────────────────────────────┘
```

---

## 6. File Structure Diagram

```
bloc-ai/
│
├─ utils/
│  └─ codeGenerator.js                    [NEW]
│     ├─ generateCode(prefix, model)
│     ├─ generateFunctionCode()
│     ├─ generateMaterialCode()
│     ├─ generatePatientMRN()
│     ├─ generateSurgeonCode()
│     ├─ generateSpecialtyCode()
│     └─ generatePrestationCode()
│
├─ models/
│  └─ Function.js                         [MODIFIED]
│     ├─ code field (auto-generated)
│     ├─ name field
│     ├─ description field
│     ├─ createdAt timestamp
│     ├─ updatedAt timestamp
│     └─ pre-save hook
│
├─ controllers/
│  └─ function.controller.js              [NEW]
│     ├─ listFunctions()
│     ├─ createFunction()
│     ├─ getFunction()
│     ├─ updateFunction()
│     ├─ deleteFunction()
│     ├─ getNextFunctionCode()
│     └─ getFunctionByCode()
│
├─ routes/
│  └─ functions.routes.js                 [MODIFIED]
│     ├─ GET /functions
│     ├─ POST /functions
│     ├─ GET /functions/api/:id
│     ├─ GET /functions/api/code/:code
│     ├─ GET /functions/api/next-code
│     ├─ PUT /functions/:id
│     └─ DELETE /functions/:id
│
├─ views/
│  └─ functions/
│     └─ index.ejs                        [MODIFIED]
│        ├─ Table display with codes
│        ├─ Add Function modal
│        ├─ Edit Function modal
│        ├─ Delete confirmation
│        └─ JavaScript handlers
│
└─ Documentation/
   ├─ DOCUMENTATION_INDEX.md              [Navigation hub]
   ├─ QUICK_REFERENCE_CODES.md            [5-min quick start]
   ├─ AUTO_GENERATED_CODES.md             [Technical details]
   ├─ IMPLEMENTATION_SUMMARY.md           [Complete overview]
   ├─ MIGRATION_GUIDE_CODES.md            [Database migration]
   ├─ CODE_SNIPPETS_REFERENCE.md          [Code examples]
   ├─ COMPLETION_REPORT.md                [This report]
   └─ ARCHITECTURE_DIAGRAMS.md            [Diagrams]
```

---

## 7. API Request/Response Flow

```
┌──────────────────────────────────────────────────────────┐
│                CREATE FUNCTION                           │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  REQUEST:                                               │
│  ┌────────────────────────────────────────────────────┐ │
│  │ POST /functions                                    │ │
│  │ Content-Type: application/json                    │ │
│  │                                                   │ │
│  │ {                                                 │ │
│  │   "name": "Surgeon",                              │ │
│  │   "description": "Primary specialist"             │ │
│  │ }                                                 │ │
│  └────────────────────────────────────────────────────┘ │
│                          ↓                               │
│  PROCESSING:                                            │
│  ┌────────────────────────────────────────────────────┐ │
│  │ 1. Receive POST data                              │ │
│  │ 2. Validate input (name required)                │ │
│  │ 3. Create Function document                      │ │
│  │ 4. Trigger pre-save hook                         │ │
│  │ 5. Generate code: FUN-0001                       │ │
│  │ 6. Assign timestamps                             │ │
│  │ 7. Save to MongoDB                               │ │
│  │ 8. Return success response                       │ │
│  └────────────────────────────────────────────────────┘ │
│                          ↓                               │
│  RESPONSE:                                              │
│  ┌────────────────────────────────────────────────────┐ │
│  │ 302 Redirect to /functions                        │ │
│  │ Set-Cookie: messages = "Function created..."     │ │
│  │                                                   │ │
│  │ Flash Message (in session):                      │ │
│  │ "Function 'Surgeon' created successfully          │ │
│  │  with code FUN-0001"                             │ │
│  └────────────────────────────────────────────────────┘ │
│                          ↓                               │
│  CLIENT:                                                │
│  ┌────────────────────────────────────────────────────┐ │
│  │ 1. Follow redirect to /functions                 │ │
│  │ 2. Display flash message                         │ │
│  │ 3. Render table with new function                │ │
│  │    [FUN-0001] Surgeon ...                        │ │
│  └────────────────────────────────────────────────────┘ │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

---

## 8. Comparison: Before vs After

```
BEFORE (Manual Entry):
┌─────────────────────────────────────────────┐
│ User Manual Entry Form                      │
├─────────────────────────────────────────────┤
│ Code: [________]  ← User enters S-001       │
│ Name: [Surgeon  ]                           │
│ Desc: [        ]                            │
│                                             │
│ Issues:                                     │
│ ✗ User might enter duplicate code          │
│ ✗ User might enter invalid format          │
│ ✗ No consistency                            │
│ ✗ Manual data entry errors                  │
│ ✗ No timestamps                             │
│ ✗ Code can be changed anytime               │
└─────────────────────────────────────────────┘


AFTER (Auto-Generated):
┌─────────────────────────────────────────────┐
│ Intelligent Form with Auto-Code             │
├─────────────────────────────────────────────┤
│ Code: [FUN-0001] (disabled)                │
│        ↑ Auto-generated, can't change       │
│ Name: [Surgeon  ]                           │
│ Desc: [        ]                            │
│                                             │
│ Benefits:                                   │
│ ✓ No user data entry needed                 │
│ ✓ No duplicates possible                    │
│ ✓ Consistent format (FUN-XXXX)             │
│ ✓ Professional appearance                   │
│ ✓ Timestamps auto-added                     │
│ ✓ Code is read-only & immutable             │
│ ✓ Predictable numbering                     │
└─────────────────────────────────────────────┘
```

---

## 9. Scalability Roadmap

```
Current Stage (Phase 1):
Functions (FUN-0001 to FUN-9999)
├─ Single prefix system
├─ Supports up to 9,999 entities
└─ Sufficient for 5-10 years typical use

Phase 2 (Planned):
Apply to all entities:
├─ Materials (MAT-0001 to MAT-9999)
├─ Patients (PAT-0001 to PAT-9999)
├─ Surgeons (SUR-0001 to SUR-9999)
├─ Specialties (SPE-0001 to SPE-9999)
└─ Prestations (PRE-0001 to PRE-9999)

Phase 3 (Future):
Extend capacity if needed:
├─ 5-digit codes: FUNCT-00001
├─ 6-digit codes: FUNCTI-000001
└─ Alphanumeric: FUN-A0001

Each phase reuses same core logic!
```

---

**Visual diagrams complete!** These diagrams help understand the system's architecture, data flow, and implementation patterns.
