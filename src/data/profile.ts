// Personal links in one place — swap any value here and the whole site follows.

export const FULL_NAME = "Henrique Rodrigues";
export const SITE_URL = "https://henriqueprodr.github.io";

export const GITHUB_USERNAME = "Henriqueprodr";
export const GITHUB_URL = `https://github.com/${GITHUB_USERNAME}`;

export const LINKEDIN_URL = "https://www.linkedin.com/in/henrique-rodrigues-6115b3234/";

// Hidden from the UI until replaced with a real address.
export const EMAIL = "PLACEHOLDER_EMAIL";

// public/resume.pdf ships as a one-page stub so this never 404s; replace the file.
export const RESUME_URL = "/resume.pdf";

export const STATUS_LINE = "BELFAST (NUIN FALL '26) → BOSTON (SPRING '27) · CLASS OF 2030";

export function isPlaceholder(value: string): boolean {
  return value.includes("PLACEHOLDER");
}

export const HAS_EMAIL = !isPlaceholder(EMAIL);
