export class AppError extends Error {
  constructor(message, code = "UNKNOWN") {
    super(message);
    this.name = "AppError";
    this.code = code;
  }
}

export function normalizeError(err) {
  if (err instanceof AppError) {
    return err.message;
  }

  if (err?.name === "TypeError" && /fetch/i.test(err.message)) {
    return "Network error while contacting GitHub. Check your connection and try again.";
  }

  return err?.message || "Something broke while printing the receipt. Try again.";
}
