/**
 * Format number according to Algerian DZ currency format
 * Example: 150000 -> 150 000,00 DA
 * @param {number} value - The value to format
 * @param {number} decimals - Number of decimal places (default: 2)
 * @param {boolean} withSymbol - Include "DA" symbol (default: true)
 * @returns {string} Formatted currency string
 */
function formatDZCurrency(value, decimals = 2, withSymbol = true) {
  if (value === null || value === undefined || isNaN(value)) {
    return withSymbol ? '0,00 DA' : '0,00';
  }

  // Convert to number if string
  const num = parseFloat(value);

  // Split integer and decimal parts
  const parts = num.toFixed(decimals).split('.');
  const integerPart = parts[0];
  const decimalPart = parts[1] || '00';

  // Add spaces as thousand separators to integer part
  const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

  // Combine with comma as decimal separator
  const formatted = `${formattedInteger},${decimalPart}`;
  
  // Add DA symbol if requested
  return withSymbol ? `${formatted} DA` : formatted;
}

/**
 * Parse Algerian DZ formatted currency back to number
 * Example: 150 000,00 DA -> 150000
 * @param {string} formattedValue - The formatted currency string
 * @returns {number} The numeric value
 */
function parseDZCurrency(formattedValue) {
  if (!formattedValue) return 0;

  // Remove spaces, DA symbol, and replace comma with dot
  return parseFloat(
    formattedValue
      .replace(/\s/g, '')      // Remove spaces
      .replace('DA', '')        // Remove DA symbol
      .replace(',', '.')        // Replace comma with dot
      .trim()
  );
}

/**
 * Format as price (with DA symbol)
 * @param {number} value - The value to format
 * @returns {string} Formatted as "150 000,00 DA"
 */
function formatPrice(value) {
  return formatDZCurrency(value, 2, true);
}

/**
 * Format as hourly rate (with DA symbol)
 * @param {number} value - The hourly rate
 * @returns {string} Formatted as "2 500,00 DA/hr"
 */
function formatHourlyRate(value) {
  return `${formatDZCurrency(value, 2, true)}/hr`;
}

/**
 * Format as percentage rate
 * @param {number} value - The percentage (0-100 or 0-1)
 * @returns {string} Formatted as "40%" or "40 %"
 */
function formatPercentageRate(value) {
  if (!value && value !== 0) return '0%';
  
  // If value is between 0 and 1, convert to percentage
  let percentage = value > 1 ? value : value * 100;
  
  return `${parseFloat(percentage).toFixed(2)}%`;
}

/**
 * Format as cost/expense
 * @param {number} value - The cost value
 * @returns {string} Formatted as "500,00 DA"
 */
function formatCost(value) {
  return formatDZCurrency(value, 2, true);
}

module.exports = {
  formatDZCurrency,
  parseDZCurrency,
  formatPrice,
  formatHourlyRate,
  formatPercentageRate,
  formatCost
};
