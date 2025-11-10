/**
 * Payment System Seeder
 * Initializes default payment configuration and sample data
 * 
 * Usage: node scripts/seedPaymentSystem.js
 */

const mongoose = require('mongoose');
const PaymentConfig = require('../models/PaymentConfig');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/bloc-ai', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

async function seedPaymentConfig() {
  try {
    console.log('🌱 Seeding Payment Configuration...');
    
    // Check if config already exists
    const existing = await PaymentConfig.findOne({ isActive: true });
    if (existing) {
      console.log('⚠️  Active payment configuration already exists.');
      console.log('   To update, please use the configuration page: /payments/config/view');
      return existing;
    }
    
    // Create default configuration
    const config = await PaymentConfig.create({
      name: 'Default Payment Configuration',
      
      // Method 1: Operating Room Allocation
      method1: {
        allocationRate: 50000, // 50,000 DZD per hour
        durationUnit: 60, // 60 minutes
        exceededFeePerUnit: 5000, // 5,000 DZD per hour exceeded
        personnelRate: 10000 // 10,000 DZD per staff member
      },
      
      // Method 2: Percentage
      method2: {
        defaultClinicRate: 0.30, // 30% for clinic
        durationUnit: 30, // 30 minutes
        exceededFeePerUnit: 3000 // 3,000 DZD per 30 min exceeded
      },
      
      // Urgent rates
      urgentRates: {
        urgent: 0.20, // 20% surcharge
        emergency: 0.35, // 35% surcharge
        lifeThreatening: 0.50 // 50% surcharge
      },
      
      currency: 'DZD',
      isActive: true
    });
    
    console.log('✅ Payment configuration created successfully!');
    console.log('\nDefault Settings:');
    console.log('─────────────────────────────────────────');
    console.log('Method 1 (Operating Room Allocation):');
    console.log(`  • Allocation Rate: ${config.method1.allocationRate.toLocaleString()} DZD/hour`);
    console.log(`  • Duration Unit: ${config.method1.durationUnit} minutes`);
    console.log(`  • Exceeded Fee: ${config.method1.exceededFeePerUnit.toLocaleString()} DZD/unit`);
    console.log(`  • Personnel Rate: ${config.method1.personnelRate.toLocaleString()} DZD/person`);
    console.log('\nMethod 2 (Percentage):');
    console.log(`  • Default Clinic Rate: ${(config.method2.defaultClinicRate * 100).toFixed(0)}%`);
    console.log(`  • Duration Unit: ${config.method2.durationUnit} minutes`);
    console.log(`  • Exceeded Fee: ${config.method2.exceededFeePerUnit.toLocaleString()} DZD/unit`);
    console.log('\nUrgent Rates:');
    console.log(`  • Urgent: ${(config.urgentRates.urgent * 100).toFixed(0)}%`);
    console.log(`  • Emergency: ${(config.urgentRates.emergency * 100).toFixed(0)}%`);
    console.log(`  • Life-threatening: ${(config.urgentRates.lifeThreatening * 100).toFixed(0)}%`);
    console.log('─────────────────────────────────────────\n');
    
    return config;
  } catch (error) {
    console.error('❌ Error seeding payment configuration:', error.message);
    throw error;
  }
}

async function showNextSteps() {
  console.log('\n📋 Next Steps:');
  console.log('─────────────────────────────────────────');
  console.log('1. Review configuration at: http://localhost:3000/payments/config/view');
  console.log('2. Create surgeon contracts at: http://localhost:3000/payments/contracts/list');
  console.log('3. Complete surgeries with required fields:');
  console.log('   • actualDurationMinutes');
  console.log('   • patientMaterialsCost');
  console.log('   • consumedMaterials[].isPatientProvided');
  console.log('4. Generate payments for completed surgeries');
  console.log('5. View reports at: http://localhost:3000/payments/reports/surgeons');
  console.log('─────────────────────────────────────────\n');
  console.log('📚 Documentation: PAYMENT_SYSTEM_DOCUMENTATION.md');
  console.log('🚀 Quick Start: PAYMENT_SYSTEM_QUICK_START.md\n');
}

async function main() {
  try {
    console.log('\n🏥 Bloc-AI Payment System Seeder\n');
    
    await seedPaymentConfig();
    await showNextSteps();
    
    console.log('✨ Seeding completed successfully!\n');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Seeding failed:', error);
    process.exit(1);
  }
}

// Run if executed directly
if (require.main === module) {
  main();
}

module.exports = { seedPaymentConfig };
