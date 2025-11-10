const Specialty = require('../models/Specialty');

exports.listSpecialties = async (req, res) => {
  const specialties = await Specialty.find();
  res.render('specialties/index', {
    title: 'Specialties',
    page: 'specialties',
    specialties
  });
};

exports.createSpecialty = async (req, res) => {
  try {
    await Specialty.create({
      code: req.body.code,
      name: req.body.name,
      description: req.body.description
    });
    req.flash('success', 'Specialty added!');
  } catch (e) {
    req.flash('error', 'Failed to add specialty.');
  }
  res.redirect('/specialties');
};

exports.editSpecialty = async (req, res) => {
  try {
    await Specialty.findByIdAndUpdate(req.body.id, {
      code: req.body.code,
      name: req.body.name,
      description: req.body.description
    });
    req.flash('success', 'Specialty updated!');
  } catch (e) {
    req.flash('error', 'Failed to update specialty.');
  }
  res.redirect('/specialties');
};

exports.deleteSpecialty = async (req, res) => {
  try {
    await Specialty.findByIdAndDelete(req.body.id);
    req.flash('success', 'Specialty deleted!');
  } catch (e) {
    req.flash('error', 'Failed to delete specialty.');
  }
  res.redirect('/specialties');
};
