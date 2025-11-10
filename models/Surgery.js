const mongoose = require("mongoose");

const surgerySchema = new mongoose.Schema({
  caseNumber: {
    type: String,
    required: true,
    unique: true,
    uppercase: true
  },
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Patient",
    required: true
  },
  // Pre-operative Information
  preOperative: {
    diagnosis: {
      primary: {
        type: String,
        required: true
      },
      secondary: [String],
      icdCodes: [String]
    },
    plannedProcedure: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Prestation",
      required: true
    },
    estimatedDuration: {
      type: Number, // minutes
      required: true
    },
    urgency: {
      type: String,
      enum: ["elective", "urgent", "emergency", "life-threatening"],
      required: true
    },
    specialRequirements: [String],
    preOpOrders: String,
    npoStatus: {
      confirmed: Boolean,
      lastIntake: Date
    },
    antibioticProphylaxis: {
      given: Boolean,
      medication: String,
      time: Date
    },
    bloodProducts: {
      crossMatched: Boolean,
      units: Number,
      type: String
    }
  },

  // Surgical Team
  surgicalTeam: {
    primarySurgeon: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Surgeon",
      required: true
    },
    assistantSurgeons: [{
      surgeon: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Surgeon"
      },
      role: String
    }],
    anesthesiologist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MedicalStaff",
      required: true
    },
    additionalStaff: [{
      staff: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "MedicalStaff"
      },
      role: String,
      startTime: Date,
      endTime: Date
    }]
  },

  // Financial Snapshot (Immutable after lock)
  financialSnapshot: {
    surgeonContractType: {
      type: String,
      enum: ["allocation", "percentage", "fixed", "hybrid"],
      required: true
    },
    surgeonRate: {
      type: Number,
      required: true
    },
    procedurePrice: {
      type: Number,
      required: true
    },
    staffRates: [{
      staff: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "MedicalStaff"
      },
      hourlyRate: Number,
      role: String
    }]
  },

  // Operating Room
  operatingRoom: {
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OperatingRoom",
      required: true
    },
    scheduledDate: {
      type: Date,
      required: true
    },
    scheduledStartTime: {
      type: Date,
      required: true
    },
    scheduledEndTime: {
      type: Date,
      required: true
    }
  },

  // Intraoperative Details
  intraOperative: {
    actualStartTime: Date,
    actualEndTime: Date,
    timeoutCompleted: {
      status: Boolean,
      time: Date,
      completedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      }
    },
    incisionTime: Date,
    closureTime: Date,
    procedurePerformed: {
      primary: String,
      additional: [String],
      cptCodes: [String]
    },
    findings: String,
    complications: [{
      type: String,
      severity: {
        type: String,
        enum: ["minor", "moderate", "major", "life-threatening"]
      },
      management: String,
      time: Date
    }],
    specimens: [{
      type: String,
      description: String,
      sentToLab: Boolean,
      labNumber: String
    }],
    implants: [{
      type: String,
      manufacturer: String,
      serialNumber: String,
      lotNumber: String,
      size: String
    }],
    bloodLoss: {
      estimated: Number, // ml
      measured: Number
    },
    urineOutput: Number, // ml
    fluidsGiven: [{
      type: String,
      amount: Number // ml
    }]
  },

  // Materials & Equipment
  consumedMaterials: [{
    material: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Material",
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 1
    },
    priceAtSurgery: {
      type: Number,
      required: true
    },
    lotNumber: String,
    expiryDate: Date,
    isPatientProvided: {
      type: Boolean,
      default: false,
      description: 'Material provided by patient (for payment calculation)'
    }
  }],
  
  // Patient-provided materials cost (for payment calculations)
  patientMaterialsCost: {
    type: Number,
    default: 0,
    description: 'Total cost of materials provided by patient'
  },

  equipment: [{
    device: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Equipment"
    },
    usageMinutes: Number,
    issues: String
  }],

  // Post-operative
  postOperative: {
    recoveryLocation: {
      type: String,
      enum: ["PACU", "ICU", "Ward", "Day Surgery", "Discharged"]
    },
    recoveryStartTime: Date,
    recoveryEndTime: Date,
    complications: [{
      type: String,
      time: Date,
      intervention: String
    }],
    painScore: {
      admission: Number,
      discharge: Number
    },
    dischargeStatus: {
      type: String,
      enum: ["stable", "unstable", "critical"]
    },
    postOpOrders: String
  },
  
  // Actual duration tracking (for payment calculations)
  actualDurationMinutes: {
    type: Number,
    description: 'Actual surgery duration in minutes (for payment calculations)'
  },

  // Billing & Payment
  billing: {
    totalCost: Number,
    breakdown: {
      surgeonFee: Number,
      anesthesiaFee: Number,
      roomFee: Number,
      materialsCost: Number,
      staffCost: Number,
      equipmentCost: Number,
      additionalCharges: [{
        description: String,
        amount: Number
      }]
    },
    insuranceClaim: {
      submitted: Boolean,
      claimNumber: String,
      approvedAmount: Number,
      denialReason: String
    },
    patientCharge: Number,
    paymentStatus: {
      type: String,
      enum: ["pending", "partial", "complete", "insurance_pending"],
      default: "pending"
    },
    invoiceGenerated: Boolean,
    invoiceNumber: String
  },

  // Documentation
  documentation: {
    consentSigned: {
      status: Boolean,
      signedAt: Date,
      witnessName: String
    },
    operativeNote: {
      completed: Boolean,
      completedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Surgeon"
      },
      completedAt: Date,
      content: String
    },
    anesthesiaRecord: {
      completed: Boolean,
      completedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "MedicalStaff"
      },
      completedAt: Date
    },
    nursingNotes: String,
    images: [{
      url: String,
      description: String,
      takenAt: Date
    }]
  },

  // Quality Metrics
  qualityMetrics: {
    surgicalSiteInfection: Boolean,
    readmissionWithin30Days: Boolean,
    mortalityWithin30Days: Boolean,
    returnToOR: Boolean,
    patientSatisfactionScore: Number
  },

  // Administrative
  status: {
    type: String,
    enum: ["scheduled", "pre-op", "in-progress", "post-op", "completed", "cancelled", "postponed"],
    default: "scheduled"
  },
  cancellation: {
    cancelled: Boolean,
    reason: String,
    cancelledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },
    cancelledAt: Date
  },
  locked: {
    type: Boolean,
    default: false
  },
  lockedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  lockedAt: Date,
  auditTrail: [{
    action: String,
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },
    performedAt: Date,
    changes: mongoose.Schema.Types.Mixed
  }],
  notes: String
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance
surgerySchema.index({ patient: 1, "operatingRoom.scheduledDate": -1 });
surgerySchema.index({ "surgicalTeam.primarySurgeon": 1, "operatingRoom.scheduledDate": -1 });
surgerySchema.index({ "operatingRoom.room": 1, "operatingRoom.scheduledDate": 1 });
surgerySchema.index({ status: 1, "operatingRoom.scheduledDate": 1 });
surgerySchema.index({ locked: 1 });

