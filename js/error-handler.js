export class AppError extends Error {}

const FALLBACK_MESSAGE = "Couldn't reach GitHub. Check your connection and try again.";

export function getErrorMessage(error) {
  return error instanceof AppError ? error.message : FALLBACK_MESSAGE;
}