/**
 * Financial Calculation Controller
 * 
 * Provides endpoints to calculate and display surgeon and clinic shares
 * based on detailed financial formulas
 */

const Surgery = require('../models/Surgery');
const FinancialCalculationService = require('../services/FinancialCalculationService');

/**
 * GET /surgeries/:id/financial-breakdown
 * Calculate and display financial breakdown for a surgery
 */
exports.getFinancialBreakdown = async (req, res) => {
  try {
    const surgery = await Surgery.findById(req.params.id)
      .populate('patient')
      .populate('surgicalTeam.primarySurgeon')
      .populate('preOperative.plannedProcedure')
      .populate('operatingRoom.room');

    if (!surgery) {
      req.flash('error', 'Surgery not found');
      return res.redirect('/surgeries');
    }

    // Calculate financial breakdown
    const breakdown = await FinancialCalculationService.calculateFinancialBreakdown(surgery);
    const formatted = FinancialCalculationService.formatFinancialData(breakdown);

    res.render('surgeries/financial-breakdown', {
      title: 'Financial Breakdown',
      page: 'surgeries',
      surgery,
      breakdown: breakdown,
      formatted: formatted,
      messages: req.flash()
    });
  } catch (err) {
    console.error(err);
    req.flash('error', `Failed to calculate financial breakdown: ${err.message}`);
    res.redirect('/surgeries');
  }
};

/**
 * GET /surgeries/:id/financial-report
 * Generate comprehensive financial report
 */
exports.getFinancialReport = async (req, res) => {
  try {
    const surgery = await Surgery.findById(req.params.id)
      .populate('patient')
      .populate('surgicalTeam.primarySurgeon')
      .populate('preOperative.plannedProcedure');

    if (!surgery) {
      req.flash('error', 'Surgery not found');
      return res.redirect('/surgeries');
    }

    const report = await FinancialCalculationService.generateFinancialReport(surgery);

    res.render('surgeries/financial-report', {
      title: 'Financial Report',
      page: 'surgeries',
      surgery,
      report: report.report,
      messages: req.flash()
    });
  } catch (err) {
    console.error(err);
    req.flash('error', `Failed to generate financial report: ${err.message}`);
    res.redirect('/surgeries');
  }
};

/**
 * GET /surgeries/:id/financial-breakdown.json
 * API endpoint - Return financial breakdown as JSON
 */
exports.getFinancialBreakdownJSON = async (req, res) => {
  try {
    const surgery = await Surgery.findById(req.params.id)
      .populate('preOperative.plannedProcedure')
      .populate('operatingRoom');

    if (!surgery) {
      return res.status(404).json({
        error: 'Surgery not found',
        status: 'NOT_FOUND'
      });
    }

    const breakdown = await FinancialCalculationService.calculateFinancialBreakdown(surgery);

    res.json({
      status: 'SUCCESS',
      caseNumber: surgery.caseNumber,
      data: breakdown
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: err.message,
      status: 'ERROR'
    });
  }
};

/**
 * POST /api/calculate-financial-breakdown
 * Calculate financial breakdown from provided parameters
 */
exports.calculateFromParameters = async (req, res) => {
  try {
    const {
      prestationPrice,      // P - Price excluding VAT
      urgencyRate,          // U - Urgency rate (0-1)
      vatRate,             // TVA - VAT rate (%)
      patientMaterials,    // M - Patient-provided materials
      surgeonRate,         // R - Surgeon's contractual rate (0-1)
      actualDuration,      // In minutes
      scheduledDuration,   // In minutes
      exceededFeePerUnit,  // EF
      durationUnit,        // DU - In minutes
      clinicRate          // CR - Clinic rate (optional, defaults to 1-R)
    } = req.body;

    // Validate required inputs
    if (!prestationPrice || surgeonRate === undefined) {
      return res.status(400).json({
        error: 'Missing required parameters: prestationPrice and surgeonRate',
        status: 'INVALID_INPUT'
      });
    }

    // Calculate values
    const P = parseFloat(prestationPrice);
    const U = parseFloat(urgencyRate) || 0;
    const TVA = parseFloat(vatRate) || 0;
    const M = parseFloat(patientMaterials) || 0;
    const R = parseFloat(surgeonRate);
    const CR = clinicRate ? parseFloat(clinicRate) : (1 - R);
    const ED = Math.max(0, (actualDuration || 0) - (scheduledDuration || 0));
    const DU = parseFloat(durationUnit) || 30;
    const EF = parseFloat(exceededFeePerUnit) || 0;

    // Calculate components
    const priceWithUrgency = P * (1 + U);
    const vatAmount = (P * TVA) / 100;
    const priceAfterVAT = priceWithUrgency - vatAmount;
    
    // Calculate exceeded duration fees
    const exceededUnits = ED > 0 ? Math.ceil(ED / DU) : 0;
    const totalExceededFee = exceededUnits * EF;

    // SURGEON'S SHARE
    const surgeonShare = Math.max(0, (R * (priceAfterVAT - M)) - totalExceededFee);

    // CLINIC'S SHARE
    const clinicShare = ((priceWithUrgency - M) * CR) + M + totalExceededFee;

    // Totals
    const totalBeforeVAT = surgeonShare + clinicShare;
    const totalVAT = (totalBeforeVAT * TVA) / 100;
    const totalAfterVAT = totalBeforeVAT + totalVAT;

    res.json({
      status: 'SUCCESS',
      inputs: {
        P: P,
        U: U,
        TVA: TVA,
        M: M,
        R: R,
        CR: CR,
        ED: ED,
        DU: DU,
        EF: EF,
        exceededUnits: exceededUnits
      },
      results: {
        surgeonShare: Math.round(surgeonShare * 100) / 100,
        clinicShare: Math.round(clinicShare * 100) / 100,
        totalBeforeVAT: Math.round(totalBeforeVAT * 100) / 100,
        totalVAT: Math.round(totalVAT * 100) / 100,
        totalAfterVAT: Math.round(totalAfterVAT * 100) / 100
      },
      breakdown: {
        surgeon: {
          percentage: ((surgeonShare / totalBeforeVAT) * 100).toFixed(2) + '%',
          amount: Math.round(surgeonShare * 100) / 100
        },
        clinic: {
          percentage: ((clinicShare / totalBeforeVAT) * 100).toFixed(2) + '%',
          amount: Math.round(clinicShare * 100) / 100
        }
      },
      validation: {
        sumCorrect: Math.abs((surgeonShare + clinicShare - totalBeforeVAT)) < 0.01
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: err.message,
      status: 'ERROR'
    });
  }
};

/**
 * GET /surgeries/:id/financial-comparison
 * Compare different scenarios for a surgery
 */
exports.getFinancialComparison = async (req, res) => {
  try {
    const surgery = await Surgery.findById(req.params.id)
      .populate('patient')
      .populate('surgicalTeam.primarySurgeon')
      .populate('preOperative.plannedProcedure');

    if (!surgery) {
      req.flash('error', 'Surgery not found');
      return res.redirect('/surgeries');
    }

    // Calculate base breakdown
    const baseBreakdown = await FinancialCalculationService.calculateFinancialBreakdown(surgery);

    res.render('surgeries/financial-comparison', {
      title: 'Financial Comparison',
      page: 'surgeries',
      surgery,
      baseBreakdown: baseBreakdown,
      formatted: FinancialCalculationService.formatFinancialData(baseBreakdown),
      messages: req.flash()
    });
  } catch (err) {
    console.error(err);
    req.flash('error', `Failed to load financial comparison: ${err.message}`);
    res.redirect('/surgeries');
  }
};
