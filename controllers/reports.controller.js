const Surgery = require('../models/Surgery');
const Surgeon = require('../models/Surgeon');
const MedicalStaff = require('../models/MedicalStaff');
const Specialty = require('../models/Specialty');
const Function = require('../models/Function');
const PaymentConfig = require('../models/PaymentConfig');

/**
 * Helper function to build date range filter
 */
const buildDateRangeFilter = (startDate, endDate) => {
  const filter = {};
  if (startDate && endDate) {
    filter['operatingRoom.scheduledDate'] = {
      $gte: new Date(startDate),
      $lte: new Date(new Date(endDate).setHours(23, 59, 59, 999))
    };
  } else if (startDate) {
    filter['operatingRoom.scheduledDate'] = { $gte: new Date(startDate) };
  } else if (endDate) {
    filter['operatingRoom.scheduledDate'] = { $lte: new Date(new Date(endDate).setHours(23, 59, 59, 999)) };
  }
  return filter;
};

/**
 * Calculate clinic share for allocation method
 * Only clinic share is shown (surgeon price is determined by surgeon)
 */
const calculateAllocationClinicShare = async (surgery) => {
  try {
    const config = await PaymentConfig.getActiveConfig();
    
    // Get actual duration in hours
    let durationHours = 1; // minimum 1 hour
    if (surgery.actualDurationMinutes) {
      durationHours = surgery.actualDurationMinutes / 60;
    } else if (surgery.intraOperative?.actualStartTime && surgery.intraOperative?.actualEndTime) {
      const duration = (surgery.intraOperative.actualEndTime - surgery.intraOperative.actualStartTime) / 60000;
      durationHours = duration / 60;
    }

    // Calculate base allocation fee
    let clinicShare = config.method1.allocationRate * durationHours;

    // Calculate exceeded duration fee if applicable
    const durationUnit = config.method1.durationUnit || 60; // minutes
    const scheduledDuration = (surgery.operatingRoom.scheduledEndTime - surgery.operatingRoom.scheduledStartTime) / 60000;
    
    if (surgery.actualDurationMinutes > scheduledDuration) {
      const exceededMinutes = surgery.actualDurationMinutes - scheduledDuration;
      const exceededUnits = Math.ceil(exceededMinutes / durationUnit);
      clinicShare += config.method1.exceededFeePerUnit * exceededUnits;
    }

    // Add personnel rate
    if (config.method1.personnelRate) {
      clinicShare += config.method1.personnelRate;
    }

    // Apply urgency multiplier if applicable
    if (surgery.preOperative?.urgency && surgery.preOperative.urgency !== 'elective') {
      const urgencyMultiplier = 1 + (config.urgentRates[surgery.preOperative.urgency] || 0);
      clinicShare *= urgencyMultiplier;
    }

    return Math.round(clinicShare * 100) / 100; // Round to 2 decimals
  } catch (error) {
    console.error('Error calculating allocation clinic share:', error);
    return 0;
  }
};

/**
 * Calculate clinic share for percentage method
 * Clinic gets a percentage based on (1 - surgeon rate) of the procedure price
 * 
 * Example: Procedure price 100,000 DA, surgeon rate 40%
 *   - Clinic rate = 1 - 0.40 = 60%
 *   - Clinic share = 100,000 × 0.60 = 60,000 DA
 */
const calculatePercentageClinicShare = async (surgery) => {
  try {
    const config = await PaymentConfig.getActiveConfig();
    
    // Get surgeon's contract rate and procedure price
    let procedurePrice = surgery.financialSnapshot?.procedurePrice || 0;
    let surgeonRate = surgery.financialSnapshot?.surgeonRate || 0;
    
    // Clinic gets the remaining percentage
    let clinicRate = 1 - surgeonRate;
    let clinicShare = procedurePrice * clinicRate;

    // Calculate exceeded duration fee if applicable
    const durationUnit = config.method2.durationUnit || 30; // minutes
    const scheduledDuration = (surgery.operatingRoom.scheduledEndTime - surgery.operatingRoom.scheduledStartTime) / 60000;
    
    if (surgery.actualDurationMinutes > scheduledDuration) {
      const exceededMinutes = surgery.actualDurationMinutes - scheduledDuration;
      const exceededUnits = Math.ceil(exceededMinutes / durationUnit);
      clinicShare += config.method2.exceededFeePerUnit * exceededUnits;
    }

    // Apply urgency multiplier
    if (surgery.preOperative?.urgency && surgery.preOperative.urgency !== 'elective') {
      const urgencyMultiplier = 1 + (config.urgentRates[surgery.preOperative.urgency] || 0);
      clinicShare *= urgencyMultiplier;
    }

    return Math.round(clinicShare * 100) / 100; // Round to 2 decimals
  } catch (error) {
    console.error('Error calculating percentage clinic share:', error);
    return 0;
  }
};

