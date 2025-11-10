const Payment = require('../models/Payment');
const Surgery = require('../models/Surgery');
const SurgeonContract = require('../models/SurgeonContract');
const PaymentConfig = require('../models/PaymentConfig');
const MedicalStaff = require('../models/MedicalStaff');
const PaymentCalculationService = require('../services/paymentCalculation.service');

/**
 * Payment Management Controller
 */

// List all payments with filtering
exports.listPayments = async (req, res) => {
  try {
    const {
      surgeon,
      contractMethod,
      paymentStatus,
      startDate,
      endDate,
      page = 1,
      limit = 20
    } = req.query;
    
    const query = {};
    
    if (surgeon) query.surgeon = surgeon;
    if (contractMethod) query.contractMethod = parseInt(contractMethod);
    if (paymentStatus) query.paymentStatus = paymentStatus;
    
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }
    
    const skip = (page - 1) * limit;
    
    const [payments, total] = await Promise.all([
      Payment.find(query)
        .populate('surgeon', 'firstName lastName')
        .populate({
          path: 'surgery',
          select: 'caseNumber preOperative.diagnosis.primary operatingRoom.scheduledDate status',
          populate: {
            path: 'patient',
            select: 'firstName lastName medicalRecordNumber'
          }
        })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Payment.countDocuments(query)
    ]);
    
    // Get filter options
    const [surgeons, statuses] = await Promise.all([
      MedicalStaff.find({ 'specialties.0': { $exists: true } })
        .select('firstName lastName')
        .sort({ lastName: 1 }),
      Payment.distinct('paymentStatus')
    ]);
    
    res.render('payments/list', {
      title: 'Gestion des Paiements',
      payments,
      surgeons,
      statuses,
      filters: { surgeon, contractMethod, paymentStatus, startDate, endDate },
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error listing payments:', error);
    req.flash('error', 'Erreur lors du chargement des paiements');
    res.redirect('/dashboard');
  }
};

// View payment details
exports.viewPayment = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate('surgeon', 'firstName lastName specialties')
      .populate('contract')
      .populate({
        path: 'surgery',
        populate: [
          { path: 'patient', select: 'firstName lastName medicalRecordNumber' },
          { path: 'preOperative.plannedProcedure', select: 'code designation' },
          { path: 'operatingRoom.room', select: 'roomNumber name' },
          { path: 'consumedMaterials.material', select: 'code designation' }
        ]
      })
      .populate('partialPayments.recordedBy', 'firstName lastName');
    
    if (!payment) {
      req.flash('error', 'Paiement introuvable');
      return res.redirect('/payments');
    }
    
    res.render('payments/view', {
      title: `Paiement ${payment.surgery.caseNumber}`,
      payment
    });
  } catch (error) {
    console.error('Error viewing payment:', error);
    req.flash('error', 'Erreur lors du chargement du paiement');
    res.redirect('/payments');
  }
};

// Generate payment for a surgery
exports.generatePayment = async (req, res) => {
  try {
    const surgery = await Surgery.findById(req.params.surgeryId);
    
    if (!surgery) {
      return res.status(404).json({ error: 'Intervention introuvable' });
    }
    
    const payment = await PaymentCalculationService.generatePayment(
      surgery,
      req.user._id
    );
    
    req.flash('success', 'Paiement généré avec succès');
    res.redirect(`/payments/${payment._id}`);
  } catch (error) {
    console.error('Error generating payment:', error);
    req.flash('error', error.message || 'Erreur lors de la génération du paiement');
    res.redirect(`/surgeries/${req.params.surgeryId}`);
  }
};

