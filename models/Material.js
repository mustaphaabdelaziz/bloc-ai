const mongoose = require("mongoose");

const materialSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true
  },
  barcode: {
    type: String,
    unique: true,
    sparse: true
  },
  designation: {
    type: String,
    required: true
  },
  description: String,
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "CategoryMateriel"
  },
  specialties: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "Specialty"
  }],
  manufacturer: {
    name: String,
    contact: String,
    representative: String
  },
  supplier: {
    name: String,
    contact: String,
    accountNumber: String
  },
  unitOfMeasure: {
    type: String,
    required: true,
    enum: ["piece", "box", "pack", "ml", "mg", "gram", "meter"]
  },
  packSize: {
    type: Number,
    default: 1
  },
  pricing: {
    purchasePrice: {
      type: Number,
      required: true
    },
    sellingPrice: {
      type: Number,
      required: true
    },
    vat: {
      type: Number,
      default: 0
    },
    currency: {
      type: String,
      default: "USD"
    },
    priceHistory: [{
      price: Number,
      effectiveDate: Date,
      changedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      }
    }]
  },
  inventory: {
    currentStock: {
      type: Number,
      default: 0,
      min: 0
    },
    reservedStock: {
      type: Number,
      default: 0,
      min: 0
    },
    availableStock: {
      type: Number,
      default: 0
    },
    minimumStock: {
      type: Number,
      default: 10
    },
    maximumStock: {
      type: Number,
      default: 100
    },
    reorderPoint: {
      type: Number,
      default: 20
    },
    reorderQuantity: {
      type: Number,
      default: 50
    },
    lastRestockDate: Date,
    stockLocations: [{
      location: String,
      quantity: Number,
      lotNumber: String,
      expiryDate: Date
    }]
  },
  tracking: {
    requiresLotNumber: {
      type: Boolean,
      default: false
    },
    requiresExpiryDate: {
      type: Boolean,
      default: false
    },
    requiresSterilization: {
      type: Boolean,
      default: false
    },
    temperatureControlled: {
      type: Boolean,
      default: false
    },
    temperatureRange: {
      min: Number,
      max: Number
    }
  },
  lotBatches: [{
    lotNumber: {
      type: String,
      required: true
    },
    quantity: {
      type: Number,
      required: true
    },
    purchasePrice: {
      type: Number,
      required: true
    },
    manufactureDate: Date,
    expiryDate: Date,
    sterilizationDate: Date,
    receivedDate: {
      type: Date,
      required: true
    },
    status: {
      type: String,
      enum: ["quarantine", "available", "expired", "recalled", "consumed"],
      default: "available"
    }
  }],
  usage: {
    averageMonthlyUsage: Number,
    lastUsedDate: Date,
    totalUsedThisMonth: {
      type: Number,
      default: 0
    },
    totalUsedThisYear: {
      type: Number,
      default: 0
    }
  },
  compliance: {
    fdaApproved: Boolean,
    ceMarked: Boolean,
    regulatoryNumber: String,
    classifications: [String],
    recalls: [{
      date: Date,
      reason: String,
      lotNumbers: [String],
      resolved: Boolean
    }]
  },
  alternatives: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "Material"
  }],
  active: {
    type: Boolean,
    default: true
  },
  discontinuedDate: Date,
  notes: String
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
materialSchema.index({ name: 1 });
materialSchema.index({ category: 1, active: 1 });
materialSchema.index({ "inventory.currentStock": 1 });

// Calculate available stock
materialSchema.pre('save', function (next) {
  this.inventory.availableStock = this.inventory.currentStock - this.inventory.reservedStock;
  next();
});

// Virtual for weighted average price
materialSchema.virtual('weightedAveragePrice').get(function () {
  if (!this.lotBatches || this.lotBatches.length === 0) {
    return this.pricing.purchasePrice;
  }

  let totalCost = 0;
  let totalQuantity = 0;

  this.lotBatches.forEach(batch => {
    if (batch.status === 'available') {
      const batchCost = batch.quantity * batch.purchasePrice;
      totalCost += batchCost;
      totalQuantity += batch.quantity;
    }
  });

  if (totalQuantity === 0) {
    return this.pricing.purchasePrice;
  }

  return Math.round((totalCost / totalQuantity) * 100) / 100;
});

// Check if reorder needed
materialSchema.methods.needsReorder = function () {
  return this.inventory.availableStock <= this.inventory.reorderPoint;
};

// Check for expiring items
materialSchema.methods.getExpiringItems = function (daysAhead = 30) {
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + daysAhead);

  return this.lotBatches.filter(batch =>
    batch.expiryDate &&
    batch.expiryDate <= futureDate &&
    batch.status === 'available'
  );
};

module.exports = mongoose.model("Material", materialSchema);
