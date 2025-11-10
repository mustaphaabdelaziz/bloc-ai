# 💳 CURRENCY FORMATTERS - QUICK REFERENCE CARD

**Updated:** November 9, 2025  
**Available in:** All EJS templates (globally available)

---

## 🎯 5 FORMATTERS AVAILABLE

### 1. formatPrice(value)
```ejs
<%= formatPrice(100000) %>
<!-- Output: 100 000,00 DA -->
```
**Use for:** Prestation prices, surgery base costs, list prices

---

### 2. formatHourlyRate(value)
```ejs
<%= formatHourlyRate(2500) %>
<!-- Output: 2 500,00 DA/hr -->
```
**Use for:** Medical staff hourly rates, surgeon allocation rates

---

### 3. formatPercentageRate(value)
```ejs
<%= formatPercentageRate(0.40) %>  <!-- Accepts 0-1 -->
<!-- Output: 40% -->

<%= formatPercentageRate(40) %>    <!-- Or accepts 0-100 -->
<!-- Output: 40% -->
```
**Use for:** Surgeon percentage contracts, commission rates

---

### 4. formatCost(value)
```ejs
<%= formatCost(500) %>
<!-- Output: 500,00 DA -->
```
**Use for:** Material costs, fees, expenses, calculated totals

---

### 5. formatDZCurrency(value, decimals, withSymbol)
```ejs
<%= formatDZCurrency(150000, 2, true) %>
<!-- Output: 150 000,00 DA -->

<%= formatDZCurrency(150000, 2, false) %>
<!-- Output: 150 000,00 (no symbol) -->

<%= formatDZCurrency(150000) %> <!-- defaults: decimals=2, withSymbol=true -->
<!-- Output: 150 000,00 DA -->
```
**Use for:** Any generic amount needing DZ currency format

---

## 📋 COMMON USE CASES

| What | Formatter | Example |
|------|-----------|---------|
| Prestation price | `formatPrice()` | `<%= formatPrice(100000) %>` |
| Surgery total | `formatCost()` | `<%= formatCost(totalAmount) %>` |
| Surgeon hourly | `formatHourlyRate()` | `<%= formatHourlyRate(surgeon.rate) %>` |
| Surgeon percent | `formatPercentageRate()` | `<%= formatPercentageRate(0.4) %>` |
| Staff hourly | `formatHourlyRate()` | `<%= formatHourlyRate(staff.personalFee) %>` |
| Material cost | `formatCost()` | `<%= formatCost(material.price) %>` |
| Calculated amount | `formatCost()` | `<%= formatCost(price * qty) %>` |

---

## 🔄 CONVERSIONS

### If you have percentage as decimal (0-1):
```ejs
<%= formatPercentageRate(0.40) %>
<!-- "40%" -->
```

### If you have percentage as number (0-100):
```ejs
<%= formatPercentageRate(40) %>
<!-- "40%" -->
```

### If you have cents in value:
```ejs
<%= formatDZCurrency(100000.50, 2, true) %>
<!-- "100 000,50 DA" -->
```

### Without DA symbol (if needed):
```ejs
<%= formatDZCurrency(100000, 2, false) %>
<!-- "100 000,00" -->
```

---

## 🎨 IN TABLES

### Surgeon Table
```ejs
<table>
  <tr>
    <th>Name</th>
    <th>Contract</th>
    <th>Rate</th>
  </tr>
  <tr>
    <td><%= surgeon.fullName %></td>
    <td><%= surgeon.contractType %></td>
    <td>
      <% if(surgeon.contractType === 'allocation') { %>
        <%= formatHourlyRate(surgeon.contractDetails.allocationRate) %>
      <% } else { %>
        <%= formatPercentageRate(surgeon.contractDetails.percentageRate) %>
      <% } %>
    </td>
  </tr>
</table>
```

### Materials Table
```ejs
<table>
  <tr>
    <th>Material</th>
    <th>Price</th>
    <th>Qty</th>
    <th>Total</th>
  </tr>
  <tr>
    <td><%= material.name %></td>
    <td><%= formatPrice(material.unitPrice) %></td>
    <td><%= material.quantity %></td>
    <td><%= formatCost(material.unitPrice * material.quantity) %></td>
  </tr>
</table>
```

