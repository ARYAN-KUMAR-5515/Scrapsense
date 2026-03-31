function determineCategory(working, score) {
  if (working === "Fully working" && score < 30) {
    return null; // reject
  }

  if (working === "Fully working" && score >= 30) {
    return "PARTS";
  }

  if (working === "Not working" && score < 50) {
    return "PARTS";
  }

  return "E_WASTE";
}

module.exports = determineCategory;