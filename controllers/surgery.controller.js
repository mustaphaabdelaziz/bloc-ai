const Surgery = require('../models/Surgery');
const Patient = require('../models/Patient');
const Surgeon = require('../models/Surgeon');
const MedicalStaff = require('../models/MedicalStaff');
const Material = require('../models/Material');
const Prestation = require('../models/Prestation');
const OperatingRoom = require('../models/OperatingRoom');
const Specialty = require('../models/Specialty');

exports.listSurgeries = async (req, res) => {
  try {
    const surgeries = await Surgery.find()
      .populate('patient')
      .populate('surgicalTeam.primarySurgeon')
      .populate('preOperative.plannedProcedure')
      .populate('operatingRoom.room')
      .sort({ 'operatingRoom.scheduledDate': -1 });
    
    const patients = await Patient.find();
  // Ensure surgeon documents have their specialties populated
  const surgeons = await Surgeon.find().populate('specialties.specialty');
    const staff = await MedicalStaff.find().populate('functions');
    const materials = await Material.find();
    const prestations = await Prestation.find().populate('specialty');
    const rooms = await OperatingRoom.find({ active: true });
    const specialties = await Specialty.find();

    res.render('surgeries/index', {
      title: 'Surgeries',
      page: 'surgeries',
      surgeries,
      patients,
      surgeons,
      staff,
      materials,
      prestations,
      rooms,
      specialties
    });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to load surgeries');
    res.redirect('/');
  }
};

exports.createSurgery = async (req, res) => {
  try {
    // Get surgeon and prestation details for financial snapshot
    const surgeon = await Surgeon.findById(req.body.primarySurgeon);
    const prestation = await Prestation.findById(req.body.plannedProcedure);
    
    // Generate case number (YYYY/XXXXX format using current year and 5-digit counter)
    const year = new Date().getFullYear();
    const count = await Surgery.countDocuments({ caseNumber: new RegExp(`^${year}/`) });
    const caseNumber = `${year}/${String(count + 1).padStart(5, '0')}`;
    
    // Combine date with times into proper DateTime objects
    const scheduledDate = new Date(req.body.scheduledDate);
    const [startHour, startMin] = (req.body.scheduledStartTime || '00:00').split(':');
    const [endHour, endMin] = (req.body.scheduledEndTime || '00:00').split(':');
    
    const scheduledStartTime = new Date(scheduledDate);
    scheduledStartTime.setHours(parseInt(startHour, 10), parseInt(startMin, 10), 0, 0);
    
    const scheduledEndTime = new Date(scheduledDate);
    scheduledEndTime.setHours(parseInt(endHour, 10), parseInt(endMin, 10), 0, 0);
    
    // Build medical staff array with rates
    const medicalStaffArray = [];
    if (req.body.staffMember && Array.isArray(req.body.staffMember)) {
      for (let i = 0; i < req.body.staffMember.length; i++) {
        const staffMember = await MedicalStaff.findById(req.body.staffMember[i]);
        if (staffMember) {
          medicalStaffArray.push({
            staff: req.body.staffMember[i],
            role: req.body.staffRole[i] || 'assistant',
            rateAtSurgery: staffMember.employment?.hourlyRate || 0
          });
        }
      }
    }

    // Build materials array with current prices
    const materialsArray = [];
    if (req.body.material && Array.isArray(req.body.material)) {
      for (let i = 0; i < req.body.material.length; i++) {
        const material = await Material.findById(req.body.material[i]);
        if (material) {
          materialsArray.push({
            material: req.body.material[i],
            quantity: req.body.materialQty[i] || 1,
            priceAtSurgery: material.pricing?.sellingPrice || 0
          });
        }
      }
    }

    await Surgery.create({
      caseNumber: caseNumber,
      patient: req.body.patient,
      
      preOperative: {
        diagnosis: {
          primary: req.body.primaryDiagnosis
        },
        plannedProcedure: req.body.plannedProcedure,
        estimatedDuration: prestation.duration?.standard || 60,
        urgency: req.body.urgency
      },

      surgicalTeam: {
        primarySurgeon: req.body.primarySurgeon,
        anesthesiologist: req.body.anesthesiologist,
        additionalStaff: medicalStaffArray
      },

      // Snapshot of relevant surgeon financial data (use contractDetails with fallback to legacy top-level fields)
      financialSnapshot: {
        surgeonContractType: surgeon.contractType,
        surgeonRate: (function() {
          const allocationRate = surgeon.contractDetails?.allocationRate ?? surgeon.allocationRate ?? 0;
          const percentageRate = surgeon.contractDetails?.percentageRate ?? surgeon.percentageRate ?? 0;
          return surgeon.contractType === 'allocation' ? allocationRate : percentageRate;
        })(),
        procedurePrice: prestation.pricing?.basePrice || 0,
        staffRates: medicalStaffArray.map(s => ({
          staff: s.staff,
          hourlyRate: s.rateAtSurgery,
          role: s.role
        }))
      },

      operatingRoom: {
        room: req.body.operatingRoom,
        scheduledDate: scheduledDate,
        scheduledStartTime: scheduledStartTime,
        scheduledEndTime: scheduledEndTime
      },

      consumedMaterials: materialsArray,

      status: 'scheduled',
      
      documentation: {
        consentSigned: {
          status: req.body.consentSigned === 'on'
        }
      }
    });

    req.flash('success', 'Surgery scheduled successfully!');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to create surgery: ' + err.message);
  }
  res.redirect('/surgeries');
};

