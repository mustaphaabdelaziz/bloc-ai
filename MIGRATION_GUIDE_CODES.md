# Database Migration Guide: Adding Auto-Generated Codes

## Overview
This guide helps you migrate existing functions to use auto-generated codes if you already have data in your database.

---

## Scenario 1: Fresh Database (Recommended)
If you're starting fresh, no migration is needed. The code generator will automatically assign codes starting from `FUN-0001`.

---

## Scenario 2: Existing Functions Without Codes

### Option A: Via MongoDB Shell

```javascript
// Connect to your MongoDB and run:
use clinique_db  // your database name

// Check existing functions without codes
db.functionspecialties.find({ code: { $exists: false } })

// Add code field to all functions without it
db.functionspecialties.updateMany(
  { code: { $exists: false } },
  { $set: { code: null } }
)

// Close MongoDB connection
// Then access the app - functions will auto-generate codes on next save
```

### Option B: Via MongoDB Compass

1. Open MongoDB Compass
2. Connect to your database
3. Select the `functionspecialties` collection
4. Add a filter: `{ code: { $exists: false } }`
5. Select all documents
6. Edit each one to add `code: null`
7. Save documents
8. Access the app - codes will auto-generate

### Option C: Via Application API

```bash
# Create a temporary route to trigger code generation for all functions:

// Add this to controllers/function.controller.js temporarily:
exports.migrateCodesForExisting = catchAsync(async (req, res) => {
  const functions = await Function.find({ code: { $exists: false } });
  let updated = 0;
  
  for (const func of functions) {
    func.code = await generateFunctionCode();
    await func.save();
    updated++;
  }
  
  res.json({ message: `${updated} functions migrated with codes` });
});

// Add to routes/functions.routes.js temporarily:
router.post('/api/migrate', functionController.migrateCodesForExisting);

// Call via API:
// POST /functions/api/migrate
```

---

## Scenario 3: Existing Functions WITH Codes (Legacy Format)

If your functions already have custom codes, you have options:

### Option A: Keep Existing Codes
No action needed. The code generator won't overwrite existing codes.

```javascript
// Check which functions have codes
db.functionspecialties.find({ code: { $exists: true } }).count()
```

### Option B: Reset All Codes to Auto-Generated
```javascript
// Delete all codes and let system regenerate
db.functionspecialties.updateMany({}, { $unset: { code: "" } })

// Then save each via the app to auto-generate
```

### Option C: Batch Update with New Format
```javascript
// If you need to rename codes to match FUN-XXXX format:
db.functionspecialties.find({}).forEach(doc => {
  // Extract number from existing code
  const number = parseInt(doc.code.split('-')[1]) || 1;
  const newCode = 'FUN-' + String(number).padStart(4, '0');
  db.functionspecialties.updateOne(
    { _id: doc._id },
    { $set: { code: newCode } }
  );
});
```

---

## Scenario 4: Backup Before Migration (Recommended)

### Backup Your Database
```bash
# Using mongodump (command line)
mongodump --uri "mongodb://localhost:27017/clinique_db" --out ./backup

# Using MongoDB Compass
# 1. Right-click database name
# 2. Select "Export Collection"
# 3. Choose JSON format
```

### Restore If Needed
```bash
# Using mongorestore
mongorestore --uri "mongodb://localhost:27017/clinique_db" ./backup
```

---

## Step-by-Step Migration Process

### For Existing Database with Functions:

1. **Backup your database**
   ```bash
   mongodump --uri "mongodb://localhost:27017/clinique_db" --out ./backup
   ```

2. **Update the Function model** (already done in this implementation)
   ```javascript
   // models/Function.js includes the pre-save hook
   ```

3. **Choose your migration approach** (A, B, or C above)

4. **Verify migration**
   ```bash
   # Check if all functions have codes now
   db.functionspecialties.find({ code: { $exists: true } }).count()
   
   # Check for any without codes
   db.functionspecialties.find({ code: { $exists: false } }).count()
   # Should return 0
   ```

5. **Add timestamps** (optional but recommended)
   ```javascript
   // The pre-save hook will automatically add:
   // - createdAt (preserved if exists)
   // - updatedAt (refreshed on save)
   ```

6. **Test the application**
   - Navigate to `/functions`
   - Verify codes display correctly
   - Create a new function - should get next sequential code
   - Edit existing function - code should remain unchanged

---

## Validation Script

Run this to verify migration completeness:

```javascript
// Add temporarily to verify migration
exports.validateMigration = catchAsync(async (req, res) => {
  const totalFunctions = await Function.countDocuments();
  const functionsWithCode = await Function.countDocuments({ code: { $exists: true } });
  const functionsWithoutCode = await Function.countDocuments({ code: { $exists: false } });
  
  // Check for duplicate codes
  const duplicates = await Function.aggregate([
    { $match: { code: { $exists: true } } },
    { $group: { _id: '$code', count: { $sum: 1 } } },
    { $match: { count: { $gt: 1 } } }
  ]);

  res.json({
    total: totalFunctions,
    withCode: functionsWithCode,
    withoutCode: functionsWithoutCode,
    duplicatesFound: duplicates.length,
    duplicates: duplicates,
    status: duplicates.length === 0 && functionsWithoutCode === 0 ? 'OK' : 'NEEDS ATTENTION'
  });
});
```

---

## Rollback Plan

If something goes wrong:

1. **Stop the application**
2. **Restore from backup**
   ```bash
   mongorestore --uri "mongodb://localhost:27017/clinique_db" ./backup --drop
   ```
3. **Review the error logs**
4. **Try again or contact support**

---

## Post-Migration Checklist

- [ ] All functions have codes in `FUN-XXXX` format
- [ ] No duplicate codes exist
- [ ] New functions auto-generate codes correctly
- [ ] Edit function preserves existing code
- [ ] Delete function removes code
- [ ] Database has backups
- [ ] Application passes all tests
- [ ] Timestamps are accurate

---

## MongoDB Index Optimization (Optional)

For better performance, add an index on the code field:

```javascript
db.functionspecialties.createIndex({ code: 1 }, { unique: true, sparse: true })
```

Or via Mongoose:
```javascript
FunctionSpecialtySchema.index({ code: 1 }, { unique: true, sparse: true });
```

---

## Troubleshooting Migration Issues

| Issue | Solution |
|-------|----------|
| "Duplicate key error" | Ensure all codes are unique before migration |
| "Code field not updating" | Clear the collection and start fresh |
| "Performance issues" | Add database indexes and increase timeout |
| "Functions stuck without codes" | Manually trigger save operation via API |

---

## Support

For additional help:
- Check `/functions` page loads correctly
- Monitor browser console for errors
- Check server logs: `npm start` output
- Verify MongoDB connection string

**Need Help?** Review the main implementation at `AUTO_GENERATED_CODES.md`
