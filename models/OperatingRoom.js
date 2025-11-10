const mongoose = require("mongoose");

const operatingRoomSchema = new mongoose.Schema({
    roomNumber: {
        type: String,
        required: true,
        unique: true
    },
    name: {
        type: String,
        required: true
    },
    location: {
        building: String,
        floor: String,
        wing: String
    },
    type: {
        type: String,
        enum: ["general", "cardiac", "neuro", "orthopedic", "hybrid", "minor", "emergency"],
        required: true
    },
    status: {
        type: String,
        enum: ["available", "occupied", "cleaning", "maintenance", "emergency", "closed"],
        default: "available"
    },
    capacity: {
        maxStaff: {
            type: Number,
            default: 8
        },
        hasLaminarFlow: Boolean,
        hasXray: Boolean,
        hasCT: Boolean,
        hasMRI: Boolean
    },
    equipment: [{
        name: String,
        model: String,
        serialNumber: String,
        lastMaintenance: Date,
        nextMaintenance: Date,
        status: {
            type: String,
            enum: ["operational", "needs_service", "out_of_service"]
        }
    }],
    schedule: {
        operatingHours: {
            monday: { open: String, close: String },
            tuesday: { open: String, close: String },
            wednesday: { open: String, close: String },
            thursday: { open: String, close: String },
            friday: { open: String, close: String },
            saturday: { open: String, close: String },
            sunday: { open: String, close: String }
        },
        blockSchedule: [{
            surgeon: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Surgeon"
            },
            dayOfWeek: Number, // 0-6
            startTime: String,
            endTime: String,
            specialty: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Specialty"
            }
        }]
    },
    cleaning: {
        betweenCases: {
            standardTime: {
                type: Number,
                default: 15 // minutes
            }
        },
        terminalClean: {
            frequency: {
                type: String,
                enum: ["daily", "weekly", "biweekly"],
                default: "daily"
            },
            lastCleaned: Date,
            nextDue: Date
        }
    },
    costs: {
        hourlyRate: {
            type: Number,
            required: true
        },
        setupFee: Number,
        cleaningFee: Number,
        weekendSurcharge: Number,
        nightSurcharge: Number,
        emergencySurcharge: Number
    },
    metrics: {
        utilizationRate: Number,
        turnoverTime: Number,
        casesPerDay: Number,
        delayMinutes: Number,
        lastUpdated: Date
    },
    maintenance: [{
        date: Date,
        type: {
            type: String,
            enum: ["preventive", "corrective", "emergency", "upgrade"]
        },
        description: String,
        performedBy: String,
        cost: Number,
        downtime: Number // hours
    }],
    active: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Indexes
operatingRoomSchema.index({ type: 1, status: 1 });

module.exports = mongoose.model("OperatingRoom", operatingRoomSchema);
