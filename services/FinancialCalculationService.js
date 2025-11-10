/**
 * Financial Calculation Service
 * 
 * Calculates surgeon and clinic shares based on complex formulas including:
 * - Prestation price (excluding VAT)
 * - Urgency rates
 * - VAT calculations
 * - Patient-provided materials
 * - Surgeon's contractual rate
 * - Exceeded duration fees
 * - Clinic rate
 */

const Prestation = require('../models/Prestation');
const PaymentConfig = require('../models/PaymentConfig');

/**
 * Detailed Financial Calculation for a Surgery
 * 
 * Formulas:
 * Surgeon's share = R * [P(1 + U) - (P * TVA/100) - M] - (E * D / F)
 * Clinic's share = [(P(1 + U) - M) * CR] + M + (EF / DU * ED)
 * 
 * Where:
 * P = Prestation price excluding VAT
 * U = Urgent rate (0.35 for emergency, 0.20 for urgent, etc.)
 * TVA = VAT rate (%) - e.g., 19 for 19%
 * M = Patient-provided materials
 * R = Surgeon's contractual rate (0.40 for 40%)
 * E = Exceeded duration fee
 * D = Duration fees
 * F = Duration fee units
 * CR = Clinic rate (0.60 for 60%)
 * EF = Exceeded fee per unit
 * DU = Duration unit (in minutes, e.g., 30)
 * ED = Extra duration (in minutes)
 */

class FinancialCalculationService {
  /**
   * Calculate complete financial breakdown for a surgery
   * 
   * @param {Object} surgery - Surgery document with all details
   * @returns {Promise<Object>} Financial breakdown with surgeon and clinic shares
   */
  static async calculateFinancialBreakdown(surgery) {
    try {
      // Get prestation details
      const prestation = await Prestation.findById(surgery.preOperative.plannedProcedure).populate('specialty');
      const config = await PaymentConfig.getActiveConfig();

      // Extract parameters
      const P = prestation.pricing.priceExcludingVAT;  // Prestation price excluding VAT
      const U = this.getUrgencyRate(surgery.preOperative.urgency, config);  // Urgency rate
      const TVA = prestation.pricing.vat || 0;  // VAT rate (%)
      const M = surgery.patientProvidedMaterials || 0;  // Patient-provided materials
      const R = surgery.financialSnapshot.surgeonRate;  // Surgeon's contractual rate
      const CR = 1 - R;  // Clinic rate (complement of surgeon rate)
      
      // Duration and fees
      const actualDuration = surgery.actualDurationMinutes || 0;
      const scheduledDuration = this.getScheduledDuration(surgery);
      const ED = Math.max(0, actualDuration - scheduledDuration);  // Extra duration in minutes
      const DU = config.method2.durationUnit || 30;  // Duration unit in minutes
      const EF = config.method2.exceededFeePerUnit || 0;  // Exceeded fee per unit
      
      // Calculate components
      const priceWithUrgency = P * (1 + U);
      const vatAmount = (P * TVA) / 100;
      const priceAfterVAT = priceWithUrgency - vatAmount;
      
      // Calculate exceeded duration fees
      const exceededUnits = ED > 0 ? Math.ceil(ED / DU) : 0;
      const totalExceededFee = exceededUnits * EF;

      // SURGEON'S SHARE CALCULATION
      // Surgeon's share = R * [P(1 + U) - (P * TVA/100) - M] - (E * D / F)
      // Simplified: R * (priceAfterVAT - M) - (total exceeded fee)
      const surgeonShare = Math.max(0, (R * (priceAfterVAT - M)) - totalExceededFee);

      // CLINIC'S SHARE CALCULATION
      // Clinic's share = [(P(1 + U) - M) * CR] + M + (EF / DU * ED)
      // Simplified: [(priceWithUrgency - M) * CR] + M + totalExceededFee
      const clinicShare = ((priceWithUrgency - M) * CR) + M + totalExceededFee;

      // Calculate total and VAT separately
      const totalBeforeVAT = surgeonShare + clinicShare;
      const totalVAT = (totalBeforeVAT * TVA) / 100;
      const totalAfterVAT = totalBeforeVAT + totalVAT;

      return {
        // Input Parameters
        inputs: {
          P: P,  // Price excluding VAT
          U: U,  // Urgency rate
          urgencyLevel: surgery.preOperative.urgency,
          TVA: TVA,  // VAT rate (%)
          M: M,  // Patient materials
          R: R,  // Surgeon rate
          CR: CR,  // Clinic rate
          actualDuration: actualDuration,
          scheduledDuration: scheduledDuration,
          ED: ED,  // Extra duration
          DU: DU,  // Duration unit
          EF: EF,  // Exceeded fee per unit
          exceededUnits: exceededUnits
        },

        // Intermediate Calculations
        calculations: {
          priceWithUrgency: Math.round(priceWithUrgency * 100) / 100,
          vatAmount: Math.round(vatAmount * 100) / 100,
          priceAfterVAT: Math.round(priceAfterVAT * 100) / 100,
          totalExceededFee: Math.round(totalExceededFee * 100) / 100,
          surgeonBaseShare: Math.round((R * priceAfterVAT) * 100) / 100,
          surgeonMaterialDeduction: Math.round((R * M) * 100) / 100
        },

        // Final Results
        results: {
          surgeonShare: Math.round(surgeonShare * 100) / 100,
          clinicShare: Math.round(clinicShare * 100) / 100,
          totalBeforeVAT: Math.round(totalBeforeVAT * 100) / 100,
          totalVAT: Math.round(totalVAT * 100) / 100,
          totalAfterVAT: Math.round(totalAfterVAT * 100) / 100
        },

        // Breakdown Details
        breakdown: {
          surgeon: {
            description: `Surgeon receives ${(R * 100).toFixed(0)}% of adjusted procedure price minus exceeded duration fees`,
            formula: `R * [P(1 + U) - (P * TVA/100) - M] - (Exceeded Fees)`,
            calculation: `${R} * [${P}(1 + ${U}) - (${P} * ${TVA}/100) - ${M}] - ${totalExceededFee}`,
            share: Math.round(surgeonShare * 100) / 100
          },
          clinic: {
            description: `Clinic receives ${(CR * 100).toFixed(0)}% of urgency-adjusted price (minus materials) plus materials plus exceeded duration fees`,
            formula: `[(P(1 + U) - M) * CR] + M + (Exceeded Fees)`,
            calculation: `[(${P}(1 + ${U}) - ${M}) * ${CR}] + ${M} + ${totalExceededFee}`,
            share: Math.round(clinicShare * 100) / 100
          }
        },

        // Validation
        validation: {
          surgeonSharePercentage: ((surgeonShare / totalBeforeVAT) * 100).toFixed(2) + '%',
          clinicSharePercentage: ((clinicShare / totalBeforeVAT) * 100).toFixed(2) + '%',
          sumEqualsTotal: Math.abs((surgeonShare + clinicShare - totalBeforeVAT)) < 0.01,
          message: `Surgeon: ${((surgeonShare / totalBeforeVAT) * 100).toFixed(2)}% | Clinic: ${((clinicShare / totalBeforeVAT) * 100).toFixed(2)}%`
        }
      };
    } catch (error) {
      console.error('Error calculating financial breakdown:', error);
      throw new Error(`Financial calculation failed: ${error.message}`);
    }
  }

