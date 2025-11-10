const Patient = require('../models/Patient');

exports.listPatients = async (req, res) => {
  try {
    const patients = await Patient.find();
    res.render('patients/index', {
      title: 'Patients',
      page: 'patients',
      patients
    });
  } catch (err) {
    req.flash('error', 'Failed to load patients');
    res.redirect('/');
  }
};

exports.createPatient = async (req, res) => {
  try {
    // Prepare dateOfBirth: if presumedDate is true, set to Jan 1 of the year
    let dateOfBirth = new Date(req.body.dateOfBirth);
    if (req.body.presumedDate === 'on' || req.body.presumedDate === true) {
      // Only year is provided; set to Jan 1 of that year for storage
      const year = dateOfBirth.getFullYear();
      dateOfBirth = new Date(year, 0, 1);
    }

    const patient = new Patient({
      // MRN is auto-generated in pre-save hook; do not include it here
      nationalId: req.body.nationalId,
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      middleName: req.body.middleName,
      fathersName: req.body.fathersName,
      presumedDate: req.body.presumedDate === 'on' || req.body.presumedDate === true,
      dateOfBirth: dateOfBirth,
      gender: req.body.gender,
      bloodType: req.body.bloodType,
      contactInfo: {
        phone: req.body.phone,
        email: req.body.email,
        address: {
          street: req.body.street,
          city: req.body.city,
          zipCode: req.body.zipCode
        }
      },
      emergencyContact: {
        name: req.body.emergencyName,
        relationship: req.body.emergencyRelationship,
        phone: req.body.emergencyPhone
      }
    });

    // Save patient - pre-save hook will generate MRN
    // validateBeforeSave: false allows pre-save hook to run before validation
    await patient.save({ validateBeforeSave: false });

    // Check if request is AJAX
  
    req.flash('success', 'Patient added successfully!');
  } catch (err) {
    console.error('Error creating patient:', err);
    // Check if request is AJAX
    if (req.headers['x-requested-with'] === 'XMLHttpRequest' || req.accepts('json')) {
      return res.status(400).json({ success: false, message: 'Failed to add patient: ' + err.message });
    }

    req.flash('error', 'Failed to add patient: ' + err.message);
  }
  res.redirect('/patients');
};

exports.editPatient = async (req, res) => {
  try {
    // Prepare dateOfBirth: if presumedDate is true, set to Jan 1 of the year
    let dateOfBirth = new Date(req.body.dateOfBirth);
    if (req.body.presumedDate === 'on' || req.body.presumedDate === true) {
      const year = dateOfBirth.getFullYear();
      dateOfBirth = new Date(year, 0, 1);
    }

    await Patient.findByIdAndUpdate(req.body.id, {
      nationalId: req.body.nationalId,
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      middleName: req.body.middleName,
      fathersName: req.body.fathersName,
      presumedDate: req.body.presumedDate === 'on' || req.body.presumedDate === true,
      dateOfBirth: dateOfBirth,
      gender: req.body.gender,
      bloodType: req.body.bloodType,
      'contactInfo.phone': req.body.phone,
      'contactInfo.email': req.body.email,
      'emergencyContact.name': req.body.emergencyName,
      'emergencyContact.relationship': req.body.emergencyRelationship,
      'emergencyContact.phone': req.body.emergencyPhone
    });

    

    req.flash('success', 'Patient updated successfully!');
  } catch (err) {
    // Check if request is AJAX
    if (req.headers['x-requested-with'] === 'XMLHttpRequest' || req.accepts('json')) {
      return res.status(400).json({ success: false, message: 'Failed to update patient: ' + err.message });
    }

    req.flash('error', 'Failed to update patient: ' + err.message);
  }
  res.redirect('/patients');
};

exports.deletePatient = async (req, res) => {
  try {
    await Patient.findByIdAndDelete(req.body.id);

    // Check if request is AJAX
    if (req.headers['x-requested-with'] === 'XMLHttpRequest' || req.accepts('json')) {
      return res.json({ success: true, message: 'Patient deleted successfully!' });
    }

    req.flash('success', 'Patient deleted successfully!');
  } catch (err) {
    // Check if request is AJAX
    if (req.headers['x-requested-with'] === 'XMLHttpRequest' || req.accepts('json')) {
      return res.status(400).json({ success: false, message: 'Failed to delete patient: ' + err.message });
    }

    req.flash('error', 'Failed to delete patient: ' + err.message);
  }
  res.redirect('/patients');
};
