const Material = require('../models/Material');
const CategoryMateriel = require('../models/CategoryMateriel');

/**
 * Generate auto material code following pattern: M-CATEGORYCODE-YEAR-XXXX
 * Example: M-CONS-2025-0001
 * @param {String} categoryId - The category ObjectId
 * @returns {Promise<String>} - Generated code
 */
exports.generateMaterialCode = async (categoryId) => {
  try {
    // Get category to retrieve its code
    const category = await CategoryMateriel.findById(categoryId);
    if (!category) {
      throw new Error('Category not found');
    }

    const currentYear = new Date().getFullYear();
    const categoryCode = category.code.toUpperCase();

    // Find the last material for this category in the current year
    const lastMaterial = await Material.findOne({
      category: categoryId,
      code: new RegExp(`^M-${categoryCode}-${currentYear}-`)
    }).sort({ code: -1 });

    let nextSequence = 1;
    if (lastMaterial) {
      // Extract the sequence number from the last code
      const parts = lastMaterial.code.split('-');
      const lastSequence = parseInt(parts[3]);
      nextSequence = lastSequence + 1;
    }

    // Format with leading zeros (4 digits)
    const sequenceStr = String(nextSequence).padStart(4, '0');
    const newCode = `M-${categoryCode}-${currentYear}-${sequenceStr}`;

    return newCode;
  } catch (err) {
    console.error('Error generating material code:', err);
    throw new Error('Failed to generate material code: ' + err.message);
  }
};

/**
 * Calculate weighted average price based on stock and purchase prices
 * @param {Object} material - Material document
 * @returns {Number} - Weighted average price
 */
exports.calculateWeightedAveragePrice = (material) => {
  if (!material.lotBatches || material.lotBatches.length === 0) {
    return material.pricing.purchasePrice;
  }

  let totalCost = 0;
  let totalQuantity = 0;

  material.lotBatches.forEach(batch => {
    if (batch.status === 'available') {
      const batchCost = batch.quantity * material.pricing.purchasePrice;
      totalCost += batchCost;
      totalQuantity += batch.quantity;
    }
  });

  if (totalQuantity === 0) {
    return material.pricing.purchasePrice;
  }

  return totalCost / totalQuantity;
};

/**
 * Record material arrival/stock in
 * @param {String} materialId - Material ObjectId
 * @param {Number} quantity - Quantity received
 * @param {String} lotNumber - Lot/batch number
 * @param {Date} manufactureDate - Manufacture date
 * @param {Date} expiryDate - Expiry date
 * @returns {Promise<Object>} - Updated material
 */
exports.recordMaterialArrival = async (materialId, quantity, lotNumber, manufactureDate, expiryDate) => {
  try {
    const material = await Material.findById(materialId);
    if (!material) {
      throw new Error('Material not found');
    }

    // Create new lot batch
    const newBatch = {
      lotNumber,
      quantity,
      manufactureDate: manufactureDate || new Date(),
      expiryDate,
      receivedDate: new Date(),
      status: 'available'
    };

    // Add to lot batches
    material.lotBatches.push(newBatch);

    // Update current stock
    material.inventory.currentStock += quantity;
    material.inventory.lastRestockDate = new Date();

    await material.save();
    return material;
  } catch (err) {
    console.error('Error recording material arrival:', err);
    throw new Error('Failed to record material arrival: ' + err.message);
  }
};

/**
 * Get stock movement summary for a material
 * @param {Object} material - Material document
 * @returns {Object} - Stock summary
 */
exports.getStockSummary = (material) => {
  const summary = {
    currentStock: material.inventory.currentStock,
    reservedStock: material.inventory.reservedStock,
    availableStock: material.inventory.availableStock,
    minimumStock: material.inventory.minimumStock,
    reorderPoint: material.inventory.reorderPoint,
    needsReorder: material.inventory.availableStock <= material.inventory.reorderPoint,
    totalBatches: material.lotBatches.length,
    activeBatches: material.lotBatches.filter(b => b.status === 'available').length,
    expiringBatches: material.getExpiringItems(30).length
  };

  return summary;
};
