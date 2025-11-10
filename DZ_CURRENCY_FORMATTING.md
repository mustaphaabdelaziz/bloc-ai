# Algerian DZ Currency Formatting System

## Overview
The application now formats all `priceExcludingVAT` values according to the Algerian DZ currency standard, which uses:
- **Space** as thousand separator
- **Comma** as decimal separator
- **Two decimal places** for cents

## Format Examples
- `150000` → `150 000,00`
- `1500` → `1 500,00`
- `1000.5` → `1 000,50`
- `999` → `999,00`
- `123456789` → `123 456 789,00`

## Implementation Details

### 1. Utility Module (`utils/currencyFormatter.js`)
Contains two main functions:

#### `formatDZCurrency(value, decimals = 2)`
Formats a number according to Algerian DZ currency standard.
- **Input:** Number or numeric string
- **Output:** Formatted string (e.g., "150 000,00")
- **Parameters:**
  - `value`: The number to format
  - `decimals`: Number of decimal places (default: 2)
- **Returns:** Formatted currency string

#### `parseDZCurrency(formattedValue)`
Parses a formatted DZ currency string back to a number.
- **Input:** Formatted string (e.g., "150 000,00")
- **Output:** Number (e.g., 150000)
- **Returns:** Numeric value

### 2. Controller Updates (`controllers/prestation.controller.js`)
- Imported `formatDZCurrency` from utility module
- Updated `listPrestations()` to format prices for display
- Prices are formatted when retrieving from database and before rendering

### 3. Express App Configuration (`app.js`)
- Made `formatDZCurrency` globally available to all EJS templates via `app.locals`
- This allows direct use of the function in any EJS file: `<%= formatDZCurrency(value) %>`

### 4. View Updates (`views/prestations/index.ejs`)
- Updated price display in table:
  ```ejs
  <td>DA <%= formatDZCurrency(p.pricing?.priceExcludingVAT) %></td>
  ```

## Usage in EJS Templates

### Direct Function Call
```ejs
<%= formatDZCurrency(value) %>
```

### With Fallback
```ejs
<%= formatDZCurrency(p.pricing?.priceExcludingVAT || 0) %>
```

### In Expressions
```ejs
Price: DA <%= formatDZCurrency(product.price) %>
Total: DA <%= formatDZCurrency(cart.total) %>
```

## Integration Points

### Where It's Used:
1. **Prestation Index Table** - Displays formatted prices in list view
2. **Can be extended to:**
   - Surgery pricing displays
   - Invoice generation
   - Payment reports
   - Any price/cost display in the system

### How to Add to Other Modules:
1. Import the formatter where needed (if not using globally)
   ```javascript
   const { formatDZCurrency } = require('../utils/currencyFormatter');
   ```

2. Use in EJS templates (already available globally)
   ```ejs
   <%= formatDZCurrency(value) %>
   ```

## Technical Details

### Format Logic
1. Convert value to number with fixed decimals
2. Split into integer and decimal parts
3. Add space separators to integer part for every 3 digits
4. Replace decimal point with comma
5. Combine parts with comma as separator

### Regex Pattern Used
- `\B(?=(\d{3})+(?!\d))` - Matches word boundaries for thousand separators

### Supported Input Types
- Numbers: `150000`
- Strings (numeric): `"150000"`
- Decimals: `150000.50`
- Negative numbers: `-150000` → `-150 000,00`
- Zero: `0` → `0,00`
- Null/Undefined: `0,00`

## Database Storage
- Original numeric values are stored in database unchanged
- Formatting is applied only at display time
- No data loss - formatting is purely presentational

## Future Enhancements
- Could add currency symbol (DZD or DA) dynamically
- Could add support for other currencies
- Could add locale-based formatting
- Could create reversible formatting system for form submission

## Testing
Example test cases:
```javascript
formatDZCurrency(150000)      // "150 000,00"
formatDZCurrency(1500)        // "1 500,00"
formatDZCurrency(999)         // "999,00"
formatDZCurrency(1000.5)      // "1 000,50"
formatDZCurrency("123456789") // "123 456 789,00"
formatDZCurrency(null)        // "0,00"
formatDZCurrency(undefined)   // "0,00"
```
