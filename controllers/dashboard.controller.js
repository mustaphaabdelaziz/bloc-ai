const Surgery = require('../models/Surgery');
const Patient = require('../models/Patient');
const Surgeon = require('../models/Surgeon');
const MedicalStaff = require('../models/MedicalStaff');
const Material = require('../models/Material');
const OperatingRoom = require('../models/OperatingRoom');

exports.showDashboard = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Get statistics
    const totalPatients = await Patient.countDocuments();
    const totalSurgeons = await Surgeon.countDocuments({ active: true });
    const totalStaff = await MedicalStaff.countDocuments({ active: true });
    const totalRooms = await OperatingRoom.countDocuments({ active: true });

    // Surgery statistics
    const totalSurgeries = await Surgery.countDocuments();
    const scheduledSurgeries = await Surgery.countDocuments({ status: 'scheduled' });
    const completedSurgeries = await Surgery.countDocuments({ status: 'completed' });
    const todaySurgeries = await Surgery.countDocuments({
      'operatingRoom.scheduledDate': { $gte: today, $lt: tomorrow }
    });

    // Upcoming surgeries (next 7 days)
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);
    const upcomingSurgeries = await Surgery.find({
      'operatingRoom.scheduledDate': { $gte: today, $lte: nextWeek },
      status: 'scheduled'
    })
    .populate('patient')
    .populate('surgicalTeam.primarySurgeon')
    .populate('preOperative.plannedProcedure')
    .populate('operatingRoom.room')
    .sort({ 'operatingRoom.scheduledDate': 1 })
    .limit(10);

    // Low stock materials
    const lowStockMaterials = await Material.find({
      $expr: { $lte: ['$inventory.currentStock', '$inventory.reorderPoint'] }
    }).limit(10);

    // OR utilization
    const availableRooms = await OperatingRoom.countDocuments({ status: 'available', active: true });
    const occupiedRooms = await OperatingRoom.countDocuments({ status: 'occupied', active: true });

    // Recent surgeries
    const recentSurgeries = await Surgery.find()
      .populate('patient')
      .populate('surgicalTeam.primarySurgeon')
      .populate('preOperative.plannedProcedure')
      .sort({ createdAt: -1 })
      .limit(5);

    // Monthly surgery count (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    
    const monthlySurgeries = await Surgery.aggregate([
      {
        $match: {
          createdAt: { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: { 
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]);

    res.render('dashboard/index', {
      title: 'Dashboard',
      page: 'dashboard',
      stats: {
        totalPatients,
        totalSurgeons,
        totalStaff,
        totalRooms,
        totalSurgeries,
        scheduledSurgeries,
        completedSurgeries,
        todaySurgeries,
        availableRooms,
        occupiedRooms
      },
      upcomingSurgeries,
      lowStockMaterials,
      recentSurgeries,
      monthlySurgeries
    });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to load dashboard');
    res.render('dashboard/index', {
      title: 'Dashboard',
      page: 'dashboard',
      stats: {},
      upcomingSurgeries: [],
      lowStockMaterials: [],
      recentSurgeries: [],
      monthlySurgeries: []
    });
  }
};
