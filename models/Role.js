const mongoose = require('mongoose');
const { Schema } = mongoose;
// Role Schema
const roleSchema = new Schema({
  code: { type: String, unique: true, required: true },
  name: { type: String, required: true },
  description: { type: String },
  permissions: [{ type: String }]
});

const Role = mongoose.model('Role', roleSchema);