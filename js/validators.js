import { CONFIG } from "./config.js";

export function validateUsername(rawInput) {
  const username = String(rawInput ?? "").trim().replace(/^@+/, "");

  if (!username) {
    return {
      valid: false,
      username: "",
      message: "Enter a GitHub username first. Even empty repos need a name."
    };
  }

  if (!CONFIG.USERNAME_REGEX.test(username)) {
    return {
      valid: false,
      username,
      message: `"${username}" is not a valid GitHub username (letters, numbers, single hyphens, max 39 chars).`
    };
  }

  return { valid: true, username, message: "" };
}