// Mark payment as paid
exports.markAsPaid = async (req, res) => {
  try {
    const { paymentDate } = req.body;
    
    const payment = await Payment.findById(req.params.id);
    
    if (!payment) {
      return res.status(404).json({ error: 'Paiement introuvable' });
    }
    
    await payment.markAsPaid(paymentDate, req.user._id);
    
    req.flash('success', 'Paiement marqué comme payé');
    res.redirect(`/payments/${payment._id}`);
  } catch (error) {
    console.error('Error marking payment as paid:', error);
    req.flash('error', 'Erreur lors de la mise à jour du paiement');
    res.redirect(`/payments/${req.params.id}`);
  }
};

// Add partial payment
exports.addPartialPayment = async (req, res) => {
  try {
    const { amount, note } = req.body;
    
    if (!amount || amount <= 0) {
      req.flash('error', 'Montant invalide');
      return res.redirect(`/payments/${req.params.id}`);
    }
    
    const payment = await Payment.findById(req.params.id);
    
    if (!payment) {
      return res.status(404).json({ error: 'Paiement introuvable' });
    }
    
    await payment.addPartialPayment(parseFloat(amount), note, req.user._id);
    
    req.flash('success', 'Paiement partiel enregistré');
    res.redirect(`/payments/${payment._id}`);
  } catch (error) {
    console.error('Error adding partial payment:', error);
    req.flash('error', 'Erreur lors de l\'enregistrement du paiement partiel');
    res.redirect(`/payments/${req.params.id}`);
  }
};

// Surgeon report (total payments for period)
exports.surgeonReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    // Get all surgeons with specialties
    const surgeons = await MedicalStaff.find({ 
      'specialties.0': { $exists: true } 
    })
      .select('firstName lastName specialties')
      .populate('specialties.specialty', 'name')
      .sort({ lastName: 1 });
    
    const reportData = [];
    
    for (const surgeon of surgeons) {
      const summary = await Payment.getSurgeonSummary(
        surgeon._id,
        startDate,
        endDate
      );
      
      reportData.push({
        surgeon: {
          _id: surgeon._id,
          name: `${surgeon.firstName} ${surgeon.lastName}`,
          specialties: surgeon.specialties
        },
        ...summary
      });
    }
    
    res.render('payments/surgeon-report', {
      title: 'Rapport des Paiements par Chirurgien',
      reportData,
      filters: { startDate, endDate }
    });
  } catch (error) {
    console.error('Error generating surgeon report:', error);
    req.flash('error', 'Erreur lors de la génération du rapport');
    res.redirect('/payments');
  }
};

// Staff participation report
exports.staffReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    // Get all medical staff
    const allStaff = await MedicalStaff.find()
      .select('firstName lastName functions')
      .populate('functions', 'designation')
      .sort({ lastName: 1 });
    
    const reportData = [];
    
    for (const staff of allStaff) {
      const summary = await Payment.getStaffParticipationSummary(
        staff._id,
        startDate,
        endDate
      );
      
      reportData.push({
        staff: {
          _id: staff._id,
          name: `${staff.firstName} ${staff.lastName}`,
          functions: staff.functions
        },
        ...summary
      });
    }
    
    // Filter out staff with zero surgeries if desired
    const filteredData = reportData.filter(item => item.totalSurgeries > 0);
    
    res.render('payments/staff-report', {
      title: 'Rapport de Participation du Personnel',
      reportData: filteredData,
      filters: { startDate, endDate }
    });
  } catch (error) {
    console.error('Error generating staff report:', error);
    req.flash('error', 'Erreur lors de la génération du rapport');
    res.redirect('/payments');
  }
};

// Recalculate payments for a surgeon
exports.recalculatePayments = async (req, res) => {
  try {
    const { surgeonId, startDate, endDate } = req.body;
    
    if (!surgeonId) {
      req.flash('error', 'Chirurgien requis');
      return res.redirect('/payments');
    }
    
    const results = await PaymentCalculationService.recalculateSurgeonPayments(
      surgeonId,
      startDate,
      endDate,
      req.user._id
    );
    
    const successCount = results.filter(r => r.success).length;
    const failCount = results.filter(r => !r.success).length;
    
    req.flash('success', `${successCount} paiements recalculés avec succès. ${failCount} échecs.`);
    res.redirect('/payments');
  } catch (error) {
    console.error('Error recalculating payments:', error);
    req.flash('error', 'Erreur lors du recalcul des paiements');
    res.redirect('/payments');
  }
};

