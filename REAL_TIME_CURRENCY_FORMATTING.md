# Real-Time Currency Input Formatting

## Overview
The prestation forms now feature real-time currency formatting for price inputs. As users type, the values are automatically formatted according to the Algerian DZ currency standard.

## Features

### Automatic Formatting
- **Live formatting** as the user types
- **Spaces** added as thousand separators
- **Comma** used as decimal separator
- **Two decimal places** maintained automatically

### User Experience
- User types: `150000`
- Display updates to: `150 000,00`
- Data submitted as: `150000` (numeric value)

### Formatting Applied To:
1. **Prix HT (DA)** - Price excluding VAT
2. **Frais par unité (DA)** - Cost per unit

## Implementation Details

### JavaScript Functions

#### `formatDZCurrency(value)`
Formats a number to Algerian DZ currency format.
- Converts number to fixed 2 decimals
- Adds space separators for thousands
- Replaces decimal point with comma
- Handles null/undefined/NaN values

#### `parseDZCurrency(formattedValue)`
Converts formatted string back to numeric value.
- Removes all spaces
- Replaces comma with decimal point
- Returns numeric string for form submission

### Event Listeners

#### Input Event
- Triggered on every keystroke
- Formats the value in real-time
- Maintains cursor position

#### Blur Event
- Triggered when field loses focus
- Stores numeric value in data attribute
- Ensures final formatting is correct

#### Submit Event
- Triggered when form is submitted
- Converts formatted values back to numbers
- Ensures server receives numeric values (not formatted strings)

### Modal Opening Event (Edit Only)
- Triggered when edit modal opens
- Loads existing data from data attributes
- Automatically formats price fields for display
- Shows formatted values to user

## Usage Examples

### New Prestation Form
1. User opens "Add New Prestation" modal
2. Fills in "Prix HT (DA)" field with `150000`
3. Field automatically shows `150 000,00` as they type
4. User sees formatted value on screen
5. Actual value `150000` is sent to server

### Edit Prestation Form
1. User clicks edit button
2. Modal opens with existing data
3. Price fields are automatically formatted
4. User can edit and see real-time formatting
5. Numeric values sent to server on submit

## Format Examples

| Input | Display | Submitted |
|-------|---------|-----------|
| 150000 | 150 000,00 | 150000 |
| 1500 | 1 500,00 | 1500 |
| 999 | 999,00 | 999 |
| 1000000 | 1 000 000,00 | 1000000 |
| 1500.5 | 1 500,50 | 1500.5 |

## Technical Details

### Cursor Position Handling
- Maintains cursor position during formatting
- Prevents jarring experience when typing
- Moves cursor to end after formatting

### Data Validation
- Checks for NaN values
- Handles empty inputs
- Supports decimal inputs
- Supports comma in input (converts to decimal)

### Form Submission
- Pre-submit handler converts formatted values back to numbers
- Ensures backend receives proper numeric values
- Prevents data loss or format issues

## File Locations

### Files Modified:
1. `views/prestations/new.ejs` - Add form with formatting
2. `views/prestations/edit.ejs` - Edit form with formatting

### Code Structure:
- `formatDZCurrency()` - Format function
- `parseDZCurrency()` - Parse function
- Input event listeners - Real-time formatting
- Blur event listeners - Final validation
- Submit event listener - Data conversion
- Modal event listener (edit only) - Data loading

## Browser Compatibility
- Works on all modern browsers (Chrome, Firefox, Safari, Edge)
- Uses standard JavaScript APIs
- No external libraries required

## Potential Issues & Solutions

### Issue: Formatted value breaks number input validation
**Solution:** Convert back to number on form submit before sending to server

### Issue: User can't clear field because it resets
**Solution:** Check for empty value before formatting

### Issue: Cursor jumps around while typing
**Solution:** Manage cursor position with setSelectionRange

## Future Enhancements
- Could add currency symbol display option
- Could add copy-to-clipboard formatted value
- Could create reusable utility file for other currency inputs
- Could add server-side validation for proper formatting

## Testing Checklist
- [ ] Type numeric value and verify formatting
- [ ] Edit existing value and verify formatting
- [ ] Clear field and verify empty state
- [ ] Submit form and verify numeric value in database
- [ ] Edit existing prestation and verify prices load formatted
- [ ] Test with large numbers (1,000,000+)
- [ ] Test with decimal values (150,50)
- [ ] Test on different browsers
