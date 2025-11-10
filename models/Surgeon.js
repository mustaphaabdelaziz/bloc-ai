const mongoose = require("mongoose");

const surgeonSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true
  },
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  lastName: {
    type: String,
    required: true,
    trim: true
  },
  dateOfBirth: {
    type: Date,
    required: true
  },
  phone: {
    type: String,
    required: true
  },
  
  email: {
    type: String,
    required: true,
    lowercase: true
  },

  specialties: [{
    specialty: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Specialty",
      required: true
    },
  }],
 
  contractType: {
    type: String,
    enum: ["allocation", "percentage", "fixed", "hybrid"],
    required: true
  },
  contractDetails: {
    allocationRate: Number, // Per hour
    percentageRate: Number, // 0-100

    validFrom: {
      type: Date,
      required: true
    },
    validUntil: Date,
    contractDocument: String // File path/URL
  },
  performanceMetrics: {
    totalSurgeries: {
      type: Number,
      default: 0
    },
    successRate: {
      type: Number,
      default: 0
    },
    averageDuration: {
      type: Number,
      default: 0
    },
    patientSatisfaction: {
      type: Number,
      default: 0
    },
    complicationRate: {
      type: Number,
      default: 0
    },
    lastEvaluationDate: Date
  },
  privileges: [{
    procedure: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Prestation"
    },
    grantedDate: Date,
    expiryDate: Date,
    restrictionLevel: {
      type: String,
      enum: ["full", "supervised", "assist_only"]
    }
  }],
  notes: String,
  active: {
    type: Boolean,
    default: true
  },
  deactivationReason: String,
  deactivationDate: Date
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
surgeonSchema.index({ code: 1, active: 1 });
surgeonSchema.index({ "specialties.specialty": 1 });
surgeonSchema.index({ lastName: 1, firstName: 1 });

// Virtual for full name
surgeonSchema.virtual('fullName').get(function () {
  return `Dr. ${this.firstName} ${this.lastName}`;
});


// Backward-compatible virtuals for legacy code
// alias allocationRate -> contractDetails.allocationRate
surgeonSchema.virtual('allocationRate').get(function () {
  return (this.contractDetails && this.contractDetails.allocationRate) || 0;
});

// alias percentageRate -> contractDetails.percentageRate
surgeonSchema.virtual('percentageRate').get(function () {
  return (this.contractDetails && this.contractDetails.percentageRate) || 0;
});

// alias fixedSalary -> contractDetails.fixedSalary
surgeonSchema.virtual('fixedSalary').get(function () {
  return (this.contractDetails && this.contractDetails.fixedSalary) || 0;
});

// alias specialty -> primary specialty (for code expecting single specialty)
surgeonSchema.virtual('specialty').get(function () {
  try {
    if (this.specialties && this.specialties.length) {
      const primary = this.specialties.find(s => s.isPrimary) || this.specialties[0];
      return primary ? primary.specialty : undefined;
    }
    return this.specialty;
  } catch (e) {
    return undefined;
  }
});

module.exports = mongoose.model("Surgeon", surgeonSchema);
