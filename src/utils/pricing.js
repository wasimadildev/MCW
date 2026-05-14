export const calculatePropertyValue = ({
  area,
  bedrooms,
  bathrooms,
  age,
}) => {
  const basePricePerMarla = 5000000;

  // Base Property Value
  let total = area * basePricePerMarla;

  // Land + Construction split
  const landCost = area * 3500000;
  const constructionCost = area * 1500000;

  // Age deduction
  let ageDeduction = 0;

  if (age > 10) {
    ageDeduction = total * 0.1;
    total -= ageDeduction;
  }

  // Bedroom bonus
  let bedroomBonus = 0;

  if (bedrooms > 3) {
    bedroomBonus = total * 0.05;
    total += bedroomBonus;
  }

  return {
    total: Math.round(total),
    landCost,
    constructionCost,
    ageDeduction,
    bedroomBonus,
  };
};