/**
 * Calculate surgeon share for percentage method
 * Surgeon gets a percentage of the procedure price based on their contract rate
 * 
 * Example: Procedure price 100,000 DA, surgeon rate 40%
 *   - Surgeon share = 100,000 × 0.40 = 40,000 DA
 */
const calculatePercentageSurgeonShare = async (surgery) => {
  try {
    const config = await PaymentConfig.getActiveConfig();
    
    // Get surgeon's contract rate and procedure price
    let procedurePrice = surgery.financialSnapshot?.procedurePrice || 0;
    let surgeonRate = surgery.financialSnapshot?.surgeonRate || 0;
    
    // Surgeon gets their contracted percentage
    let surgeonShare = procedurePrice * surgeonRate;

    // Apply urgency multiplier (surgeon also benefits from urgency surcharge)
    if (surgery.preOperative?.urgency && surgery.preOperative.urgency !== 'elective') {
      const urgencyMultiplier = 1 + (config.urgentRates[surgery.preOperative.urgency] || 0);
      surgeonShare *= urgencyMultiplier;
    }

    return Math.round(surgeonShare * 100) / 100; // Round to 2 decimals
  } catch (error) {
    console.error('Error calculating percentage surgeon share:', error);
    return 0;
  }
};

/**
 * Get surgeon revenue summary for a given period with filters
 */
exports.getSurgeonRevenueSummary = async (req, res) => {
  try {
    const { startDate, endDate, surgeonId, specialtyId } = req.query;

    // Build query filter
    let query = { status: 'completed' };

    // Date range filter
    Object.assign(query, buildDateRangeFilter(startDate, endDate));

    // Surgeon filter
    if (surgeonId) {
      query['surgicalTeam.primarySurgeon'] = surgeonId;
    }

    // Specialty filter (if provided, get surgeons with that specialty)
    if (specialtyId) {
      const surgeonsWithSpecialty = await Surgeon.find({
        'specialties.specialty': specialtyId
      }).select('_id');
      const surgeonIds = surgeonsWithSpecialty.map(s => s._id);
      query['surgicalTeam.primarySurgeon'] = { $in: surgeonIds };
    }

    // Fetch surgeries
    const surgeries = await Surgery.find(query)
      .populate('surgicalTeam.primarySurgeon')
      .populate('preOperative.plannedProcedure')
      .sort({ 'operatingRoom.scheduledDate': -1 });

    // Aggregate data by surgeon
    const surgeonData = {};
    
    for (const surgery of surgeries) {
      const surgeon = surgery.surgicalTeam.primarySurgeon;
      if (!surgeon) continue;

      if (!surgeonData[surgeon._id]) {
        surgeonData[surgeon._id] = {
          surgeonId: surgeon._id,
          surgeonCode: surgeon.code,
          surgeonName: `${surgeon.firstName} ${surgeon.lastName}`,
          surgeries: [],
          totalAmount: 0,
          surgeryCount: 0
        };
      }

      const surgeryAmount = surgery.financialSnapshot?.surgeonRate || 0;
      surgeonData[surgeon._id].totalAmount += surgeryAmount;
      surgeonData[surgeon._id].surgeryCount += 1;
      surgeonData[surgeon._id].surgeries.push({
        caseNumber: surgery.caseNumber,
        date: surgery.operatingRoom.scheduledDate,
        procedureName: surgery.preOperative.plannedProcedure?.name || 'N/A',
        amount: surgeryAmount
      });
    }

    // Convert to array and sort by total amount
    const summary = Object.values(surgeonData).sort((a, b) => b.totalAmount - a.totalAmount);

    // Get filter options
    const surgeons = await Surgeon.find().select('_id code firstName lastName');
    const specialties = await Specialty.find().select('_id name');

    res.render('reports/surgeon-revenue', {
      title: 'Surgeon Revenue Summary',
      page: 'reports',
      summary,
      filters: {
        startDate,
        endDate,
        surgeonId,
        specialtyId
      },
      surgeons,
      specialties,
      messages: req.flash()
    });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to generate surgeon revenue report');
    res.redirect('/');
  }
};

/**
 * Get medical staff participation summary for a given period with filters
 */