  /**
   * Get urgency rate multiplier from config
   */
  static getUrgencyRate(urgencyLevel, config) {
    const rates = {
      'elective': 0,
      'urgent': config.urgentRates?.urgent || 0.20,
      'emergency': config.urgentRates?.emergency || 0.35,
      'life-threatening': config.urgentRates?.lifeThreatening || 0.50
    };
    return rates[urgencyLevel] || 0;
  }

  /**
   * Get scheduled duration in minutes
   */
  static getScheduledDuration(surgery) {
    if (surgery.operatingRoom?.scheduledStartTime && surgery.operatingRoom?.scheduledEndTime) {
      const startTime = new Date(surgery.operatingRoom.scheduledStartTime);
      const endTime = new Date(surgery.operatingRoom.scheduledEndTime);
      return (endTime - startTime) / (1000 * 60);  // Convert to minutes
    }
    return surgery.preOperative?.estimatedDuration || 0;
  }

  /**
   * Calculate only surgeon's share
   */
  static async calculateSurgeonShare(surgery) {
    const breakdown = await this.calculateFinancialBreakdown(surgery);
    return breakdown.results.surgeonShare;
  }

  /**
   * Calculate only clinic's share
   */
  static async calculateClinicShare(surgery) {
    const breakdown = await this.calculateFinancialBreakdown(surgery);
    return breakdown.results.clinicShare;
  }

  /**
   * Format financial data for display
   */
  static formatFinancialData(breakdown) {
    const { inputs, calculations, results, breakdown: details, validation } = breakdown;

    return {
      summary: {
        surgeonShare: `${results.surgeonShare.toLocaleString()} DA`,
        clinicShare: `${results.clinicShare.toLocaleString()} DA`,
        total: `${results.totalBeforeVAT.toLocaleString()} DA`,
        withVAT: `${results.totalAfterVAT.toLocaleString()} DA`
      },
      details: {
        surgeonPercentage: validation.surgeonSharePercentage,
        clinicPercentage: validation.clinicSharePercentage,
        urgencyLevel: inputs.urgencyLevel,
        vatRate: `${inputs.TVA}%`
      },
      breakdown: {
        surgeon: details.surgeon,
        clinic: details.clinic
      },
      validation: validation.message
    };
  }

  /**
   * Generate detailed financial report for surgery
   */
  static async generateFinancialReport(surgery) {
    try {
      const breakdown = await this.calculateFinancialBreakdown(surgery);
      const formatted = this.formatFinancialData(breakdown);

      return {
        caseNumber: surgery.caseNumber,
        status: 'FINANCIAL_BREAKDOWN',
        report: {
          title: 'Surgery Financial Breakdown',
          generatedAt: new Date(),
          
          summary: formatted.summary,
          details: formatted.details,

          detailedCalculations: {
            inputs: breakdown.inputs,
            calculations: breakdown.calculations,
            results: breakdown.results
          },

          breakdown: formatted.breakdown,
          validation: formatted.validation
        }
      };
    } catch (error) {
      console.error('Error generating financial report:', error);
      throw error;
    }
  }
}

module.exports = FinancialCalculationService;
