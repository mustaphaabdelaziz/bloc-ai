const mongoose = require("mongoose");

const patientSchema = new mongoose.Schema({
  medicalRecordNumber: {
    type: String,
    required: true,
    unique: true,
    uppercase: true
  },
  nationalId: {
    type: String,
    required: true,
    unique: true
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
  middleName: {
    type: String,
    trim: true
  },
  fathersName: {
    type: String,
    trim: true
  },
  presumedDate: {
    type: Boolean,
    default: false  // if true, only year is significant for dateOfBirth
  },
  dateOfBirth: {
    type: Date,
    required: true
  },
  age: {
    type: Number // Calculated field
  },
  gender: {
    type: String,
    enum: ["male", "female", "other"],
    required: true
  },
  bloodType: {
    type: String,
    enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "unknown"],
    default: "unknown"
  },
  weight: {
    value: Number, // in kg
    lastUpdated: Date
  },
  height: {
    value: Number, // in cm
    lastUpdated: Date
  },
  bmi: Number, // Calculated
  contactInfo: {
    phone: {
      type: String,
      required: true
    },
    alternativePhone: String,
    email: String,
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: String
    }
  },
  emergencyContact: {
    name: {
      type: String,
      required: true
    },
    relationship: {
      type: String,
      required: true
    },
    phone: {
      type: String,
      required: true
    },
    alternativePhone: String
  },
  insurance: {
    provider: String,
    policyNumber: String,
    groupNumber: String,
    validUntil: Date,
    coverageType: String,
    copayAmount: Number,
    preAuthRequired: Boolean
  },
  medicalHistory: {
    allergies: [{
      allergen: String,
      reaction: String,
      severity: {
        type: String,
        enum: ["mild", "moderate", "severe", "life-threatening"]
      }
    }],
    chronicConditions: [{
      condition: String,
      diagnosedDate: Date,
      status: {
        type: String,
        enum: ["active", "resolved", "managed"]
      }
    }],
    medications: [{
      name: String,
      dosage: String,
      frequency: String,
      startDate: Date,
      endDate: Date,
      prescribedBy: String
    }],
    previousSurgeries: [{
      procedure: String,
      date: Date,
      hospital: String,
      surgeon: String,
      complications: String
    }],
    immunizations: [{
      vaccine: String,
      date: Date,
      nextDue: Date
    }]
  },
  riskFactors: {
    smoking: {
      type: String,
      enum: ["never", "former", "current", "unknown"],
      default: "unknown"
    },
    alcohol: {
      type: String,
      enum: ["never", "occasional", "moderate", "heavy", "unknown"],
      default: "unknown"
    },
    drugUse: {
      type: String,
      enum: ["never", "former", "current", "unknown"],
      default: "unknown"
    },
    pregnancy: {
      status: {
        type: String,
        enum: ["not_applicable", "not_pregnant", "pregnant", "unknown"],
        default: "unknown"
      },
      dueDate: Date
    },
    familyHistory: [{
      condition: String,
      relationship: String
    }]
  },
  consent: {
    generalTreatment: {
      given: Boolean,
      date: Date,
      witnessName: String
    },
    dataSharing: {
      given: Boolean,
      date: Date
    },
    photography: {
      given: Boolean,
      date: Date
    }
  },
  surgeries: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "Surgery"
  }],
  flags: {
    vip: {
      type: Boolean,
      default: false
    },
    doNotResuscitate: {
      type: Boolean,
      default: false
    },
    infectiousDisease: {
      type: Boolean,
      default: false
    },
    fallRisk: {
      type: Boolean,
      default: false
    }
  },
  notes: String,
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
patientSchema.index({ lastName: 1, firstName: 1 });
patientSchema.index({ "contactInfo.phone": 1 });

// Auto-generate MRN before save
patientSchema.pre('save', async function (next) {
  try {
    // Only generate MRN if this is a new document and MRN is not set
    if (this.isNew && !this.medicalRecordNumber) {
      const currentYear = new Date().getFullYear();
      // Find the highest sequence number for this year
      const lastPatient = await this.constructor.findOne(
        { medicalRecordNumber: { $regex: `^PAT-${currentYear}-` } },
        { medicalRecordNumber: 1 }
      ).sort({ medicalRecordNumber: -1 }).limit(1).lean();
      
      let nextSequence = 1;
      if (lastPatient && lastPatient.medicalRecordNumber) {
        const match = lastPatient.medicalRecordNumber.match(/PAT-\d+-(\d+)/);
        if (match) {
          nextSequence = parseInt(match[1]) + 1;
        }
      }
      
      // Format as PAT-YYYY-XXXXX (5 digits)
      this.medicalRecordNumber = `PAT-${currentYear}-${String(nextSequence).padStart(5, '0')}`;
    }

    // Calculate age
    if (this.dateOfBirth) {
      const ageDiff = Date.now() - this.dateOfBirth.getTime();
      const ageDate = new Date(ageDiff);
      this.age = Math.abs(ageDate.getUTCFullYear() - 1970);
    }

    // Calculate BMI
    if (this.weight?.value && this.height?.value) {
      const heightInMeters = this.height.value / 100;
      this.bmi = Math.round((this.weight.value / (heightInMeters * heightInMeters)) * 10) / 10;
    }

    next();
  } catch (err) {
    console.error('Error in patient pre-save hook:', err);
    // Fallback: use timestamp-based MRN
    if (!this.medicalRecordNumber) {
      this.medicalRecordNumber = `PAT-${new Date().getFullYear()}-${Date.now() % 100000}`;
    }
    next();
  }
});

// Virtual for full name
patientSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.middleName ? this.middleName + ' ' : ''}${this.lastName}`;
});

module.exports = mongoose.model("Patient", patientSchema);
