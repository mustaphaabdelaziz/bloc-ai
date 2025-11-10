/**
 * Code Generator Utility
 * Generates auto-incremented codes in the format: PREFIX-XXXX
 */

// Import models lazily to avoid circular dependencies
function getModel(modelName) {
  switch (modelName) {
    case 'Function':
      return require('../models/Function');
    case 'Material':
      return require('../models/Material');
    case 'Patient':
      return require('../models/Patient');
    case 'Surgeon':
      return require('../models/Surgeon');
    case 'Specialty':
      return require('../models/Specialty');
    case 'Prestation':
      return require('../models/Prestation');
    default:
      throw new Error(`Unknown model: ${modelName}`);
  }
}

/**
 * Generate a unique code for a given entity type
 * @param {string} prefix - The prefix for the code (e.g., 'FUN', 'MAT', 'PAT')
 * @param {string} modelName - The name of the model to query for existing codes
 * @returns {Promise<string>} - The generated code (e.g., 'FUN-0001')
 */
async function generateCode(prefix, modelName) {
  try {
    // Get model using lazy loading to avoid circular dependencies
    const model = getModel(modelName);
    let codeField = 'code'; // Default field name

    // Set code field for specific models
    if (modelName === 'Patient') {
      codeField = 'MRN'; // Medical Record Number for patients
    }

    // Query the latest code with this prefix
    const regex = new RegExp(`^${prefix}-\\d+$`);
    const latestRecord = await model
      .findOne({ [codeField]: regex })
      .sort({ [codeField]: -1 })
      .lean();

    let nextNumber = 1;

    if (latestRecord && latestRecord[codeField]) {
      // Extract number from existing code (e.g., 'FUN-0001' -> 0001 -> 1)
      const existingCode = latestRecord[codeField];
      const match = existingCode.match(/(\d+)$/);
      if (match) {
        nextNumber = parseInt(match[1]) + 1;
      }
    }

    // Format the number with leading zeros (4 digits)
    const paddedNumber = String(nextNumber).padStart(4, '0');
    const generatedCode = `${prefix}-${paddedNumber}`;

    return generatedCode;
  } catch (error) {
    console.error(`Error generating code with prefix ${prefix}:`, error);
    throw error;
  }
}

/**
 * Generate a Function code
 * @returns {Promise<string>} - The generated function code (e.g., 'FUN-0001')
 */
async function generateFunctionCode() {
  return generateCode('FUN', 'Function');
}

/**
 * Generate a Material code
 * @returns {Promise<string>} - The generated material code (e.g., 'MAT-0001')
 */
async function generateMaterialCode() {
  return generateCode('MAT', 'Material');
}

/**
 * Generate a Patient Medical Record Number
 * @returns {Promise<string>} - The generated MRN (e.g., 'PAT-0001')
 */
async function generatePatientMRN() {
  return generateCode('PAT', 'Patient');
}

/**
 * Generate a Surgeon code
 * @returns {Promise<string>} - The generated surgeon code (e.g., 'SUR-0001')
 */
async function generateSurgeonCode() {
  return generateCode('SUR', 'Surgeon');
}

/**
 * Generate a Specialty code
 * @returns {Promise<string>} - The generated specialty code (e.g., 'SPE-0001')
 */
async function generateSpecialtyCode() {
  return generateCode('SPE', 'Specialty');
}

/**
 * Generate a Prestation code
 * @returns {Promise<string>} - The generated prestation code (e.g., 'PRE-0001')
 */
async function generatePrestationCode() {
  return generateCode('PRE', 'Prestation');
}

/**
 * Generate a Case Number with format: year/xxxxx
 * @returns {Promise<string>} - The generated case number (e.g., '2025/00001')
 */
async function generateCaseNumber() {
  try {
    const Surgery = require('../models/Surgery');
    const currentYear = new Date().getFullYear().toString();
    
    // Find all case numbers for the current year
    const regex = new RegExp(`^${currentYear}/\\d+$`);
    const latestCase = await Surgery
      .findOne({ caseNumber: regex })
      .sort({ caseNumber: -1 })
      .lean();

    let nextNumber = 1;
    if (latestCase && latestCase.caseNumber) {
      const parts = latestCase.caseNumber.split('/');
      if (parts.length === 2) {
        nextNumber = parseInt(parts[1], 10) + 1;
      }
    }

    const caseNumber = `${currentYear}/${String(nextNumber).padStart(5, '0')}`;
    return caseNumber;
  } catch (error) {
    console.error('Error generating case number:', error);
    throw error;
  }
}

module.exports = {
  generateCode,
  generateFunctionCode,
  generateMaterialCode,
  generatePatientMRN,
  generateSurgeonCode,
  generateSpecialtyCode,
  generatePrestationCode,
  generateCaseNumber
};