exports.viewSurgery = async (req, res) => {
  try {
    const surgery = await Surgery.findById(req.params.id)
      .populate('patient')
      .populate('surgicalTeam.primarySurgeon')
      .populate('surgicalTeam.anesthesiologist')
      .populate('surgicalTeam.additionalStaff.staff')
      .populate('preOperative.plannedProcedure')
      .populate('operatingRoom.room')
      .populate('consumedMaterials.material');

    res.render('surgeries/view', {
      title: 'Surgery Details',
      page: 'surgeries',
      surgery
    });
  } catch (err) {
    req.flash('error', 'Failed to load surgery details');
    res.redirect('/surgeries');
  }
};

exports.updateSurgeryStatus = async (req, res) => {
  try {
    if (!req.body.id || req.body.id.trim() === '') {
      req.flash('error', 'Invalid surgery ID');
      return res.redirect('/surgeries');
    }

    const surgery = await Surgery.findById(req.body.id);
    
    if (!surgery) {
      req.flash('error', 'Surgery not found');
      return res.redirect('/surgeries');
    }

    if (surgery.locked) {
      req.flash('error', 'Cannot update locked surgery!');
      return res.redirect('/surgeries');
    }

    await Surgery.findByIdAndUpdate(req.body.id, {
      status: req.body.status,
      'intraOperative.actualStartTime': req.body.actualStartTime || surgery.intraOperative?.actualStartTime,
      'intraOperative.actualEndTime': req.body.actualEndTime || surgery.intraOperative?.actualEndTime
    });

    req.flash('success', 'Surgery status updated!');
  } catch (err) {
    req.flash('error', 'Failed to update surgery: ' + err.message);
  }
  res.redirect('/surgeries');
};

exports.lockSurgery = async (req, res) => {
  try {
    if (!req.body.id || req.body.id.trim() === '') {
      req.flash('error', 'Invalid surgery ID');
      return res.redirect('/surgeries');
    }

    await Surgery.findByIdAndUpdate(req.body.id, {
      locked: true,
      lockedBy: req.user._id,
      lockedAt: new Date()
    });
    req.flash('success', 'Surgery locked for financial closure!');
  } catch (err) {
    req.flash('error', 'Failed to lock surgery: ' + err.message);
  }
  res.redirect('/surgeries');
};

exports.unlockSurgery = async (req, res) => {
  try {
    if (!req.body.id || req.body.id.trim() === '') {
      req.flash('error', 'Invalid surgery ID');
      return res.redirect('/surgeries');
    }

    if (req.user.role !== 'admin') {
      req.flash('error', 'Only admins can unlock surgeries!');
      return res.redirect('/surgeries');
    }

    await Surgery.findByIdAndUpdate(req.body.id, {
      locked: false,
      lockedBy: null,
      lockedAt: null
    });
    req.flash('success', 'Surgery unlocked!');
  } catch (err) {
    req.flash('error', 'Failed to unlock surgery: ' + err.message);
  }
  res.redirect('/surgeries');
};

exports.deleteSurgery = async (req, res) => {
  try {
    if (!req.body.id || req.body.id.trim() === '') {
      req.flash('error', 'Invalid surgery ID');
      return res.redirect('/surgeries');
    }

    const surgery = await Surgery.findById(req.body.id);
    
    if (!surgery) {
      req.flash('error', 'Surgery not found');
      return res.redirect('/surgeries');
    }

    if (surgery.locked) {
      req.flash('error', 'Cannot delete locked surgery!');
      return res.redirect('/surgeries');
    }

    await Surgery.findByIdAndDelete(req.body.id);
    req.flash('success', 'Surgery deleted successfully!');
  } catch (err) {
    req.flash('error', 'Failed to delete surgery: ' + err.message);
  }
  res.redirect('/surgeries');
};