// Configuration management
exports.viewConfig = async (req, res) => {
  try {
    const config = await PaymentConfig.getActiveConfig();
    
    res.render('payments/config', {
      title: 'Configuration des Paiements',
      config
    });
  } catch (error) {
    console.error('Error viewing config:', error);
    req.flash('error', 'Erreur lors du chargement de la configuration');
    res.redirect('/payments');
  }
};

exports.updateConfig = async (req, res) => {
  try {
    const config = await PaymentConfig.getActiveConfig();
    
    // Update Method 1 settings
    if (req.body.method1AllocationRate !== undefined) {
      config.method1.allocationRate = parseFloat(req.body.method1AllocationRate);
    }
    if (req.body.method1DurationUnit !== undefined) {
      config.method1.durationUnit = parseFloat(req.body.method1DurationUnit);
    }
    if (req.body.method1ExceededFeePerUnit !== undefined) {
      config.method1.exceededFeePerUnit = parseFloat(req.body.method1ExceededFeePerUnit);
    }
    if (req.body.method1PersonnelRate !== undefined) {
      config.method1.personnelRate = parseFloat(req.body.method1PersonnelRate);
    }
    
    // Update Method 2 settings
    if (req.body.method2DefaultClinicRate !== undefined) {
      config.method2.defaultClinicRate = parseFloat(req.body.method2DefaultClinicRate);
    }
    if (req.body.method2DurationUnit !== undefined) {
      config.method2.durationUnit = parseFloat(req.body.method2DurationUnit);
    }
    if (req.body.method2ExceededFeePerUnit !== undefined) {
      config.method2.exceededFeePerUnit = parseFloat(req.body.method2ExceededFeePerUnit);
    }
    
    // Update urgent rates
    if (req.body.urgentRateUrgent !== undefined) {
      config.urgentRates.urgent = parseFloat(req.body.urgentRateUrgent);
    }
    if (req.body.urgentRateEmergency !== undefined) {
      config.urgentRates.emergency = parseFloat(req.body.urgentRateEmergency);
    }
    if (req.body.urgentRateLifeThreatening !== undefined) {
      config.urgentRates.lifeThreatening = parseFloat(req.body.urgentRateLifeThreatening);
    }
    
    await config.save();
    
    req.flash('success', 'Configuration mise à jour avec succès');
    res.redirect('/payments/config');
  } catch (error) {
    console.error('Error updating config:', error);
    req.flash('error', 'Erreur lors de la mise à jour de la configuration');
    res.redirect('/payments/config');
  }
};

// Contract management
exports.listContracts = async (req, res) => {
  try {
    const contracts = await SurgeonContract.find()
      .populate('surgeon', 'firstName lastName')
      .sort({ createdAt: -1 });
    
    const surgeons = await MedicalStaff.find({ 
      'specialties.0': { $exists: true } 
    })
      .select('firstName lastName')
      .sort({ lastName: 1 });
    
    res.render('payments/contracts', {
      title: 'Contrats des Chirurgiens',
      contracts,
      surgeons
    });
  } catch (error) {
    console.error('Error listing contracts:', error);
    req.flash('error', 'Erreur lors du chargement des contrats');
    res.redirect('/payments');
  }
};