exports.getMedicalStaffParticipation = async (req, res) => {
  try {
    const { startDate, endDate, staffId, functionId } = req.query;

    // Build query filter
    let query = { status: 'completed' };

    // Date range filter
    Object.assign(query, buildDateRangeFilter(startDate, endDate));

    // Fetch surgeries
    const surgeries = await Surgery.find(query)
      .populate('surgicalTeam.anesthesiologist')
      .populate('surgicalTeam.additionalStaff.staff')
      .sort({ 'operatingRoom.scheduledDate': -1 });

    // Aggregate data by medical staff
    const staffData = {};

    for (const surgery of surgeries) {
      // Add anesthesiologist
      const anesthesiologist = surgery.surgicalTeam.anesthesiologist;
      if (anesthesiologist) {
        if (!staffData[anesthesiologist._id]) {
          staffData[anesthesiologist._id] = {
            staffId: anesthesiologist._id,
            employeeId: anesthesiologist.employeeId,
            staffName: `${anesthesiologist.firstName} ${anesthesiologist.lastName}`,
            surgeries: [],
            surgeryCount: 0,
            roles: new Set()
          };
        }
        staffData[anesthesiologist._id].surgeryCount += 1;
        staffData[anesthesiologist._id].roles.add('Anesthesiologist');
        staffData[anesthesiologist._id].surgeries.push({
          caseNumber: surgery.caseNumber,
          date: surgery.operatingRoom.scheduledDate,
          role: 'Anesthesiologist'
        });
      }

      // Add additional staff
      if (surgery.surgicalTeam.additionalStaff && Array.isArray(surgery.surgicalTeam.additionalStaff)) {
        for (const staffMember of surgery.surgicalTeam.additionalStaff) {
          const staff = staffMember.staff;
          if (!staff) continue;

          if (!staffData[staff._id]) {
            staffData[staff._id] = {
              staffId: staff._id,
              employeeId: staff.employeeId,
              staffName: `${staff.firstName} ${staff.lastName}`,
              surgeries: [],
              surgeryCount: 0,
              roles: new Set()
            };
          }
          staffData[staff._id].surgeryCount += 1;
          staffData[staff._id].roles.add(staffMember.role || 'Assistant');
          staffData[staff._id].surgeries.push({
            caseNumber: surgery.caseNumber,
            date: surgery.operatingRoom.scheduledDate,
            role: staffMember.role || 'Assistant'
          });
        }
      }
    }

    // Convert to array and convert Set to Array for rendering
    let participation = Object.values(staffData).map(item => ({
      ...item,
      roles: Array.from(item.roles)
    })).sort((a, b) => b.surgeryCount - a.surgeryCount);

    // Apply staff filter if provided
    if (staffId) {
      participation = participation.filter(item => item.staffId.toString() === staffId.toString());
    }

    // Get filter options
    const staff = await MedicalStaff.find().select('_id employeeId firstName lastName');
    const functions = await Function.find().select('_id name');

    res.render('reports/medical-staff-participation', {
      title: 'Medical Staff Participation',
      page: 'reports',
      participation,
      filters: {
        startDate,
        endDate,
        staffId,
        functionId
      },
      staff,
      functions,
      messages: req.flash()
    });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to generate medical staff participation report');
    res.redirect('/');
  }
};

/**
 * Get clinic share breakdown by payment method
 */
exports.getClinicShareBreakdown = async (req, res) => {
  try {
    const { startDate, endDate, surgeonId, specialtyId, paymentMethod } = req.query;

    // Build query filter
    let query = { status: 'completed' };

    // Date range filter
    Object.assign(query, buildDateRangeFilter(startDate, endDate));

    // Surgeon filter
    if (surgeonId) {
      query['surgicalTeam.primarySurgeon'] = surgeonId;
    }

    // Payment method filter
    if (paymentMethod === 'allocation') {
      query['financialSnapshot.surgeonContractType'] = 'allocation';
    } else if (paymentMethod === 'percentage') {
      query['financialSnapshot.surgeonContractType'] = 'percentage';
    }

    // Fetch surgeries
    const surgeries = await Surgery.find(query)
      .populate('surgicalTeam.primarySurgeon')
      .populate('preOperative.plannedProcedure')
      .sort({ 'operatingRoom.scheduledDate': -1 });

    // Calculate clinic share for each surgery
    const breakdown = [];
    let totalClinicShare = 0;
    let totalSurgeonShare = 0;
    let allocationTotal = 0;
    let percentageTotal = 0;
    let percentageSurgeonTotal = 0;

    for (const surgery of surgeries) {
      let clinicShare = 0;
      let surgeonShare = 0;
      let method = surgery.financialSnapshot?.surgeonContractType || 'unknown';

      if (method === 'allocation') {
        clinicShare = await calculateAllocationClinicShare(surgery);
        allocationTotal += clinicShare;
      } else if (method === 'percentage') {
        clinicShare = await calculatePercentageClinicShare(surgery);
        surgeonShare = await calculatePercentageSurgeonShare(surgery);
        percentageTotal += clinicShare;
        percentageSurgeonTotal += surgeonShare;
      }

      totalClinicShare += clinicShare;
      totalSurgeonShare += surgeonShare;

      breakdown.push({
        caseNumber: surgery.caseNumber,
        date: surgery.operatingRoom.scheduledDate,
        surgeon: `${surgery.surgicalTeam.primarySurgeon.firstName} ${surgery.surgicalTeam.primarySurgeon.lastName}`,
        procedure: surgery.preOperative.plannedProcedure?.name || 'N/A',
        method: method,
        procedurePrice: surgery.financialSnapshot?.procedurePrice || 0,
        surgeonRate: surgery.financialSnapshot?.surgeonRate || 0,
        clinicShare: clinicShare,
        surgeonShare: surgeonShare,
        urgency: surgery.preOperative?.urgency || 'elective'
      });
    }

    // Get filter options
    const surgeons = await Surgeon.find().select('_id code firstName lastName');
    const specialties = await Specialty.find().select('_id name');

    res.render('reports/clinic-share-breakdown', {
      title: 'Clinic Share Breakdown',
      page: 'reports',
      breakdown,
      totals: {
        totalClinicShare: Math.round(totalClinicShare * 100) / 100,
        totalSurgeonShare: Math.round(totalSurgeonShare * 100) / 100,
        allocationTotal: Math.round(allocationTotal * 100) / 100,
        percentageTotal: Math.round(percentageTotal * 100) / 100,
        percentageSurgeonTotal: Math.round(percentageSurgeonTotal * 100) / 100,
        allocationCount: breakdown.filter(b => b.method === 'allocation').length,
        percentageCount: breakdown.filter(b => b.method === 'percentage').length
      },
      filters: {
        startDate,
        endDate,
        surgeonId,
        specialtyId,
        paymentMethod
      },
      surgeons,
      specialties,
      messages: req.flash()
    });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to generate clinic share breakdown report');
    res.redirect('/');
  }
};

