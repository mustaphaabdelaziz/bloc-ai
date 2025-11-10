const mongoose = require('mongoose');

const surgeonContractSchema = new mongoose.Schema({
  surgeon: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MedicalStaff',
    required: true
  },
  
  contractMethod: {
    type: Number,
    required: true,
    enum: [1, 2],
    description: '1 = Operating Room Allocation, 2 = Percentage'
  },
  
  // Method 1 specific settings
  method1Settings: {
    allocationRateOverride: {
      type: Number,
      description: 'Override global allocation rate for this surgeon'
    },
    personnelRateOverride: {
      type: Number,
      description: 'Override global personnel rate'
    }
  },
  
  // Method 2 specific settings
  method2Settings: {
    surgeonRate: {
      type: Number,
      min: 0,
      max: 1,
      description: "Surgeon's percentage rate (e.g., 0.70 for 70%)"
    },
    clinicRate: {
      type: Number,
      min: 0,
      max: 1,
      description: "Clinic's percentage rate (e.g., 0.30 for 30%)"
    }
  },
  
  startDate: {
    type: Date,
    required: true,
    default: Date.now
  },
  
  endDate: {
    type: Date,
    description: 'Leave empty for ongoing contracts'
  },
  
  isActive: {
    type: Boolean,
    default: true
  },
  
  notes: {
    type: String
  }
}, {
  timestamps: true
});

// Validate that rates add up correctly for Method 2
surgeonContractSchema.pre('save', function(next) {
  if (this.contractMethod === 2) {
    if (!this.method2Settings.surgeonRate || !this.method2Settings.clinicRate) {
      return next(new Error('Method 2 requires both surgeon and clinic rates'));
    }
    
    const total = this.method2Settings.surgeonRate + this.method2Settings.clinicRate;
    if (Math.abs(total - 1.0) > 0.01) {
      return next(new Error('Surgeon rate + Clinic rate must equal 1.0 (100%)'));
    }
  }
  next();
});

// Static method to get active contract for a surgeon
surgeonContractSchema.statics.getActiveBySurgeon = async function(surgeonId) {
  const now = new Date();
  return await this.findOne({
    surgeon: surgeonId,
    isActive: true,
    startDate: { $lte: now },
    $or: [
      { endDate: { $exists: false } },
      { endDate: null },
      { endDate: { $gte: now } }
    ]
  }).populate('surgeon');
};

// Instance method to check if contract is currently valid
surgeonContractSchema.methods.isCurrentlyValid = function() {
  const now = new Date();
  if (!this.isActive) return false;
  if (this.startDate > now) return false;
  if (this.endDate && this.endDate < now) return false;
  return true;
};

module.exports = mongoose.model('SurgeonContract', surgeonContractSchema);
