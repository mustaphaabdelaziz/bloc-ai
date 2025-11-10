# 🔍 TROUBLESHOOTING: Edit Function Error Alert

## Problem
Clicking the "Edit" button shows an alert: "Error loading function data"

## Changes Made
I've improved the code with better debugging. Here's how to troubleshoot:

### Step 1: Check Browser Console Logs

1. **Open DevTools**: Press `F12` or right-click → "Inspect"
2. **Go to Console tab**
3. **Click Edit on any function**
4. **Look for logs starting with `[editFunction]`**

You should see something like:
```
[editFunction] Attempting to load function: 123abc...
[editFunction] Fetching from: /functions/api/123abc...
[editFunction] Response status: 200
[editFunction] Received function data: {...}
[editFunction] Modal fields populated, showing modal
```

### Step 2: Check Server Logs

1. **Look at terminal running `npm start`**
2. **Click Edit on any function**
3. **Check for logs starting with `[getFunction]`**

You should see:
```
[getFunction] Request for ID: 123abc...
[getFunction] Found function: FUN-0001
```

### Step 3: Network Inspection

1. **Open DevTools** (F12)
2. **Go to Network tab**
3. **Click Edit button**
4. **Look for request to `/functions/api/...`**
5. **Check:**
   - Status code (should be 200)
   - Response body (should contain function data)
   - Headers

---

## Common Issues & Solutions

### Issue 1: Response Status 404
**Symptom**: Console shows `Response status: 404`

**Cause**: Function not found in database or wrong ID format

**Solution**:
1. Check MongoDB contains the function
2. Verify function has `_id` field
3. Make sure ID is valid ObjectId format

### Issue 2: Response Status 403 or 401
**Symptom**: Console shows `Response status: 403` or `401`

**Cause**: Authentication failed

**Solution**:
1. Check if you're logged in
2. Try logging out and logging back in
3. Check session/cookies in DevTools

### Issue 3: No Logs in Console
**Symptom**: Nothing shows in browser console

**Cause**: JavaScript error before logging

**Solution**:
1. Check for syntax errors
2. Clear browser cache (Ctrl+Shift+Delete)
3. Hard refresh (Ctrl+F5)
4. Restart server

### Issue 4: Empty Response Body
**Symptom**: Response status 200 but no data

**Cause**: Server returned empty response

**Solution**:
1. Check server logs
2. Verify function exists in MongoDB
3. Restart server

---

## Files Modified

### routes/functions.routes.js
- Standardized all routes to use `/api/` prefix for consistency
- Order: specific routes first, generic routes last

### controllers/function.controller.js
- Added debug logging with `[getFunction]` prefix
- Better error handling

### views/functions/index.ejs
- Added comprehensive logging with `[editFunction]` prefix
- Updated PUT and DELETE routes to use `/api/` prefix
- Better error messages

---

## Testing Checklist

- [ ] Server running on port 3000
- [ ] MongoDB connected
- [ ] Logged in to application
- [ ] Functions exist in database
- [ ] DevTools open and console visible
- [ ] Click Edit button
- [ ] Check for `[editFunction]` logs
- [ ] Check response status
- [ ] Check server logs for `[getFunction]`

---

## If Still Not Working

### Method 1: Check Database Directly
```javascript
// In MongoDB or MongoDB Compass
db.functionspecialties.find().pretty()

// Should see documents like:
{
  "_id": ObjectId("..."),
  "code": "FUN-0001",
  "name": "Surgeon",
  "description": "...",
  "createdAt": ISODate(...),
  "updatedAt": ISODate(...)
}
```

### Method 2: Test API Directly
```bash
# In a new terminal or Postman:
curl -X GET http://localhost:3000/functions/api/[FUNCTION_ID_HERE]

# Or use Postman:
# 1. GET
# 2. URL: http://localhost:3000/functions/api/[ID]
# 3. Click Send
```

### Method 3: Check if Code is Deployed
```javascript
// In browser console, check if changes are loaded:
console.log(editFunction.toString());
// Should show console.log('[editFunction] Attempting to load function:...
```

---

## Debug Mode: Enable Extra Logging

To see ALL requests and responses, add this to your browser console:

```javascript
// Intercept fetch to log all requests
const originalFetch = window.fetch;
window.fetch = function(...args) {
  console.log('[FETCH]', args[0]);
  return originalFetch.apply(this, args)
    .then(response => {
      console.log('[RESPONSE]', args[0], response.status);
      return response;
    });
};
```

---

## Next Steps

1. **Open** http://localhost:3000/functions
2. **Open DevTools** (F12)
3. **Go to Console tab**
4. **Click Edit on any function**
5. **Copy ALL logs from console**
6. **Share the logs** - they'll tell us exactly what's wrong

---

## Route Structure (After Fix)

```
GET  /functions/                      → List all (HTML)
POST /functions/                      → Create new
GET  /functions/api/next-code         → Get next code
GET  /functions/api/code/:code        → Get by code
GET  /functions/api/:id               → Get by ID
PUT  /functions/api/:id               → Update
DELETE /functions/api/:id             → Delete
```

All API calls use `/api/` prefix for consistency.

---

## Quick Reference

| Action | Endpoint | Method |
|--------|----------|--------|
| View Edit Modal | `/functions/api/:id` | GET |
| Save Changes | `/functions/api/:id` | PUT |
| Delete Function | `/functions/api/:id` | DELETE |

All should return 200 on success or 404 if not found.

---

**Status**: Debug logging added, awaiting your feedback on console logs  
**Next**: Share browser console output from clicking Edit button
