const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    minlength: 3,
    maxlength: 50
  },
  password: {
    type: String,
    required: true,
    minlength: 8
  },
  role: {
    type: String,
    enum: ["admin", "doctor", "surgeon", "purchaser", "ormanager", "nurse", "anesthesiologist", "accountant"],
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  firstName: {
    type: String,
    required: true
  },
  lastName: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: true
  },
  linkedStaffId: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'linkedStaffType' // Dynamic reference
  },
  linkedStaffType: {
    type: String,
    enum: ['Surgeon', 'MedicalStaff', null]
  },
  permissions: [{
    type: String // Granular permissions beyond role
  }],
  active: {
    type: Boolean,
    default: true
  },
  mustChangePassword: {
    type: Boolean,
    default: false
  },
  passwordChangedAt: Date,
  passwordResetToken: String,
  passwordResetExpires: Date,
  loginAttempts: {
    type: Number,
    default: 0
  },
  lockUntil: Date,
  lastLogin: Date,
  lastActivity: Date,
  ipAddresses: [{
    ip: String,
    date: Date
  }],
  twoFactorSecret: String,
  twoFactorEnabled: {
    type: Boolean,
    default: false
  }
}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance
userSchema.index({ username: 1, active: 1 });
userSchema.index({ role: 1 });

// Virtual for full name
userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Check if account is locked
userSchema.virtual('isLocked').get(function() {
  return !!(this.lockUntil && this.lockUntil > Date.now());
});

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  
  // Record password change time
  this.passwordChangedAt = Date.now() - 1000;
  
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.handleFailedLogin = async function() {
  this.loginAttempts += 1;
  if (this.loginAttempts >= 5) {
    this.lockUntil = Date.now() + 30 * 60 * 1000; // Lock for 30 minutes
  }
  await this.save();
};

userSchema.methods.handleSuccessfulLogin = async function(ip) {
  this.loginAttempts = 0;
  this.lockUntil = undefined;
  this.lastLogin = Date.now();
  if (ip) {
    this.ipAddresses.push({ ip, date: new Date() });
    // Keep only last 10 IPs
    if (this.ipAddresses.length > 10) {
      this.ipAddresses = this.ipAddresses.slice(-10);
    }
  }
  await this.save();
};

module.exports = mongoose.model("User", userSchema);
