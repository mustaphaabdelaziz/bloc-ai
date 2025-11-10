# Quick Reference: Auto-Generated Function Codes

## 🎯 What Was Implemented

An automatic code generation system for functions in the format **FUN-0001**, **FUN-0002**, etc.

---

## 📁 Files Created/Modified

| File | Action | Purpose |
|------|--------|---------|
| `utils/codeGenerator.js` | **NEW** | Code generation logic for all entities |
| `models/Function.js` | **MODIFIED** | Added auto-generation pre-save hook |
| `controllers/function.controller.js` | **NEW** | CRUD operations with auto-codes |
| `routes/functions.routes.js` | **MODIFIED** | API endpoints for functions |
| `views/functions/index.ejs` | **MODIFIED** | UI for managing functions with codes |

---

## 🚀 How to Use

### Create a Function
1. Navigate to `http://localhost:3000/functions` (or your app URL)
2. Click **"Add Function"** button
3. See the auto-generated code preview (e.g., `FUN-0001`)
4. Enter function name and optional description
5. Click **"Add Function"** to save
6. Function is created with the auto-generated code

### View Functions
- All functions display with their auto-generated codes as badges
- Shows creation date and allows edit/delete operations

### Edit a Function
1. Click **"Edit"** on any function
2. Code is shown but cannot be changed (read-only)
3. Update name or description
4. Click **"Update Function"**

### Delete a Function
1. Click **"Delete"** on any function
2. Confirm the deletion
3. Function is removed from the system

---

## 🔧 API Endpoints

### Get Next Available Code
```
GET /functions/api/next-code
Returns: { "code": "FUN-0005" }
```

### Get Function by Code
```
GET /functions/api/code/FUN-0001
```

### Create Function
```
POST /functions
Body: { "name": "Surgeon", "description": "..." }
```

### Update Function
```
PUT /functions/:id
Body: { "name": "New Name", "description": "..." }
```

### Delete Function
```
DELETE /functions/:id
```

---

## 📊 Code Format

**Pattern**: `PREFIX-XXXX`
- **Prefix**: `FUN` (for functions)
- **Number**: 4-digit, zero-padded, auto-incremented

**Examples**:
- `FUN-0001` (first function)
- `FUN-0002` (second function)
- `FUN-0010` (tenth function)
- `FUN-0100` (hundredth function)

---

## 🎨 Future Extensions

The system is designed to support other entities:

```javascript
// Add to codeGenerator.js:
async function generateNewEntityCode() {
  return generateCode('NEW', 'NewEntityModel');
}
```

**Supported Prefixes**:
- `FUN` - Functions
- `MAT` - Materials
- `PAT` - Patients (MRN)
- `SUR` - Surgeons
- `SPE` - Specialties
- `PRE` - Prestations

---

## ✅ Features

- ✅ Automatic code generation on creation
- ✅ Unique code enforcement (database level)
- ✅ Predictable sequential numbering
- ✅ Zero-padded format (4 digits)
- ✅ Cannot be manually changed
- ✅ Code preview before saving
- ✅ Full CRUD operations
- ✅ RESTful API design
- ✅ Error handling and validation
- ✅ User-friendly interface

---

## 🧪 Testing Checklist

- [ ] Navigate to `/functions` page loads correctly
- [ ] Click "Add Function" - modal opens with auto-code
- [ ] Generate code button works (shows next sequential code)
- [ ] Create function with name - saves successfully
- [ ] Function appears in table with badge showing code
- [ ] Edit function - code field is read-only
- [ ] Update function - saves changes
- [ ] Delete function - shows confirmation, removes from table
- [ ] Browser refresh - functions persist in database
- [ ] API endpoints respond correctly

---

## 📝 Database Schema

```javascript
{
  _id: ObjectId,
  code: String,              // e.g., "FUN-0001" (unique)
  name: String,              // e.g., "Surgeon"
  description: String,       // Optional description
  createdAt: Date,          // Auto-generated
  updatedAt: Date           // Auto-updated
}
```

---

## 🔐 Security Notes

- Code field is automatically generated (prevents tampering)
- Code is unique at database level (prevents duplicates)
- User cannot manually set or edit codes
- All operations are authenticated (requires login)
- Delete operations require confirmation

---

## 📞 Troubleshooting

**Code not generating?**
- Ensure `utils/codeGenerator.js` is in the correct path
- Check MongoDB connection is working
- Verify `Function` model requires are correct

**Code generation too slow?**
- Add database index on `code` field for better performance
- Consider caching the latest number

**Duplicate codes appearing?**
- Clear the database and restart
- Run: `db.functionspecialties.updateMany({}, { $unset: { code: "" } })`

---

**Status**: ✅ Ready to Use  
**Last Updated**: November 4, 2025
