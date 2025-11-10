const mongoose = require("mongoose");

const medicalStaffSchema = new mongoose.Schema(
  {
    employeeId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
    },
    firstName: {
      type: String,
      required: true,
      trim: true,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
    },
    dateOfBirth: {
      type: Date,
      required: true,
    },
    gender: {
      type: String,
      enum: ["male", "female"],
      required: true,
    },
    contactInfo: {
      phones: [
        {
          type: String,
          required: true,
        },
      ],
      email: {
        type: String,
        required: true,
        lowercase: true,
      },
    },
    functions: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Function",
      },
    ],
    professionalInfo: {
      yearsOfExperience: {
        type: Number,
        default: 0
      }
    },
    personalFee: {
      type: Number, // frais personnels pour allocation horaire
      default: 0,
    },
    surgeries: [
      {
        surgery: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Surgery",
        },
        role: String,
        hours: Number,
        payment: Number,
      },
    ],
    active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

medicalStaffSchema.index({ lastName: 1, firstName: 1 });

// Virtual for full name
medicalStaffSchema.virtual("fullName").get(function () {
  return `${this.firstName} ${this.lastName}`;
});
module.exports = mongoose.model("MedicalStaff", medicalStaffSchema);
