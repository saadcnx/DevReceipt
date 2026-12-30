import { USERNAME_PATTERN } from "./config.js";
import { AppError } from "./error-handler.js";

export function validateUsername(input) {
  const username = input.trim().replace(/^@/, "");
  if (!username) {
    throw new AppError("Type a GitHub username first.");
  }
  if (!USERNAME_PATTERN.test(username)) {
    throw new AppError("Invalid username. Use up to 39 letters, numbers or hyphens.");
  }
  return username;
}