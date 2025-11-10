const mongoose = require("mongoose");

const categoryMaterielSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true
  },
  designation: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  active: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
categoryMaterielSchema.index({ code: 1, active: 1 });
categoryMaterielSchema.index({ designation: 1 });

module.exports = mongoose.model("CategoryMateriel", categoryMaterielSchema);
