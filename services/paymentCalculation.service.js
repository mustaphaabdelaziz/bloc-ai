const PaymentConfig = require('../models/PaymentConfig');
const SurgeonContract = require('../models/SurgeonContract');
const Payment = require('../models/Payment');

/**
 * Payment Calculation Service
 * Implements Method 1 (Operating Room Allocation) and Method 2 (Percentage) formulas
 */

class PaymentCalculationService {
  
  /**
   * Calculate extra duration fee
   * @param {number} plannedDuration - Expected duration in minutes
   * @param {number} actualDuration - Actual duration in minutes
   * @param {number} durationUnit - Duration unit in minutes (e.g., 30)
   * @param {number} feePerUnit - Fee per exceeded unit
   * @returns {object} { extraDuration, extraUnits, extraFee }
   */
  static calculateExtraDurationFee(plannedDuration, actualDuration, durationUnit, feePerUnit) {
    let extraDuration = actualDuration - plannedDuration;
    let extraUnits = 0;
    let extraFee = 0;
    
    if (extraDuration > 0 && extraDuration >= durationUnit) {
      extraUnits = Math.ceil(extraDuration / durationUnit);
      extraFee = feePerUnit * extraUnits;
    }
    
    return {
      extraDuration: Math.max(0, extraDuration),
      extraUnits,
      extraFee
    };
  }
  
  /**
   * Get urgent rate multiplier based on urgency level
   * @param {string} urgencyLevel - 'elective', 'urgent', 'emergency', 'life-threatening'
   * @param {object} config - PaymentConfig document
   * @returns {number} Urgent rate multiplier (e.g., 0.20 for 20%)
   */
  static getUrgentRate(urgencyLevel, config) {
    if (!urgencyLevel || urgencyLevel === 'elective') return 0;
    
    const rates = config.urgentRates || {};
    
    switch (urgencyLevel) {
      case 'urgent':
        return rates.urgent || 0.20;
      case 'emergency':
        return rates.emergency || 0.35;
      case 'life-threatening':
        return rates.lifeThreatening || 0.50;
      default:
        return 0;
    }
  }
  
  /**
   * Calculate payment using Method 1: Operating Room Allocation
   * Surgeon pays the clinic for room allocation and materials used.
   * 
   * Formula:
   * Clinic share = (Allocation rate × Duration)
   *              + Materials (consumables + patient-provided materials)
   *              + Personnel fees
   *              + (Personnel rate × Urgent rate)
   *              + Exceeded duration fees
   */
  static async calculateMethod1(surgery, contract, config) {
    const plannedDuration = surgery.preOperative?.estimatedDuration || 0;
    const actualDuration = surgery.actualDurationMinutes || plannedDuration;
    const urgencyLevel = surgery.preOperative?.urgency || 'elective';
    const urgentRate = this.getUrgentRate(urgencyLevel, config);
    
    // Get allocation rate (from contract override or config)
    const allocationRate = contract.method1Settings?.allocationRateOverride 
                         || config.method1.allocationRate;
    
    // Get personnel rate (from contract override or config)
    const personnelRate = contract.method1Settings?.personnelRateOverride 
                        || config.method1.personnelRate;
    
    // 1. Allocation fee: Allocation rate × Duration (in hours)
    const durationHours = actualDuration / 60;
    const allocationFee = allocationRate * durationHours;
    
    // 2. Materials cost: Sum of all consumed materials
    let materialsCost = 0;
    if (surgery.consumedMaterials && surgery.consumedMaterials.length > 0) {
      materialsCost = surgery.consumedMaterials.reduce((sum, mat) => {
        return sum + (mat.priceAtSurgery * mat.quantity);
      }, 0);
    }
    
    // 3. Personnel fees: Count additional staff
    let personnelFees = 0;
    if (surgery.surgicalTeam?.additionalStaff && surgery.surgicalTeam.additionalStaff.length > 0) {
      personnelFees = personnelRate * surgery.surgicalTeam.additionalStaff.length;
    }
    
    // 4. Urgent surcharge: Personnel rate × Urgent rate
    const urgentSurcharge = personnelRate * urgentRate;
    
    // 5. Exceeded duration fees
    const extraDurationCalc = this.calculateExtraDurationFee(
      plannedDuration,
      actualDuration,
      config.method1.durationUnit,
      config.method1.exceededFeePerUnit
    );
    
    // Total clinic amount (what surgeon owes to clinic)
    const clinicTotal = allocationFee 
                      + materialsCost 
                      + personnelFees 
                      + urgentSurcharge 
                      + extraDurationCalc.extraFee;
    
    return {
      contractMethod: 1,
      method1Breakdown: {
        allocationFee: Math.round(allocationFee * 100) / 100,
        materialsCost: Math.round(materialsCost * 100) / 100,
        personnelFees: Math.round(personnelFees * 100) / 100,
        urgentSurcharge: Math.round(urgentSurcharge * 100) / 100,
        exceededDurationFee: Math.round(extraDurationCalc.extraFee * 100) / 100,
        clinicTotal: Math.round(clinicTotal * 100) / 100
      },
      method2Breakdown: {},
      durationData: {
        plannedDuration,
        actualDuration,
        extraDuration: extraDurationCalc.extraDuration,
        extraUnits: extraDurationCalc.extraUnits
      },
      surgeonAmount: 0, // Not applicable for Method 1
      clinicAmount: Math.round(clinicTotal * 100) / 100
    };
  }
  
