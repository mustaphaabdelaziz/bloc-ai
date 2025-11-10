# 🧪 Testing Guide: Verify Code Generation Fix

## Quick Test (2 minutes)

### Step 1: Restart Server
```bash
# Stop current server (Ctrl+C if running)
# Then restart:
npm start
```

Expected output:
```
[mongodb connected successfully]
Server is running on port 3000
```

### Step 2: Create First Function
1. Open browser: `http://localhost:3000/functions`
2. Click "Add Function" button
3. See modal with auto-code: `FUN-0001`
4. Enter name: `Surgeon`
5. Click "Add Function"

Expected result:
```
✅ Function appears in table with badge: [FUN-0001]
✅ Server console shows: [Function Model] Generated code: FUN-0001
✅ No errors in browser console
```

### Step 3: Create Second Function
1. Click "Add Function" button
2. See modal with auto-code: `FUN-0002`
3. Enter name: `Anesthesiologist`
4. Click "Add Function"

Expected result:
```
✅ Second function appears with code: [FUN-0002]
✅ Server console shows: [Function Model] Generated code: FUN-0002
✅ Table shows both functions
```

### Step 4: Verify Database
```javascript
// In MongoDB shell or compass
db.functionspecialties.find().pretty()

// Should show:
[
  {
    _id: ObjectId(...),
    code: "FUN-0001",
    name: "Surgeon",
    createdAt: ISODate(...),
    updatedAt: ISODate(...)
  },
  {
    _id: ObjectId(...),
    code: "FUN-0002",
    name: "Anesthesiologist",
    createdAt: ISODate(...),
    updatedAt: ISODate(...)
  }
]
```

## Full Test Suite (5 minutes)

### Test 1: Create Operations
- [ ] Create function 1 → Code: FUN-0001
- [ ] Create function 2 → Code: FUN-0002
- [ ] Create function 3 → Code: FUN-0003
- [ ] Verify sequential numbering works

### Test 2: Read Operations
- [ ] Open /functions page
- [ ] All functions display in table
- [ ] Codes show as badges
- [ ] Descriptions display correctly
- [ ] Creation dates show

### Test 3: Update Operations
- [ ] Click Edit on any function
- [ ] Modal opens with code (read-only)
- [ ] Change function name
- [ ] Click Update
- [ ] Code remains unchanged

### Test 4: Delete Operations
- [ ] Click Delete on any function
- [ ] Confirmation dialog appears
- [ ] Click confirm
- [ ] Function removed from table
- [ ] Next new function doesn't reuse deleted code

### Test 5: API Endpoints
```bash
# Test next code preview
curl http://localhost:3000/functions/api/next-code

# Expected: { "code": "FUN-XXXX" }

# Test get by ID
curl http://localhost:3000/functions/api/123abc

# Expected: { "_id": "123abc", "code": "FUN-0001", ... }

# Test get by code
curl http://localhost:3000/functions/api/code/FUN-0001

# Expected: { "_id": "...", "code": "FUN-0001", ... }
```

### Test 6: Error Scenarios
- [ ] Try creating function without name → Error shown
- [ ] Try manual code entry → Code field disabled
- [ ] Browser refresh → Data persists
- [ ] Page reload → Functions still there

### Test 7: Edge Cases
- [ ] Create many functions (10+)
- [ ] Verify codes are sequential
- [ ] Check no duplicates in database
- [ ] Edit multiple functions
- [ ] Delete and recreate functions

## Server Logs to Verify

### Good Logs
```
[Function Model] Generated code: FUN-0001
[Function Model] Generated code: FUN-0002
```

### Bad Logs (Issues)
```
Error generating code with prefix FUN
Path `code` is required
ValidationError
```

If you see bad logs:
1. Check MongoDB is running
2. Verify connection string
3. Check models are loading properly
4. Review error details

## Debugging Commands

### Check Model Loading
```javascript
// In Node REPL
const Function = require('./models/Function');
console.log(Function);  // Should show the model
```

### Test Code Generator
```javascript
// In Node REPL
const { generateFunctionCode } = require('./utils/codeGenerator');
generateFunctionCode().then(code => {
  console.log('Generated:', code);
});
```

### Check Database Contents
```bash
# MongoDB shell
use clinique_db
db.functionspecialties.find()
db.functionspecialties.count()
db.functionspecialties.deleteMany({})  # Clean up if needed
```

## Success Criteria

All tests pass when:

| Test | Status | Indicator |
|------|--------|-----------|
| Code generates | ✅ | `[Function Model] Generated code: FUN-XXXX` in logs |
| Sequential | ✅ | FUN-0001, FUN-0002, FUN-0003, etc. |
| Unique | ✅ | No duplicate codes in database |
| Persists | ✅ | Data survives page refresh |
| API works | ✅ | Endpoints return correct data |
| No errors | ✅ | Browser console clean |
| No errors | ✅ | Server console clean |
| CRUD works | ✅ | Create, Read, Update, Delete all work |

## Troubleshooting

### Issue: "code is required" error
**Solution**: 
- Restart server (`npm start`)
- Clear browser cache
- Check MongoDB is running

### Issue: Code not generating
**Solution**:
- Check server logs for errors
- Verify function name is provided
- Check MongoDB connection
- Review BUG_FIX_REPORT.md

### Issue: Codes not sequential
**Solution**:
- Check database for duplicate codes
- Clear database: `db.functionspecialties.deleteMany({})`
- Test again

### Issue: Can't create functions
**Solution**:
- Check server is running
- Check no validation errors
- Try creating with just name, no description
- Check browser console for AJAX errors

## What to Check

1. **Server Console**
   ```
   ✅ Should see: "[Function Model] Generated code: FUN-XXXX"
   ❌ Should NOT see: "Error", "ValidationError", "code is required"
   ```

2. **Browser Console**
   ```
   ✅ Should be clean
   ❌ Should NOT see: Network errors, AJAX errors, validation errors
   ```

3. **Database**
   ```
   ✅ All functions should have codes
   ❌ No functions should have null/undefined code
   ```

4. **UI**
   ```
   ✅ Codes show as badges
   ✅ Success messages appear
   ✅ No validation errors
   ```

## Quick Health Check

Run this to verify everything:

```bash
# 1. Check server is running
curl http://localhost:3000/functions

# 2. Check database
mongosh
  use clinique_db
  db.functionspecialties.findOne()

# 3. Test code generator
npm test  # (if tests are set up)

# 4. Browser test
# Navigate to http://localhost:3000/functions
# Create a function
# Verify code generates
```

## Results

When all tests pass:
```
✅ Circular dependency FIXED
✅ Code generation WORKING
✅ Functions CREATING with codes
✅ Database STORING correctly
✅ API RESPONDING properly
✅ UI DISPLAYING correctly
✅ NO ERRORS in console
✅ PRODUCTION READY
```

---

**Test Time**: ~5 minutes  
**Difficulty**: Easy  
**Prerequisites**: Server running, MongoDB running  
**Expected Result**: All functions create with auto-generated codes

If all checks pass ✅, your system is ready!
