export function mealUnderstandingErrorMessage(error) {
  if (error && typeof error === "object" && "name" in error) {
    if (error.name === "AbortError" || error.name === "TimeoutError") {
      return "Ahuva took too long to understand the meal. Your description is still here; please try again.";
    }
  }
  if (error instanceof TypeError) {
    return "Ahuva could not connect just now. Check your connection and try again. Your meal description is still here.";
  }
  if (error instanceof Error && error.message.trim()) return error.message;
  return "Ahuva is temporarily unavailable. Your meal description is still here; please try again.";
}