// Calculate surgery duration
surgerySchema.virtual('actualDuration').get(function () {
  if (this.intraOperative?.actualStartTime && this.intraOperative?.actualEndTime) {
    return Math.round((this.intraOperative.actualEndTime - this.intraOperative.actualStartTime) / 60000); // minutes
  }
  return null;
});

// Prevent updates when locked
surgerySchema.pre('save', async function (next) {
  try {
    // Generate case number if not provided (new document)
    if (this.isNew && (!this.caseNumber || this.caseNumber.trim() === '')) {
      const { generateCaseNumber } = require('../utils/codeGenerator');
      this.caseNumber = await generateCaseNumber();
    }
    
    // Prevent updates when locked
    if (this.isModified() && this.locked && !this.isNew) {
      const err = new Error('Cannot modify locked surgery record');
      err.statusCode = 403;
      return next(err);
    }
    next();
  } catch (error) {
    next(error);
  }
});

// Track changes for audit
surgerySchema.pre('save', function (next) {
  if (!this.isNew && this.isModified()) {
    const modifiedFields = this.modifiedPaths();
    if (modifiedFields.length > 0 && this._auditUser) {
      this.auditTrail.push({
        action: 'update',
        performedBy: this._auditUser,
        performedAt: new Date(),
        changes: modifiedFields
      });
    }
  }
  next();
});

module.exports = mongoose.model("Surgery", surgerySchema);
