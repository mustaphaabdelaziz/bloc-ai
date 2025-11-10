const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  surgery: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Surgery',
    required: true,
    unique: true
  },
  
  surgeon: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MedicalStaff',
    required: true
  },
  
  contract: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SurgeonContract',
    required: true
  },
  
  contractMethod: {
    type: Number,
    required: true,
    enum: [1, 2]
  },
  
  // Calculation breakdown for Method 1
  method1Breakdown: {
    allocationFee: { type: Number, default: 0 }, // Allocation rate × Duration
    materialsCost: { type: Number, default: 0 }, // Consumables + patient materials
    personnelFees: { type: Number, default: 0 },
    urgentSurcharge: { type: Number, default: 0 }, // Personnel rate × Urgent rate
    exceededDurationFee: { type: Number, default: 0 },
    clinicTotal: { type: Number, required: true }
  },
  
  // Calculation breakdown for Method 2
  method2Breakdown: {
    prestationPrice: { type: Number, default: 0 },
    urgentSurcharge: { type: Number, default: 0 }, // PrestationPrice × Urgent rate
    patientMaterials: { type: Number, default: 0 },
    exceededDurationFee: { type: Number, default: 0 },
    surgeonShare: { type: Number, default: 0 },
    clinicShare: { type: Number, default: 0 }
  },
  
  // Duration data
  durationData: {
    plannedDuration: { type: Number, required: true }, // in minutes
    actualDuration: { type: Number, required: true }, // in minutes
    extraDuration: { type: Number, default: 0 },
    extraUnits: { type: Number, default: 0 }
  },
  
  // Final amounts
  surgeonAmount: {
    type: Number,
    default: 0,
    description: 'Amount owed to surgeon (Method 2 only)'
  },
  
  clinicAmount: {
    type: Number,
    required: true,
    description: 'Amount owed to clinic (or owed by surgeon in Method 1)'
  },
  
  // Payment status
  paymentStatus: {
    type: String,
    required: true,
    enum: ['pending', 'paid', 'partially_paid', 'overdue'],
    default: 'pending'
  },
  
  paymentDate: {
    type: Date,
    description: 'Date when payment was completed'
  },
  
  partialPayments: [{
    amount: Number,
    date: Date,
    note: String,
    recordedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  
  notes: {
    type: String
  },
  
  generatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  lastModifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Indexes for efficient querying
paymentSchema.index({ surgeon: 1, createdAt: -1 });
paymentSchema.index({ paymentStatus: 1 });
paymentSchema.index({ createdAt: -1 });
paymentSchema.index({ 'surgery': 1 });

// Virtual for total paid amount
paymentSchema.virtual('totalPaid').get(function() {
  if (this.paymentStatus === 'paid' && this.contractMethod === 1) {
    return this.clinicAmount;
  }
  if (this.paymentStatus === 'paid' && this.contractMethod === 2) {
    return this.surgeonAmount;
  }
  if (this.partialPayments && this.partialPayments.length > 0) {
    return this.partialPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
  }
  return 0;
});

// Virtual for outstanding amount
paymentSchema.virtual('outstandingAmount').get(function() {
  const targetAmount = this.contractMethod === 1 ? this.clinicAmount : this.surgeonAmount;
  return targetAmount - this.totalPaid;
});

// Method to mark as paid
paymentSchema.methods.markAsPaid = function(paymentDate, userId) {
  this.paymentStatus = 'paid';
  this.paymentDate = paymentDate || new Date();
  this.lastModifiedBy = userId;
  return this.save();
};

// Method to add partial payment
paymentSchema.methods.addPartialPayment = function(amount, note, userId) {
  this.partialPayments.push({
    amount,
    date: new Date(),
    note,
    recordedBy: userId
  });
  
  const totalPaid = this.partialPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
  const targetAmount = this.contractMethod === 1 ? this.clinicAmount : this.surgeonAmount;
  
  if (totalPaid >= targetAmount) {
    this.paymentStatus = 'paid';
    this.paymentDate = new Date();
  } else {
    this.paymentStatus = 'partially_paid';
  }
  
  this.lastModifiedBy = userId;
  return this.save();
};

// Static method to get surgeon payment summary for a period
paymentSchema.statics.getSurgeonSummary = async function(surgeonId, startDate, endDate) {
  const match = {
    surgeon: mongoose.Types.ObjectId(surgeonId)
  };
  
  if (startDate || endDate) {
    match.createdAt = {};
    if (startDate) match.createdAt.$gte = new Date(startDate);
    if (endDate) match.createdAt.$lte = new Date(endDate);
  }
  
  const summary = await this.aggregate([
    { $match: match },
    {
      $group: {
        _id: '$surgeon',
        totalSurgeries: { $sum: 1 },
        totalSurgeonAmount: { $sum: '$surgeonAmount' },
        totalClinicAmount: { $sum: '$clinicAmount' },
        paidCount: {
          $sum: { $cond: [{ $eq: ['$paymentStatus', 'paid'] }, 1, 0] }
        },
        pendingCount: {
          $sum: { $cond: [{ $eq: ['$paymentStatus', 'pending'] }, 1, 0] }
        }
      }
    }
  ]);
  
  return summary[0] || {
    totalSurgeries: 0,
    totalSurgeonAmount: 0,
    totalClinicAmount: 0,
    paidCount: 0,
    pendingCount: 0
  };
};

// Static method to get staff participation summary
paymentSchema.statics.getStaffParticipationSummary = async function(staffId, startDate, endDate) {
  const Surgery = mongoose.model('Surgery');
  
  const match = {
    $or: [
      { 'surgicalTeam.anesthesiologist': mongoose.Types.ObjectId(staffId) },
      { 'surgicalTeam.additionalStaff.staff': mongoose.Types.ObjectId(staffId) }
    ]
  };
  
  if (startDate || endDate) {
    match['operatingRoom.scheduledStartTime'] = {};
    if (startDate) match['operatingRoom.scheduledStartTime'].$gte = new Date(startDate);
    if (endDate) match['operatingRoom.scheduledStartTime'].$lte = new Date(endDate);
  }
  
  const count = await Surgery.countDocuments(match);
  
  return {
    staffId,
    totalSurgeries: count
  };
};

module.exports = mongoose.model('Payment', paymentSchema);
