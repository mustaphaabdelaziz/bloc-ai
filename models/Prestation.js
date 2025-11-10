const mongoose = require("mongoose");

const prestationSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true
  },
  designation: {
    type: String,
    required: true
  },
  description: String,
 
  specialty: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Specialty",
    required: true
  },
  duration: {
   type:Number, // in minutes
   required:true
  },
  pricing: {
    priceExcludingVAT: {
      type: Number,
      required: true
    },
    vat: {
      type: Number,
      default: 0
    },
    costPerUnit: {
      type: Number,
      default: 0
    },
    emergencyFees: {
      type: Number,
      default: 0
    },
    weekendSurcharge: {
      type: Number,
      default: 0
    },
    exceededDurationUnit: {
      type: Number, // in minutes
      default: 0
    },
    overtimeUnit: {
      type: Number, // in minutes per unit
      default: 0
    }
  },

  standardMaterials: [{
    material: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Material"
    },
    standardQuantity: Number,
    mandatory: Boolean
  }],


  active: {
    type: Boolean,
    default: true
  },
  notes: String
}, {
  timestamps: true
});

// Indexes
prestationSchema.index({ cptCode: 1 });
prestationSchema.index({ specialty: 1, active: 1 });

// Calculate total duration
prestationSchema.virtual('totalDuration').get(function () {
  return this.duration.setup + this.duration.standard + this.duration.cleanup;
});

module.exports = mongoose.model("Prestation", prestationSchema);
