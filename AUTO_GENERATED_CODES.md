# Auto-Generated Function Code Implementation (FUN-XXXX)

## Overview
This implementation introduces an automatic code generation system for functions and other entities in the clinic management system. Codes are generated in the format `FUN-0001`, `FUN-0002`, etc.

## Components Created/Modified

### 1. **Code Generator Utility** (`utils/codeGenerator.js`)
- **Purpose**: Centralized module for generating auto-incremented codes
- **Key Functions**:
  - `generateCode(prefix, modelName)` - Generic code generator
  - `generateFunctionCode()` - Generates `FUN-XXXX` codes
  - `generateMaterialCode()` - Generates `MAT-XXXX` codes
  - `generatePatientMRN()` - Generates `PAT-XXXX` codes
  - `generateSurgeonCode()` - Generates `SUR-XXXX` codes
  - `generateSpecialtyCode()` - Generates `SPE-XXXX` codes
  - `generatePrestationCode()` - Generates `PRE-XXXX` codes

**Features**:
- Queries the database for the latest code with the prefix
- Increments the number portion
- Pads with leading zeros (4 digits)
- Error handling and logging

### 2. **Function Model** (`models/Function.js`) - MODIFIED
**Changes**:
- Added `code` field with unique constraint and sparse index
- Added `createdAt` and `updatedAt` timestamps
- Added pre-save hook that auto-generates code if not provided

```javascript
FunctionSpecialtySchema.pre("save", async function (next) {
  if (!this.code) {
    this.code = await generateFunctionCode();
  }
  this.updatedAt = new Date();
  next();
});
```

### 3. **Function Controller** (`controllers/function.controller.js`) - NEW
**Endpoints**:
- `GET /functions` - List all functions
- `POST /functions` - Create new function (code auto-generated)
- `GET /functions/api/:id` - Get function by ID
- `GET /functions/api/code/:code` - Get function by code
- `GET /functions/api/next-code` - Preview next code to be generated
- `PUT /functions/:id` - Update function
- `DELETE /functions/:id` - Delete function

### 4. **Function Routes** (`routes/functions.routes.js`) - UPDATED
- Integrated controller methods
- Added API endpoints for AJAX operations
- Added validation and error handling

### 5. **Function View** (`views/functions/index.ejs`) - UPDATED
**Features**:
- Table display with auto-generated codes shown as badges
- Add Function modal with auto-code preview
- Edit Function modal (code is read-only)
- Delete functionality with confirmation
- Real-time code generation preview
- Improved UX with proper form handling

## How It Works

### Creating a Function
1. User clicks "Add Function" button
2. Modal opens and automatically generates a preview code (e.g., `FUN-0001`)
3. User enters function name and optional description
4. On save, the code is saved to the database
5. If a code already exists with that name, it won't generate a duplicate

### Code Generation Logic
```
1. Query the database for functions with matching prefix (FUN-)
2. Sort by code in descending order
3. Extract the numeric portion from the latest code
4. Increment by 1
5. Pad to 4 digits with leading zeros
6. Return formatted code: FUN-XXXX
```

### Example Sequence
- First function: `FUN-0001`
- Second function: `FUN-0002`
- Tenth function: `FUN-0010`
- Hundredth function: `FUN-0100`
- Thousandth function: `FUN-1000`

## Database Schema Updates

### Function Model
```javascript
{
  code: String (unique, auto-generated) // e.g., "FUN-0001"
  name: String (required),
  description: String,
  createdAt: Date (auto-timestamp),
  updatedAt: Date (auto-timestamp)
}
```

## API Usage Examples

### Get Next Code (for preview)
```bash
GET /functions/api/next-code
Response: { "code": "FUN-0005" }
```

### Create Function
```bash
POST /functions
Body: {
  "name": "Surgeon",
  "description": "Primary surgical specialist"
}
Response: Redirect to /functions with flash message
```

### Get Function by Code
```bash
GET /functions/api/code/FUN-0001
Response: {
  "_id": "...",
  "code": "FUN-0001",
  "name": "Surgeon",
  "description": "...",
  "createdAt": "...",
  "updatedAt": "..."
}
```

### Update Function
```bash
PUT /functions/:id
Body: {
  "name": "Updated Name",
  "description": "Updated description"
}
```

### Delete Function
```bash
DELETE /functions/:id
```

## Frontend Features

### Auto-Code Generation
- Code preview shows before creation
- Refresh button allows manual preview regeneration
- Code is automatically assigned on save

### Form Validation
- Function name is required
- Code cannot be manually entered (auto-only)
- Description is optional

### User Feedback
- Flash messages for success/error
- Confirmation dialogs for deletions
- Real-time modal interactions

## Error Handling
- Duplicate code prevention (unique constraint)
- Missing required fields validation
- Database operation error handling
- User-friendly error messages

## Extensibility
The code generator is designed to be easily extended for other entities:
```javascript
// For future entities, just add:
async function generateNewEntityCode() {
  return generateCode('ENT', 'EntityModel');
}
```

## Best Practices Implemented
1. ✅ Centralized code generation logic
2. ✅ Database-level uniqueness enforcement
3. ✅ Pre-save hooks for automatic assignment
4. ✅ RESTful API design
5. ✅ Proper error handling and validation
6. ✅ Flash messages for user feedback
7. ✅ Secure deletion with confirmation
8. ✅ Read-only code field on edit
9. ✅ Timestamps for audit trail

## Migration Notes
If you have existing functions without codes:
```javascript
// Run this in your database to backfill codes:
db.functionspecialties.find({ code: { $exists: false } }).forEach(doc => {
  // Code will be auto-generated on next save
  db.functionspecialties.updateOne({ _id: doc._id }, { $set: { code: null } });
});
```

Then trigger the pre-save hook by updating each document through the application.

## Testing
You can test the functionality by:
1. Navigate to `/functions`
2. Click "Add Function"
3. Notice the auto-generated code preview
4. Enter a function name (e.g., "Surgeon")
5. Click "Add Function"
6. Function is created with auto-generated code
7. Edit/Delete functions as needed

---
**Status**: ✅ Complete and Ready for Use
**Format**: `FUN-0001`, `FUN-0002`, etc.