  /**
   * Calculate payment using Method 2: Percentage
   * Both surgeon and clinic shares are calculated.
   * 
   * Formulas:
   * Surgeon share = (Prestation priceTTC + (Prestation priceTTC × Urgent rate) – Patient-provided materials) × Surgeon's contractual rate
   *                 – (Exceeded duration fee × Duration fees ÷ Duration fee units)
   * 
   * Clinic share = (((Prestation price × (1 + Urgent rate)) - Patient materials) × Clinic rate)
   *                + Patient materials
   *                + (Exceeded fee per unit ÷ Duration unit × Extra duration)
   */
  static async calculateMethod2(surgery, contract, config) {
    const plannedDuration = surgery.preOperative?.estimatedDuration || 0;
    const actualDuration = surgery.actualDurationMinutes || plannedDuration;
    const urgencyLevel = surgery.preOperative?.urgency || 'elective';
    const urgentRate = this.getUrgentRate(urgencyLevel, config);
    
    // Get prestation price from financial snapshot or calculate
    const prestationPrice = surgery.financialSnapshot?.procedurePrice || 0;
    
    // Get patient-provided materials cost
    const patientMaterials = surgery.patientMaterialsCost || 0;
    
    // Get surgeon and clinic rates from contract
    const surgeonRate = contract.method2Settings?.surgeonRate || 0.70;
    const clinicRate = contract.method2Settings?.clinicRate || 0.30;
    
    // Calculate exceeded duration fees
    const extraDurationCalc = this.calculateExtraDurationFee(
      plannedDuration,
      actualDuration,
      config.method2.durationUnit,
      config.method2.exceededFeePerUnit
    );
    
    // Urgent surcharge: Prestation price × Urgent rate
    const urgentSurcharge = prestationPrice * urgentRate;
    
    // Base amount (before split): Prestation price + urgent surcharge - patient materials
    const baseAmount = prestationPrice + urgentSurcharge - patientMaterials;
    
    // Surgeon share = Base amount × Surgeon rate - Exceeded duration fee
    const surgeonShare = (baseAmount * surgeonRate) - extraDurationCalc.extraFee;
    
    // Clinic share = (Base amount × Clinic rate) + Patient materials + Exceeded fee
    const clinicShare = (baseAmount * clinicRate) + patientMaterials + extraDurationCalc.extraFee;
    
    return {
      contractMethod: 2,
      method1Breakdown: {},
      method2Breakdown: {
        prestationPrice: Math.round(prestationPrice * 100) / 100,
        urgentSurcharge: Math.round(urgentSurcharge * 100) / 100,
        patientMaterials: Math.round(patientMaterials * 100) / 100,
        exceededDurationFee: Math.round(extraDurationCalc.extraFee * 100) / 100,
        surgeonShare: Math.round(surgeonShare * 100) / 100,
        clinicShare: Math.round(clinicShare * 100) / 100
      },
      durationData: {
        plannedDuration,
        actualDuration,
        extraDuration: extraDurationCalc.extraDuration,
        extraUnits: extraDurationCalc.extraUnits
      },
      surgeonAmount: Math.round(surgeonShare * 100) / 100,
      clinicAmount: Math.round(clinicShare * 100) / 100
    };
  }
  
  /**
   * Generate or update payment record for a surgery
   * @param {object} surgery - Surgery document
   * @param {string} userId - User creating/updating the payment
   * @returns {Promise<Payment>} Payment document
   */
  static async generatePayment(surgery, userId) {
    // Get surgeon's active contract
    const contract = await SurgeonContract.getActiveBySurgeon(surgery.surgicalTeam.primarySurgeon);
    
    if (!contract) {
      throw new Error('No active contract found for surgeon');
    }
    
    // Get active payment configuration
    const config = await PaymentConfig.getActiveConfig();
    
    // Calculate payment based on contract method
    let calculationResult;
    if (contract.contractMethod === 1) {
      calculationResult = await this.calculateMethod1(surgery, contract, config);
    } else {
      calculationResult = await this.calculateMethod2(surgery, contract, config);
    }
    
    // Check if payment already exists
    let payment = await Payment.findOne({ surgery: surgery._id });
    
    if (payment) {
      // Update existing payment
      Object.assign(payment, calculationResult);
      payment.contract = contract._id;
      payment.lastModifiedBy = userId;
    } else {
      // Create new payment
      payment = new Payment({
        surgery: surgery._id,
        surgeon: surgery.surgicalTeam.primarySurgeon,
        contract: contract._id,
        ...calculationResult,
        generatedBy: userId
      });
    }
    
    await payment.save();
    return payment;
  }
  
  /**
   * Recalculate all payments for a surgeon within a date range
   * Useful after contract or configuration updates
   */
  static async recalculateSurgeonPayments(surgeonId, startDate, endDate, userId) {
    const Surgery = require('../models/Surgery');
    
    const query = {
      'surgicalTeam.primarySurgeon': surgeonId,
      status: { $in: ['completed', 'post-op'] }
    };
    
    if (startDate || endDate) {
      query['operatingRoom.scheduledDate'] = {};
      if (startDate) query['operatingRoom.scheduledDate'].$gte = new Date(startDate);
      if (endDate) query['operatingRoom.scheduledDate'].$lte = new Date(endDate);
    }
    
    const surgeries = await Surgery.find(query);
    
    const results = [];
    for (const surgery of surgeries) {
      try {
        const payment = await this.generatePayment(surgery, userId);
        results.push({ success: true, surgeryId: surgery._id, paymentId: payment._id });
      } catch (error) {
        results.push({ success: false, surgeryId: surgery._id, error: error.message });
      }
    }
    
    return results;
  }
}

module.exports = PaymentCalculationService;
