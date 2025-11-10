const CategoryMateriel = require('../models/CategoryMateriel');
const { validationResult } = require('express-validator');

// List all categories
exports.listCategories = async (req, res) => {
  try {
    const categories = await CategoryMateriel.find().sort({ code: 1 });
    res.render('categories/index', {
      title: 'Categories Matériel',
      page: 'categories',
      categories
    });
  } catch (err) {
    console.error('listCategories error', err);
    req.flash('error', 'Failed to load categories');
    res.redirect('/');
  }
};

// Create new category
exports.createCategory = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      req.flash('error', errors.array().map(e => e.msg).join('; '));
      return res.redirect('/categories');
    }

    const { code, designation, description } = req.body;

    const category = new CategoryMateriel({
      code,
      designation,
      description
    });

    await category.save();
    req.flash('success', 'Catégorie créée avec succès');
  } catch (err) {
    console.error('createCategory error', err);
    if (err.code === 11000) {
      req.flash('error', 'Le code de catégorie doit être unique');
    } else {
      req.flash('error', 'Failed to create category: ' + (err.message || err));
    }
  }
  res.redirect('/categories');
};

// Update existing category
exports.updateCategory = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      req.flash('error', errors.array().map(e => e.msg).join('; '));
      return res.redirect('/categories');
    }

    const id = req.body.id || req.body._id;
    if (!id) throw new Error('Missing category id');

    const update = {
      code: req.body.code,
      designation: req.body.designation,
      description: req.body.description
    };

    await CategoryMateriel.findByIdAndUpdate(id, update, { new: true, runValidators: true });
    req.flash('success', 'Catégorie mise à jour avec succès');
  } catch (err) {
    console.error('updateCategory error', err);
    if (err.code === 11000) {
      req.flash('error', 'Le code de catégorie doit être unique');
    } else {
      req.flash('error', 'Failed to update category: ' + (err.message || err));
    }
  }
  res.redirect('/categories');
};

// Delete category
exports.deleteCategory = async (req, res) => {
  try {
    const id = req.body.id;
    if (!id) throw new Error('Missing category id');
    await CategoryMateriel.findByIdAndDelete(id);
    req.flash('success', 'Catégorie supprimée avec succès');
  } catch (err) {
    console.error('deleteCategory error', err);
    req.flash('error', 'Failed to delete category: ' + (err.message || err));
  }
  res.redirect('/categories');
};

// Get all categories (for API/dropdown)
exports.getAllCategories = async (req, res) => {
  try {
    const categories = await CategoryMateriel.find({ active: true }).sort({ designation: 1 });
    res.json(categories);
  } catch (err) {
    console.error('getAllCategories error', err);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
};
