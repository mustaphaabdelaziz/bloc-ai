// utils/calculations.js
const calculateSurgeonPayment = async (surgery) => {
  const surgeon = surgery.surgeon;
  const prestation = surgery.prestation;
  
  let surgeonAmount = 0;
  let totalCost = prestation.priceExclTax * (1 + prestation.vat / 100);
  
  // Calculate material costs
  let materialCosts = 0;
  let patientMaterialCosts = 0;
  
  for (const consumed of surgery.consumedMaterials) {
    const material = consumed.material;
    const itemCost = material.priceExclTax * (1 + material.vat / 100) * consumed.quantity;
    materialCosts += itemCost;
    
    if (material.category === 'patient-material') {
      patientMaterialCosts += itemCost;
    }
  }
  
  // Apply extra fees if surgery exceeded duration
  if (surgery.actualDuration > prestation.duration) {
    const exceededMinutes = surgery.actualDuration - prestation.duration;
    const exceededUnits = Math.ceil(exceededMinutes / prestation.exceededDurationUnit);
    totalCost += exceededUnits * prestation.exceededDurationFee;
  }
  
  // Apply urgent fees
  if (surgery.status === 'urgent') {
    totalCost += prestation.urgentFees;
  }
  
  if (surgeon.contractType === 'allocation') {
    // Method 1: Surgeon pays allocation + materials
    const duration = surgery.actualDuration || prestation.duration;
    const hourlyAllocation = surgeon.hourlyRate * (duration / 60);
    surgeonAmount = -(hourlyAllocation + materialCosts); // Negative because surgeon pays
  } else if (surgeon.contractType === 'percentage') {
    // Method 2: Percentage of (prestation - patient materials)
    const baseAmount = totalCost - patientMaterialCosts;
    surgeonAmount = baseAmount * (surgeon.percentageRate / 100);
  }
  
  return {
    surgeonAmount,
    totalCost,
    materialCosts,
    patientMaterialCosts
  };
};

module.exports = {
  calculateSurgeonPayment
};
