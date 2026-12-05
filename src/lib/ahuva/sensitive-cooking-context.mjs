const SENSITIVE_COOKING_CONTEXT = /\b(?:allerg\w*|intoleran\w*|hypertension|high blood pressure|low blood pressure|blood pressure|diabet\w*|kidney disease|renal disease|dialysis|heart failure|cardiac condition|heart disease|cholesterol|medicat\w*|prescription|prescribed|diagnos\w*|pregnan\w*|breastfeed\w*|doctor|physician|clinician|dietitian|nurse|hospital|clinic|symptom\w*|disease|disorder|treatment|therapy|surgery|chronic|acute|medical condition|medical history|health condition|low[- ]sodium|low[- ]salt|gluten[- ]free|renal diet)\b/i;

export function containsSensitiveCookingContext(value) {
  return typeof value === "string" && SENSITIVE_COOKING_CONTEXT.test(value);
}