/**
 * Display reports dashboard with filter options
 */
exports.dashboard = async (req, res) => {
  try {
    const surgeons = await Surgeon.find().select('_id code firstName lastName').sort('code');
    const specialties = await Specialty.find().select('_id name').sort('name');
    const staff = await MedicalStaff.find().select('_id employeeId firstName lastName').sort('employeeId');

    res.render('reports/dashboard', {
      title: 'Reports Dashboard',
      page: 'reports',
      surgeons,
      specialties,
      staff,
      messages: req.flash(),
      filters: {}
    });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to load reports dashboard');
    res.redirect('/');
  }
};

/**
 * Get summary statistics
 */
exports.getSummaryStatistics = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    // Build query filter
    let query = { status: 'completed' };
    Object.assign(query, buildDateRangeFilter(startDate, endDate));

    const surgeries = await Surgery.find(query)
      .populate('surgicalTeam.primarySurgeon')
      .populate('surgicalTeam.anesthesiologist')
      .populate('surgicalTeam.additionalStaff.staff');

    // Calculate statistics
    let totalClinicShare = 0;
    let allocationClinicShare = 0;
    let percentageClinicShare = 0;
    const surgeonMap = {};
    const staffMap = {};

    for (const surgery of surgeries) {
      let clinicShare = 0;

      if (surgery.financialSnapshot?.surgeonContractType === 'allocation') {
        clinicShare = await calculateAllocationClinicShare(surgery);
        allocationClinicShare += clinicShare;
      } else if (surgery.financialSnapshot?.surgeonContractType === 'percentage') {
        clinicShare = await calculatePercentageClinicShare(surgery);
        percentageClinicShare += clinicShare;
      }

      totalClinicShare += clinicShare;

      // Count surgeons
      const surgeon = surgery.surgicalTeam.primarySurgeon;
      if (surgeon) {
        surgeonMap[surgeon._id] = (surgeonMap[surgeon._id] || 0) + 1;
      }

      // Count staff
      if (surgery.surgicalTeam.anesthesiologist) {
        staffMap[surgery.surgicalTeam.anesthesiologist._id] = (staffMap[surgery.surgicalTeam.anesthesiologist._id] || 0) + 1;
      }
      if (surgery.surgicalTeam.additionalStaff) {
        for (const member of surgery.surgicalTeam.additionalStaff) {
          if (member.staff) {
            staffMap[member.staff._id] = (staffMap[member.staff._id] || 0) + 1;
          }
        }
      }
    }

    res.json({
      success: true,
      data: {
        totalSurgeries: surgeries.length,
        totalClinicShare: Math.round(totalClinicShare * 100) / 100,
        allocationClinicShare: Math.round(allocationClinicShare * 100) / 100,
        percentageClinicShare: Math.round(percentageClinicShare * 100) / 100,
        uniqueSurgeons: Object.keys(surgeonMap).length,
        uniqueStaff: Object.keys(staffMap).length
      }
    });
  } catch (err) {
    console.error(err);
    res.json({
      success: false,
      error: err.message
    });
  }
};
