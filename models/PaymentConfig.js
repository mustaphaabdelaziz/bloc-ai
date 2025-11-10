const mongoose = require('mongoose');

const paymentConfigSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    default: 'Default Payment Configuration'
  },
  
  // Method 1: Operating Room Allocation
  method1: {
    allocationRate: {
      type: Number,
      required: true,
      default: 0, // Per unit of time (e.g., per hour)
      description: 'Allocation rate for operating room'
    },
    durationUnit: {
      type: Number,
      required: true,
      default: 60, // in minutes
      description: 'Time unit for duration calculations'
    },
    exceededFeePerUnit: {
      type: Number,
      required: true,
      default: 0,
      description: 'Fee charged per exceeded duration unit'
    },
    personnelRate: {
      type: Number,
      default: 0,
      description: 'Fixed personnel rate or per-person rate'
    }
  },
  
  // Method 2: Percentage
  method2: {
    defaultClinicRate: {
      type: Number,
      required: true,
      default: 0.30, // 30%
      min: 0,
      max: 1,
      description: 'Default clinic percentage rate'
    },
    durationUnit: {
      type: Number,
      required: true,
      default: 30, // in minutes
      description: 'Time unit for exceeded duration fees'
    },
    exceededFeePerUnit: {
      type: Number,
      required: true,
      default: 0,
      description: 'Fee per exceeded duration unit'
    }
  },
  
  // Urgent rates (apply to both methods)
  urgentRates: {
    urgent: {
      type: Number,
      default: 0.20, // 20% extra
      description: 'Multiplier for urgent surgeries'
    },
    emergency: {
      type: Number,
      default: 0.35, // 35% extra
      description: 'Multiplier for emergency surgeries'
    },
    lifeThreatening: {
      type: Number,
      default: 0.50, // 50% extra
      description: 'Multiplier for life-threatening surgeries'
    }
  },
  
  // Currency settings
  currency: {
    type: String,
    default: 'DZD',
    enum: ['DZD', 'EUR', 'USD']
  },
  
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Static method to get active configuration
paymentConfigSchema.statics.getActiveConfig = async function() {
  let config = await this.findOne({ isActive: true });
  if (!config) {
    // Create default configuration if none exists
    config = await this.create({
      name: 'Default Payment Configuration',
      isActive: true
    });
  }
  return config;
};

module.exports = mongoose.model('PaymentConfig', paymentConfigSchema);
