const Material = require('../models/Material');
const Specialty = require('../models/Specialty');
const CategoryMateriel = require('../models/CategoryMateriel');
const { generateMaterialCode } = require('../utils/materialCodeGenerator');

exports.listMaterials = async (req, res) => {
  try {
    const materials = await Material.find().populate('specialties').populate('category');
    const specialties = await Specialty.find();
    const categories = await CategoryMateriel.find();
    res.render('materials/index', {
      title: 'Materials',
      page: 'materials',
      materials,
      specialties,
      categories
    });
  } catch (err) {
    req.flash('error', 'Failed to load materials');
    res.redirect('/');
  }
};

exports.createMaterial = async (req, res) => {
  try {
    // Generate code automatically if not provided
    let code = req.body.code;
    if (!code && req.body.category) {
      code = await generateMaterialCode(req.body.category);
    }

    // Handle multi-select specialties
    const specialties = Array.isArray(req.body.specialties) 
      ? req.body.specialties 
      : (req.body.specialties ? [req.body.specialties] : []);

    await Material.create({
      code,
      barcode: req.body.barcode,
      designation: req.body.designation,
      description: req.body.description,
      category: req.body.category,
      specialties,
      manufacturer: {
        name: req.body.manufacturerName,
        contact: req.body.manufacturerContact
      },
      supplier: {
        name: req.body.supplierName,
        contact: req.body.supplierContact
      },
      unitOfMeasure: req.body.unitOfMeasure,
      packSize: req.body.packSize,
      pricing: {
        purchasePrice: req.body.purchasePrice,
        sellingPrice: req.body.sellingPrice,
        vat: req.body.vat
      },
      inventory: {
        currentStock: req.body.currentStock,
        minimumStock: req.body.minimumStock,
        reorderPoint: req.body.reorderPoint,
        reorderQuantity: req.body.reorderQuantity
      },
      tracking: {
        requiresLotNumber: req.body.requiresLotNumber === 'on',
        requiresExpiryDate: req.body.requiresExpiryDate === 'on',
        requiresSterilization: req.body.requiresSterilization === 'on'
      }
    });
    req.flash('success', 'Material added successfully!');
  } catch (err) {
    req.flash('error', 'Failed to add material: ' + err.message);
  }
  res.redirect('/materials');
};

exports.editMaterial = async (req, res) => {
  try {
    // Handle multi-select specialties
    const specialties = Array.isArray(req.body.specialties) 
      ? req.body.specialties 
      : (req.body.specialties ? [req.body.specialties] : []);

    await Material.findByIdAndUpdate(req.body.id, {
      code: req.body.code,
      designation: req.body.designation,
      description: req.body.description,
      category: req.body.category,
      specialties,
      unitOfMeasure: req.body.unitOfMeasure,
      packSize: req.body.packSize,
      'pricing.purchasePrice': req.body.purchasePrice,
      'pricing.sellingPrice': req.body.sellingPrice,
      'pricing.vat': req.body.vat,
      'inventory.currentStock': req.body.currentStock,
      'inventory.minimumStock': req.body.minimumStock,
      'inventory.reorderPoint': req.body.reorderPoint
    });
    req.flash('success', 'Material updated successfully!');
  } catch (err) {
    req.flash('error', 'Failed to update material: ' + err.message);
  }
  res.redirect('/materials');
};

exports.deleteMaterial = async (req, res) => {
  try {
    await Material.findByIdAndDelete(req.body.id);
    req.flash('success', 'Material deleted successfully!');
  } catch (err) {
    req.flash('error', 'Failed to delete material: ' + err.message);
  }
  res.redirect('/materials');
};

