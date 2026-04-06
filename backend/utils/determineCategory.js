function determineCategory(working, score) {
  // Reject reusable devices
  if (working === true && score < 40) {
    return null;
  }

  // Not working devices
  if (working === false) {
    if (score < 60) return "PARTS";
    return "E_WASTE";
  }

  // Edge case: working but heavily damaged
  if (working === true && score >= 40) {
    return "PARTS";
  }

  return null;
}

module.exports = determineCategory;