const mongoose = require('mongoose');
require('dotenv').config();

async function testCodeGeneration() {
  try {
    console.log('Connecting to MongoDB...');
    const mongoUri = process.env.DB_URL || process.env.MONGO_URI;
    console.log('Using URI:', mongoUri);
    await mongoose.connect(mongoUri);
    console.log('✓ MongoDB Connected');
    
    console.log('\nLoading Function model...');
    const Function = require('./models/Function');
    console.log('✓ Function model loaded');
    
    console.log('\nCreating test function without code...');
    const testFunc = new Function({
      name: 'Surgeon',
      description: 'Test function for code generation'
    });
    
    console.log('Before save - code value:', testFunc.code);
    
    console.log('\nCalling save()...');
    await testFunc.save();
    
    console.log('✓ Function saved successfully!');
    console.log('After save - code value:', testFunc.code);
    
    if (testFunc.code && testFunc.code.startsWith('FUN-')) {
      console.log('\n✓✓✓ SUCCESS! Code auto-generated:', testFunc.code);
    } else {
      console.log('\n✗✗✗ FAILED! Code not generated properly:', testFunc.code);
    }
    
    await mongoose.connection.close();
    process.exit(testFunc.code && testFunc.code.startsWith('FUN-') ? 0 : 1);
  } catch (error) {
    console.error('\n✗ Error:', error.message);
    console.error('\nFull error:', error);
    process.exit(1);
  }
}

testCodeGeneration();