exports.createContract = async (req, res) => {
  try {
    const {
      surgeon,
      contractMethod,
      method1AllocationRateOverride,
      method1PersonnelRateOverride,
      method2SurgeonRate,
      method2ClinicRate,
      startDate,
      endDate,
      notes
    } = req.body;
    
    const contractData = {
      surgeon,
      contractMethod: parseInt(contractMethod),
      startDate: startDate || new Date(),
      isActive: true
    };
    
    if (endDate) contractData.endDate = endDate;
    if (notes) contractData.notes = notes;
    
    if (contractMethod === '1') {
      contractData.method1Settings = {};
      if (method1AllocationRateOverride) {
        contractData.method1Settings.allocationRateOverride = parseFloat(method1AllocationRateOverride);
      }
      if (method1PersonnelRateOverride) {
        contractData.method1Settings.personnelRateOverride = parseFloat(method1PersonnelRateOverride);
      }
    } else {
      contractData.method2Settings = {
        surgeonRate: parseFloat(method2SurgeonRate),
        clinicRate: parseFloat(method2ClinicRate)
      };
    }
    
    const contract = new SurgeonContract(contractData);
    await contract.save();
    
    req.flash('success', 'Contrat créé avec succès');
    res.redirect('/payments/contracts');
  } catch (error) {
    console.error('Error creating contract:', error);
    req.flash('error', error.message || 'Erreur lors de la création du contrat');
    res.redirect('/payments/contracts');
  }
};

exports.updateContract = async (req, res) => {
  try {
    const contract = await SurgeonContract.findById(req.params.id);
    
    if (!contract) {
      req.flash('error', 'Contrat introuvable');
      return res.redirect('/payments/contracts');
    }
    
    // Update fields
    const {
      contractMethod,
      method1AllocationRateOverride,
      method1PersonnelRateOverride,
      method2SurgeonRate,
      method2ClinicRate,
      startDate,
      endDate,
      isActive,
      notes
    } = req.body;
    
    if (contractMethod) contract.contractMethod = parseInt(contractMethod);
    if (startDate) contract.startDate = startDate;
    if (endDate !== undefined) contract.endDate = endDate || null;
    if (isActive !== undefined) contract.isActive = isActive === 'true';
    if (notes !== undefined) contract.notes = notes;
    
    if (contract.contractMethod === 1) {
      contract.method1Settings = contract.method1Settings || {};
      if (method1AllocationRateOverride !== undefined) {
        contract.method1Settings.allocationRateOverride = method1AllocationRateOverride ? parseFloat(method1AllocationRateOverride) : null;
      }
      if (method1PersonnelRateOverride !== undefined) {
        contract.method1Settings.personnelRateOverride = method1PersonnelRateOverride ? parseFloat(method1PersonnelRateOverride) : null;
      }
    } else {
      contract.method2Settings = contract.method2Settings || {};
      if (method2SurgeonRate) contract.method2Settings.surgeonRate = parseFloat(method2SurgeonRate);
      if (method2ClinicRate) contract.method2Settings.clinicRate = parseFloat(method2ClinicRate);
    }
    
    await contract.save();
    
    req.flash('success', 'Contrat mis à jour avec succès');
    res.redirect('/payments/contracts');
  } catch (error) {
    console.error('Error updating contract:', error);
    req.flash('error', error.message || 'Erreur lors de la mise à jour du contrat');
    res.redirect('/payments/contracts');
  }
};

exports.deleteContract = async (req, res) => {
  try {
    const contract = await SurgeonContract.findById(req.params.id);
    
    if (!contract) {
      return res.status(404).json({ error: 'Contrat introuvable' });
    }
    
    // Check if there are payments associated with this contract
    const paymentsCount = await Payment.countDocuments({ contract: contract._id });
    
    if (paymentsCount > 0) {
      req.flash('error', `Impossible de supprimer: ${paymentsCount} paiement(s) associé(s)`);
      return res.redirect('/payments/contracts');
    }
    
    await contract.deleteOne();
    
    req.flash('success', 'Contrat supprimé avec succès');
    res.redirect('/payments/contracts');
  } catch (error) {
    console.error('Error deleting contract:', error);
    req.flash('error', 'Erreur lors de la suppression du contrat');
    res.redirect('/payments/contracts');
  }
};
