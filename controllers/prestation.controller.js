const Prestation = require('../models/Prestation');
const Specialty = require('../models/Specialty');
const { formatDZCurrency } = require('../utils/currencyFormatter');

// Generate prestation code based on specialty
async function generatePrestationCode(specialtyId) {
  try {
    const specialty = await Specialty.findById(specialtyId);
    if (!specialty) {
      return null;
    }

    // Extract 3-letter code from specialty code
    const specialtyCode = specialty.code.substring(0, 3).toUpperCase();

    // Find the highest number for this specialty
    const lastPrestation = await Prestation.findOne({
      code: new RegExp(`^CO-${specialtyCode}-`)
    }).sort({ code: -1 });

    let nextNumber = 1;
    if (lastPrestation) {
      const match = lastPrestation.code.match(/CO-[A-Z]+-(\d+)/);
      if (match) {
        nextNumber = parseInt(match[1]) + 1;
      }
    }

    // Format with leading zeros (XXXX1 = 0001, 0002, etc.)
    const formattedNumber = String(nextNumber).padStart(4, '0');
    return `CO-${specialtyCode}-${formattedNumber}`;
  } catch (err) {
    console.error('Error generating prestation code:', err);
    return null;
  }
}

exports.generateCode = async (req, res) => {
  try {
    const { specialtyId } = req.body;
    const code = await generatePrestationCode(specialtyId);
    if (code) {
      res.json({ success: true, code });
    } else {
      res.json({ success: false, message: 'Unable to generate code' });
    }
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
};

exports.listPrestations = async (req, res) => {
  try {
    const prestations = await Prestation.find().populate('specialty');
    const specialties = await Specialty.find();
    
    // Format prices for display
    const formattedPrestations = prestations.map(p => {
      const prestationObj = p.toObject();
      if (prestationObj.pricing && prestationObj.pricing.priceExcludingVAT) {
        prestationObj.pricing.priceExcludingVATFormatted = formatDZCurrency(prestationObj.pricing.priceExcludingVAT);
      }
      return prestationObj;
    });
    
    res.render('prestations/index', {
      title: 'Prestations',
      page: 'prestations',
      prestations: formattedPrestations,
      specialties
    });
  } catch (err) {
    req.flash('error', 'Failed to load prestations');
    res.redirect('/');
  }
};

exports.createPrestation = async (req, res) => {
  try {
    // Generate code based on specialty
    const code = await generatePrestationCode(req.body.specialty);
    if (!code) {
      req.flash('error', 'Failed to generate prestation code');
      return res.redirect('/prestations');
    }

    await Prestation.create({
      code: code,
      designation: req.body.designation,
      description: req.body.description || '',
      specialty: req.body.specialty,
      duration: req.body.duration,
      pricing: {
        priceExcludingVAT: req.body.priceExcludingVAT,
        vat: req.body.vat || 0,
        costPerUnit: req.body.costPerUnit || 0,
        emergencyFees: req.body.emergencyFees || 0,
        overtimeUnit: req.body.overtimeUnit || 0
      }
    });
    req.flash('success', 'Prestation added successfully!');
  } catch (err) {
    req.flash('error', 'Failed to add prestation: ' + err.message);
  }
  res.redirect('/prestations');
};

exports.editPrestation = async (req, res) => {
  try {
    await Prestation.findByIdAndUpdate(req.body.id, {
      code: req.body.code,
      designation: req.body.designation,
      description: req.body.description || '',
      specialty: req.body.specialty,
      duration: req.body.duration,
      'pricing.priceExcludingVAT': req.body.priceExcludingVAT,
      'pricing.vat': req.body.vat || 0,
      'pricing.costPerUnit': req.body.costPerUnit || 0,
      'pricing.emergencyFees': req.body.emergencyFees || 0,
      'pricing.overtimeUnit': req.body.overtimeUnit || 0
    });
    req.flash('success', 'Prestation updated successfully!');
  } catch (err) {
    req.flash('error', 'Failed to update prestation: ' + err.message);
  }
  res.redirect('/prestations');
};

exports.deletePrestation = async (req, res) => {
  try {
    await Prestation.findByIdAndDelete(req.body.id);
    req.flash('success', 'Prestation deleted successfully!');
  } catch (err) {
    req.flash('error', 'Failed to delete prestation: ' + err.message);
  }
  res.redirect('/prestations');
};
