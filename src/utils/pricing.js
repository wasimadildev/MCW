export const calculatePropertyValue = ({
  area,
  bedrooms,
  bathrooms,
  age,
}) => {
  const basePricePerMarla = 5000000;
  let total = area * basePricePerMarla;
  const landCost = area * 3500000;
  const constructionCost = area * 1500000;
  let ageDeduction = 0;
  let ageDeductionPct = 0;

  if (age > 5) {
    ageDeductionPct = Math.min((age - 5) * 0.5, 20);
    ageDeduction = total * (ageDeductionPct / 100);
    total -= ageDeduction;
  }

  let bedroomBonus = 0;
  if (bedrooms > 3) {
    const bonusRate = Math.min((bedrooms - 3) * 2.5, 10);
    bedroomBonus = total * (bonusRate / 100);
    total += bedroomBonus;
  }

  let bathroomBonus = 0;
  if (bathrooms > 2) {
    bathroomBonus = total * 0.03;
    total += bathroomBonus;
  }

  const confidence = age <= 5 && bedrooms >= 3 && bathrooms >= 2
    ? 'high'
    : age <= 15 ? 'moderate' : 'estimated'

  return {
    total: Math.round(total),
    landCost,
    constructionCost,
    ageDeduction: Math.round(ageDeduction),
    ageDeductionPct,
    bedroomBonus: Math.round(bedroomBonus),
    bathroomBonus: Math.round(bathroomBonus),
    confidence,
    timestamp: Date.now(),
  };
};
