const Surgeon = require('../models/Surgeon');
const Specialty = require('../models/Specialty'); // import Specialty
const { validationResult } = require('express-validator');

exports.listSurgeons = async (req, res) => {
  try {
    // populate nested specialties array -> specialty reference
    const surgeons = await Surgeon.find().populate('specialties.specialty');
    const specialties = await Specialty.find(); // fetch all specialties
    res.render('surgeons/index', {
      title: 'Surgeons',
      page: 'surgeons',
      surgeons,
      specialties // Pass specialties for use in the view!
    });
  } catch (err) {
    req.flash('error', 'Failed to load surgeons');
    res.redirect('/');
  }
};

// Create a new surgeon
exports.createSurgeon = async (req, res) => {
  try {
    // Check validation
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      req.flash('error', errors.array().map(e => e.msg).join('; '));
      return res.redirect('/surgeons');
    }

    // Map form fields to model shape
    const {
      code,
      firstName,
      lastName,
      phone,
      email,
      dateOfBirth,
      contractType
    } = req.body;

    // Single specialty selected in the form -> store in specialties array
    const specialties = req.body.specialty ? [{ specialty: req.body.specialty, isPrimary: true }] : [];

    // contractDetails will come as nested fields if the form uses contractDetails[field]
    const rawCd = req.body.contractDetails || {};
    const contractDetails = {
      allocationRate: rawCd.allocationRate ? Number(rawCd.allocationRate) : undefined,
      percentageRate: rawCd.percentageRate ? Number(rawCd.percentageRate) : undefined,
      fixedSalary: rawCd.fixedSalary ? Number(rawCd.fixedSalary) : undefined,
      overtimeRate: rawCd.overtimeRate ? Number(rawCd.overtimeRate) : undefined,
      nightShiftBonus: rawCd.nightShiftBonus ? Number(rawCd.nightShiftBonus) : undefined,
      weekendBonus: rawCd.weekendBonus ? Number(rawCd.weekendBonus) : undefined,
      emergencyBonus: rawCd.emergencyBonus ? Number(rawCd.emergencyBonus) : undefined,
      validFrom: rawCd.validFrom ? new Date(rawCd.validFrom) : undefined,
      validUntil: rawCd.validUntil ? new Date(rawCd.validUntil) : undefined,
      contractDocument: rawCd.contractDocument || undefined
    };

    const surgeon = new Surgeon({
      code,
      firstName,
      lastName,
      phone,
      email,
      dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
      contractType,
      specialties,
      contractDetails
    });

    await surgeon.save();
    req.flash('success', 'Surgeon created successfully');
  } catch (err) {
    console.error('createSurgeon error', err);
    req.flash('error', 'Failed to create surgeon: ' + (err.message || err));
  }
  res.redirect('/surgeons');
};

// Update existing surgeon
exports.updateSurgeon = async (req, res) => {
  try {
    // validation
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      req.flash('error', errors.array().map(e => e.msg).join('; '));
      return res.redirect('/surgeons');
    }

    const id = req.body.id || req.body._id;
    if (!id) throw new Error('Missing surgeon id');

    const update = {
      code: req.body.code,
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      phone: req.body.phone,
      email: req.body.email,
      dateOfBirth: req.body.dateOfBirth ? new Date(req.body.dateOfBirth) : undefined,
      contractType: req.body.contractType
    };

    if (req.body.specialty) {
      update.specialties = [{ specialty: req.body.specialty, isPrimary: true }];
    }

    const rawCd = req.body.contractDetails || {};
    const contractDetails = {
      allocationRate: rawCd.allocationRate ? Number(rawCd.allocationRate) : undefined,
      percentageRate: rawCd.percentageRate ? Number(rawCd.percentageRate) : undefined,
      fixedSalary: rawCd.fixedSalary ? Number(rawCd.fixedSalary) : undefined,
      overtimeRate: rawCd.overtimeRate ? Number(rawCd.overtimeRate) : undefined,
      nightShiftBonus: rawCd.nightShiftBonus ? Number(rawCd.nightShiftBonus) : undefined,
      weekendBonus: rawCd.weekendBonus ? Number(rawCd.weekendBonus) : undefined,
      emergencyBonus: rawCd.emergencyBonus ? Number(rawCd.emergencyBonus) : undefined,
      validFrom: rawCd.validFrom ? new Date(rawCd.validFrom) : undefined,
      validUntil: rawCd.validUntil ? new Date(rawCd.validUntil) : undefined,
      contractDocument: rawCd.contractDocument || undefined
    };

    // Only set contractDetails if any value was provided
    if (Object.keys(rawCd).length > 0) {
      update.contractDetails = contractDetails;
    }

    await Surgeon.findByIdAndUpdate(id, update, { new: true, runValidators: true });
    req.flash('success', 'Surgeon updated successfully');
  } catch (err) {
    console.error('updateSurgeon error', err);
    req.flash('error', 'Failed to update surgeon: ' + (err.message || err));
  }
  res.redirect('/surgeons');
};

// Delete surgeon
exports.deleteSurgeon = async (req, res) => {
  try {
    const id = req.body.id;
    if (!id) throw new Error('Missing surgeon id');
    await Surgeon.findByIdAndDelete(id);
    req.flash('success', 'Surgeon deleted successfully');
  } catch (err) {
    console.error('deleteSurgeon error', err);
    req.flash('error', 'Failed to delete surgeon: ' + (err.message || err));
  }
  res.redirect('/surgeons');
};
