const mongoose = require("mongoose");

const FunctionSpecialtySchema = new mongoose.Schema({
  code: { type: String, unique: true, sparse: true },
  name: { type: String, required: true },
  description: { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Pre-save hook to auto-generate code if not provided
FunctionSpecialtySchema.pre("save", async function (next) {
  try {
    if (!this.code) {
      console.log(`[Function Model] Pre-save hook triggered, code missing, generating...`);
      // Import here to avoid circular dependency
      const { generateFunctionCode } = require("../utils/codeGenerator");
      this.code = await generateFunctionCode();
      console.log(`[Function Model] Generated code: ${this.code}`);
    } else {
      console.log(`[Function Model] Code already exists: ${this.code}`);
    }
    this.updatedAt = new Date();
    
    // Validate that code was generated
    if (!this.code) {
      throw new Error('Code generation failed');
    }
    
    next();
  } catch (error) {
    console.error(`[Function Model] Error in pre-save hook:`, error);
    next(error);
  }
});

module.exports = mongoose.model("Function", FunctionSpecialtySchema);
