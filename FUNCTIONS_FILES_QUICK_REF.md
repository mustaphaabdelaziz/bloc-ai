# 📁 FUNCTIONS VIEW FILES - QUICK REFERENCE

## File Structure

```
views/functions/
├── index.ejs      ← Main page (displays all functions)
├── new.ejs        ← Create function modal
├── edit.ejs       ← Edit function modal
└── delete.ejs     ← Delete confirmation modal
```

---

## What Each File Does

### 📋 index.ejs
**Main Functions Management Page**
- Displays table of all functions
- "Add Function" button
- Edit/Delete action buttons for each row
- All JavaScript logic for handling operations
- Includes all modal files with `<%- include() %>`

### ➕ new.ejs
**Create New Function Modal**
- Auto-code generation field
- Name input (required)
- Description input (optional)
- Add button to save

### ✏️ edit.ejs
**Edit Function Modal**
- Code field (read-only)
- Name input (editable)
- Description input (editable)
- Update button to save changes

### ❌ delete.ejs
**Delete Confirmation Modal**
- Warning alert
- Function name display
- Confirmation buttons
- Prevents accidental deletion

---

## File Hierarchy

```
index.ejs (170 lines)
├── Table of all functions
├── "Add Function" button
└── Includes:
    ├── new.ejs (50 lines)
    ├── edit.ejs (50 lines)
    └── delete.ejs (60 lines)
```

All modals are rendered in index.ejs via `<%- include() %>`

---

## How They Work Together

### 1️⃣ Page Load
```
User visits /functions
↓
index.ejs renders
↓
new.ejs, edit.ejs, delete.ejs included (hidden)
↓
Table displays with functions
```

### 2️⃣ Create Action
```
Click "Add Function"
↓
new.ejs modal opens
↓
Fill form → Submit
↓
index.ejs JavaScript handles POST
↓
Function created, page reloads
```

### 3️⃣ Edit Action
```
Click "Edit"
↓
index.ejs fetches data
↓
edit.ejs modal opens with data
↓
Edit → Submit
↓
index.ejs JavaScript handles PUT
↓
Function updated, page reloads
```

### 4️⃣ Delete Action
```
Click "Delete"
↓
delete.ejs confirmation modal opens
↓
Confirm deletion
↓
index.ejs JavaScript handles DELETE
↓
Function deleted, page reloads
```

---

## Key Features by File

### index.ejs
✅ Table display  
✅ Action buttons  
✅ All JavaScript logic  
✅ Modal initialization  
✅ Form submission handling  
✅ API communication  

### new.ejs
✅ Bootstrap modal structure  
✅ Auto-code generation field  
✅ Name input (required)  
✅ Description textarea  
✅ Medical styling  

### edit.ejs
✅ Bootstrap modal structure  
✅ Code field (read-only)  
✅ Name input (editable)  
✅ Description textarea  
✅ Medical styling  

### delete.ejs
✅ Bootstrap modal structure  
✅ Warning alert  
✅ Confirmation message  
✅ Red danger styling  
✅ Confirmation buttons  

---

## Styling Classes

All files use medical theme:
- `.medical-modal` - Modal container
- `.medical-modal-header` - Header styling
- `.medical-input` - Input styling
- `.btn-medical-*` - Button styling
- Bootstrap 5 classes

---

## When to Edit Each File

| Need | Edit | Change |
|------|------|--------|
| Change create form | new.ejs | Form fields |
| Change edit form | edit.ejs | Form fields |
| Change delete message | delete.ejs | Alert text |
| Change behavior | index.ejs | JavaScript |
| Change table | index.ejs | HTML table |
| Change styling | any file | CSS classes |

---

## Testing Each File

### test new.ejs
1. Click "Add Function"
2. Modal opens
3. Fill form
4. Submit creates function

### Test edit.ejs
1. Click "Edit"
2. Modal opens with data
3. Edit fields
4. Submit updates function

### Test delete.ejs
1. Click "Delete"
2. Modal opens with confirmation
3. Click "Yes, Delete"
4. Function deleted

---

## API Endpoints Used

| File | Endpoint | Method |
|------|----------|--------|
| new.ejs | /functions/api/next-code | GET |
| new.ejs | /functions | POST |
| edit.ejs | /functions/api/:id | GET |
| edit.ejs | /functions/api/:id | PUT |
| delete.ejs | /functions/api/:id | DELETE |

---

## File Inclusion in index.ejs

```javascript
// At the bottom of table:
<%- include('./new.ejs') %>
<%- include('./edit.ejs') %>
<%- include('./delete.ejs') %>
```

This includes the modals as separate files but renders them in the same HTML.

---

## Size Reference

| File | Lines | Type |
|------|-------|------|
| index.ejs | ~170 | HTML + JS |
| new.ejs | ~50 | HTML |
| edit.ejs | ~50 | HTML |
| delete.ejs | ~60 | HTML |
| **Total** | **~330** | - |

---

## Status

✅ All files created  
✅ All files organized  
✅ All functionality working  
✅ All styling applied  
✅ Server running  

---

**See FUNCTIONS_VIEW_REORGANIZATION.md for complete documentation**
