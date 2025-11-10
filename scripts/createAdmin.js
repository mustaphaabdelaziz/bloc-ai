// scripts/createAdmin.js
const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config();

async function createInitialAdmin() {
    try {
        // Connect to database
        await mongoose.connect(process.env.DB_URL);
        
        // Check if admin already exists
        const existingAdmin = await User.findOne({ role: 'Admin' });
        if (existingAdmin) {
            console.log('Admin user already exists');
            process.exit(0);
        }

        // Create initial admin user
        const adminUser = new User({
            username: 'admin',
            password: 'admin123', // Will be hashed automatically by pre-save hook
            role: 'admin',
            firstName: 'Admin',
            lastName: 'User',
            email: 'admin@hospital.com',
            phone: '123-456-7890'
        });

        await adminUser.save();
        console.log('Initial admin user created successfully');
        console.log('Username: admin');
        console.log('Password: admin123');
        console.log('Please change the password after first login');
        
        process.exit(0);
    } catch (error) {
        console.error('Error creating admin user:', error);
        process.exit(1);
    }
}

createInitialAdmin();