exports.showMaterial = async (req, res) => {
  try {
    const material = await Material.findById(req.params.id)
      .populate('specialties')
      .populate('category')
      .populate('pricing.priceHistory.changedBy', 'name');

    if (!material) {
      req.flash('error', 'Material not found');
      return res.redirect('/materials');
    }

    // Get specialties and categories for edit modal
    const specialties = await Specialty.find();
    const categories = await CategoryMateriel.find();

    // Calculate stock summary
    const stockSummary = {
      currentStock: material.inventory.currentStock,
      reservedStock: material.inventory.reservedStock,
      availableStock: material.inventory.availableStock,
      minimumStock: material.inventory.minimumStock,
      reorderPoint: material.inventory.reorderPoint,
      maximumStock: material.inventory.maximumStock,
      needsReorder: material.inventory.availableStock <= material.inventory.reorderPoint
    };

    // Get batch statistics
    const batchStats = {
      totalBatches: material.lotBatches.length,
      activeBatches: material.lotBatches.filter(b => b.status === 'available').length,
      quarantineBatches: material.lotBatches.filter(b => b.status === 'quarantine').length,
      expiredBatches: material.lotBatches.filter(b => b.status === 'expired').length,
      recalledBatches: material.lotBatches.filter(b => b.status === 'recalled').length,
      consumedBatches: material.lotBatches.filter(b => b.status === 'consumed').length,
      expiringBatches: material.getExpiringItems(30).length
    };

    // Get usage statistics
    const usageStats = {
      averageMonthlyUsage: material.usage.averageMonthlyUsage || 0,
      totalUsedThisMonth: material.usage.totalUsedThisMonth || 0,
      totalUsedThisYear: material.usage.totalUsedThisYear || 0,
      lastUsedDate: material.usage.lastUsedDate
    };

    res.render('materials/show', {
      title: `${material.designation} - Details`,
      page: 'materials',
      material,
      specialties,
      categories,
      stockSummary,
      batchStats,
      usageStats
    });
  } catch (err) {
    req.flash('error', 'Failed to load material details: ' + err.message);
    res.redirect('/materials');
  }
};

exports.addArrival = async (req, res) => {
  try {
    const { materialId, lotNumber, quantity, purchasePrice, manufactureDate, expiryDate, sterilizationDate } = req.body;

    const material = await Material.findById(materialId);
    if (!material) {
      return res.status(404).json({ error: 'Material not found' });
    }

    // Create new batch
    const newBatch = {
      lotNumber,
      quantity: parseInt(quantity),
      purchasePrice: parseFloat(purchasePrice),
      manufactureDate: manufactureDate ? new Date(manufactureDate) : undefined,
      expiryDate: expiryDate ? new Date(expiryDate) : undefined,
      sterilizationDate: sterilizationDate ? new Date(sterilizationDate) : undefined,
      receivedDate: new Date(),
      status: 'available'
    };

    // Add to lot batches
    material.lotBatches.push(newBatch);

    // Update current stock
    material.inventory.currentStock += parseInt(quantity);
    material.inventory.lastRestockDate = new Date();

    await material.save();

    req.flash('success', `Arrivage enregistré: ${lotNumber} (${quantity} unités)`);
    res.redirect(`/materials/${materialId}`);
  } catch (err) {
    req.flash('error', 'Erreur lors de l\'enregistrement de l\'arrivage: ' + err.message);
    res.redirect(`/materials/${req.body.materialId}`);
  }
};

exports.deleteArrival = async (req, res) => {
  try {
    const { materialId, batchIndex } = req.body;
    const index = parseInt(batchIndex);

    const material = await Material.findById(materialId);
    if (!material) {
      return res.status(404).json({ error: 'Material not found' });
    }

    if (index < 0 || index >= material.lotBatches.length) {
      req.flash('error', 'Lot not found');
      return res.redirect(`/materials/${materialId}`);
    }

    const batch = material.lotBatches[index];

    // Remove quantity from stock only if available
    if (batch.status === 'available') {
      material.inventory.currentStock -= batch.quantity;
      if (material.inventory.currentStock < 0) {
        material.inventory.currentStock = 0;
      }
    }

    // Remove batch
    material.lotBatches.splice(index, 1);

    await material.save();

    req.flash('success', `Lot ${batch.lotNumber} supprimé avec succès`);
    res.redirect(`/materials/${materialId}`);
  } catch (err) {
    req.flash('error', 'Erreur lors de la suppression du lot: ' + err.message);
    res.redirect(`/materials/${req.body.materialId}`);
  }
};

exports.updateBatchStatus = async (req, res) => {
  try {
    const { materialId, batchIndex, status } = req.body;
    const index = parseInt(batchIndex);

    const material = await Material.findById(materialId);
    if (!material) {
      return res.status(404).json({ error: 'Material not found' });
    }

    if (index < 0 || index >= material.lotBatches.length) {
      req.flash('error', 'Lot not found');
      return res.redirect(`/materials/${materialId}`);
    }

    material.lotBatches[index].status = status;
    await material.save();

    req.flash('success', `Statut du lot mis à jour: ${status}`);
    res.redirect(`/materials/${materialId}`);
  } catch (err) {
    req.flash('error', 'Erreur lors de la mise à jour: ' + err.message);
    res.redirect(`/materials/${req.body.materialId}`);
  }
};