### Surgery Financial Table
```ejs
<table>
  <tr>
    <th>Item</th>
    <th>Amount</th>
  </tr>
  <tr>
    <td>Prestation</td>
    <td><%= formatPrice(surgery.prePrice) %></td>
  </tr>
  <tr>
    <td>VAT (19%)</td>
    <td><%= formatCost(surgery.vatAmount) %></td>
  </tr>
  <tr>
    <td>Surgeon Share</td>
    <td><%= formatCost(surgery.surgeonShare) %></td>
  </tr>
  <tr>
    <td>Clinic Share</td>
    <td><%= formatCost(surgery.clinicShare) %></td>
  </tr>
  <tr style="font-weight: bold;">
    <td>TOTAL</td>
    <td><%= formatCost(surgery.totalAmount) %></td>
  </tr>
</table>
```

---

## 🎓 MIGRATION FROM OLD CODE

### Before
```ejs
<td><%= surgeon.contractDetails.allocationRate %></td>
<!-- Shows: 2500 (unclear) -->
```

### After
```ejs
<td><%= formatHourlyRate(surgeon.contractDetails.allocationRate) %></td>
<!-- Shows: 2 500,00 DA/hr (clear!) -->
```

---

### Before
```ejs
Price: <%= prestation.pricing.priceExcludingVAT %>
<!-- Shows: 100000 (hard to read) -->
```

### After
```ejs
Price: <%= formatPrice(prestation.pricing.priceExcludingVAT) %>
<!-- Shows: 100 000,00 DA (professional!) -->
```

---

## ✅ WHERE THEY'RE AVAILABLE

These formatters are **automatically available** in all EJS templates as `app.locals`:

✓ All `views/surgeries/*.ejs` files  
✓ All `views/materials/*.ejs` files  
✓ All `views/surgeons/*.ejs` files  
✓ All `views/medicalStaff/*.ejs` files  
✓ All `views/reports/*.ejs` files  
✓ Any other EJS template  

**No imports needed!** They're globally available through `app.locals`.

---

## 🚨 IMPORTANT NOTES

1. **Always pass numeric values**: `formatPrice(100000)` NOT `formatPrice("100000")`
2. **Percentage can be 0-1 or 0-100**: Both work automatically
3. **Decimals default to 2**: Change if needed `formatDZCurrency(100, 0)` for no decimals
4. **DA symbol is included by default**: Remove with `formatDZCurrency(100, 2, false)`
5. **Never use with already formatted values**: `formatPrice(formatPrice(100))` ❌ Wrong!

---

## 🎯 COPY-PASTE EXAMPLES

### For Surgeries Page
```ejs
<!-- Surgery List -->
<%= formatPrice(surgery.preOperative.plannedProcedure.pricing.priceExcludingVAT) %>

<!-- Surgery Detail -->
Surgeon Rate: <%= formatPercentageRate(surgery.financialSnapshot.surgeonRate) %>
Total: <%= formatCost(surgery.totalAmount) %>
```

### For Materials Page
```ejs
Unit Price: <%= formatPrice(material.unitPrice) %>
Total: <%= formatCost(material.unitPrice * material.quantity) %>
```

### For Surgeons Page
```ejs
<!-- If allocation rate -->
<%= formatHourlyRate(surgeon.contractDetails.allocationRate) %>

<!-- If percentage rate -->
<%= formatPercentageRate(surgeon.contractDetails.percentageRate) %>
```

### For Medical Staff Page
```ejs
Hourly Rate: <%= formatHourlyRate(staff.personalFee) %>
Total Payment: <%= formatCost(staff.personalFee * hours) %>
```

---

**💡 Tip:** Whenever you see a raw number in a template that represents money, apply one of these formatters!

**⏰ Expected time to apply:** 1-2 hours for all pages  
**🎯 Priority:** High (significantly improves UX)  
**✅ Status:** Ready to implement
