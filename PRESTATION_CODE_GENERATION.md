# Prestation Code Generation System

## Overview
The prestation code generation system automatically generates unique codes for each prestation based on the specialty selection. The format follows the pattern: `CO-[SPECIALTY_CODE]-XXXX`

## Code Format
- **Format:** `CO-[3-LETTER-SPECIALTY-CODE]-[4-DIGIT-NUMBER]`
- **Examples:**
  - Orthopédie (ORT): `CO-ORT-0001`, `CO-ORT-0002`, etc.
  - Neurologie (NRO): `CO-NRO-0001`, `CO-NRO-0002`, etc.
  - Cardiologie (CAR): `CO-CAR-0001`, etc.

## Implementation Details

### 1. Controller Function (`controllers/prestation.controller.js`)
- `generatePrestationCode(specialtyId)` - Generates the next code for a specialty
  - Retrieves specialty by ID
  - Extracts 3-letter code from specialty code
  - Finds the highest existing number for that specialty
  - Increments and formats with leading zeros
  - Returns the formatted code

- `generateCode()` - Express route handler for API endpoint
  - Receives specialtyId via POST request
  - Returns JSON response with generated code

### 2. Route (`routes/prestation.routes.js`)
- New endpoint: `POST /prestations/generate-code`
- Requires authentication
- Calls the `generateCode` controller function

### 3. Frontend - new.ejs
- **Code field:** 
  - Made read-only (readonly attribute)
  - Auto-populated via JavaScript when specialty is selected
  
- **Specialty field:**
  - Given ID: `new-specialty`
  - Moved to top position for logical flow
  - Added change event listener

- **JavaScript Logic:**
  - Listens for specialty selection change
  - Sends POST request to `/prestations/generate-code`
  - Receives generated code from server
  - Updates the code field automatically

### 4. Frontend - edit.ejs
- **Code field:**
  - Made read-only (readonly attribute)
  - Displays existing code (cannot be changed)
  - Populated from data attribute when modal opens

- **Specialty field:**
  - Moved to top position to match new.ejs
  - Remains editable for reference (but code won't auto-update on edit)

### 5. Database Query
- Uses MongoDB regex to find existing prestations with the same specialty code
- Sorts by code descending to get the latest one
- Parses the number and increments for the next code

## Workflow

### Creating a New Prestation:
1. User opens the "Add New Prestation" modal
2. User selects a specialty from dropdown
3. JavaScript triggers an API call to generate code
4. Server returns the next available code
5. Code field is auto-populated with the generated code
6. User fills in remaining fields and submits
7. Controller creates prestation with the pre-generated code

### Editing an Existing Prestation:
1. User clicks edit button on a prestation row
2. Modal opens with all existing data
3. Code field displays the existing code (read-only)
4. Other fields can be edited
5. Submit saves changes (code cannot be changed)

## Error Handling
- If specialty is invalid, code generation returns null
- If MongoDB query fails, error is logged and null is returned
- Frontend displays error message if code generation fails
- API endpoint returns JSON error response on failure

## Data Requirements
- Specialty model must have a `code` field (e.g., "ORT", "NRO", "CAR")
- Prestation code field must be unique in database
- Specialty code should be at least 3 characters

## Notes
- The code is auto-generated server-side during creation (not just in UI)
- This prevents manual code entry errors
- Ensures code uniqueness per specialty
- Code format is consistent across all prestations
