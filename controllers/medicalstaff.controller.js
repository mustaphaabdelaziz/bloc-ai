const MedicalStaff = require('../models/MedicalStaff');
const FunctionSpecialty = require('../models/Function');

exports.listMedicalStaff = async (req, res) => {
  try {
    const staff = await MedicalStaff.find().populate('functions');
    const functions = await FunctionSpecialty.find();
    res.render('medical-staff/index', {
      title: 'Medical Staff',
      page: 'medicalstaff',
      staff,
      functions
    });
  } catch (err) {
    req.flash('error', 'Failed to load medical staff');
    res.redirect('/');
  }
};

exports.createMedicalStaff = async (req, res) => {
  try {
    const phones = Array.isArray(req.body.phones) ? req.body.phones : [req.body.phones];
    const functions = req.body.functions 
      ? (Array.isArray(req.body.functions) 
          ? req.body.functions.filter(f => f) 
          : (req.body.functions ? [req.body.functions] : []))
      : [];
    
    await MedicalStaff.create({
      employeeId: req.body.employeeId,
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      dateOfBirth: req.body.dateOfBirth,
      gender: req.body.gender,
      contactInfo: {
        phones: phones.filter(p => p),
        email: req.body.email
      },
      professionalInfo: {
        yearsOfExperience: req.body['professionalInfo[yearsOfExperience]'] || 0
      },
      functions: functions
    });

    req.flash('success', 'Medical staff added successfully!');
  } catch (err) { 
    req.flash('error', 'Failed to add medical staff: ' + err.message);
  }
  res.redirect('/medicalstaff');
};

exports.editMedicalStaff = async (req, res) => {
  try {
    const phones = Array.isArray(req.body.phones) ? req.body.phones : [req.body.phones];
    const functions = req.body.functions 
      ? (Array.isArray(req.body.functions) 
          ? req.body.functions.filter(f => f) 
          : (req.body.functions ? [req.body.functions] : []))
      : [];
    
    await MedicalStaff.findByIdAndUpdate(req.body.id, {
      employeeId: req.body.employeeId,
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      dateOfBirth: req.body.dateOfBirth,
      gender: req.body.gender,
      'contactInfo.phones': phones.filter(p => p),
      'contactInfo.email': req.body.email,
  'professionalInfo.yearsOfExperience': req.body['professionalInfo[yearsOfExperience]'] || 0,
      functions: functions
    });

    req.flash('success', 'Medical staff updated successfully!');
  } catch (err) {
    req.flash('error', 'Failed to update medical staff: ' + err.message);
  }
  res.redirect('/medicalstaff');
};

exports.deleteMedicalStaff = async (req, res) => {
  try {
    await MedicalStaff.findByIdAndDelete(req.body.id);

    req.flash('success', 'Medical staff deleted successfully!');
  } catch (err) {
    req.flash('error', 'Failed to delete medical staff: ' + err.message);
  }
  res.redirect('/medicalstaff');
};
