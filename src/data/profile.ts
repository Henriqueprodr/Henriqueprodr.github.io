// Personal links in one place — swap any value here and the whole site follows.

export const FULL_NAME = "Henrique Rodrigues";
export const SITE_URL = "https://henriquepr.com";

export const GITHUB_USERNAME = "Henriqueprodr";
export const GITHUB_URL = `https://github.com/${GITHUB_USERNAME}`;

export const LINKEDIN_URL = "https://www.linkedin.com/in/henrique-rodrigues-6115b3234/";

// Hidden from the UI until replaced with a real address.
export const EMAIL = "PLACEHOLDER_EMAIL";

// Built from design/resume/resume.tex by design/resume/build.sh.
export const RESUME_URL = "/resume.pdf";

// false greys out every Resume button (for when there's no resume to show).
export const RESUME_AVAILABLE = true;

// Alt text of the shared link-preview banner (src/app/opengraph-image.png).
export const BANNER_ALT = "Henrique Rodrigues, CS + Biology at Northeastern, beside the Mandelbrot set in glowing halftone dots";

export const HERO_LINE = ["CS + Biology at Northeastern", "Software Developer"];

export function isPlaceholder(value: string): boolean {
  return value.includes("PLACEHOLDER");
}

export const HAS_EMAIL = !isPlaceholder(EMAIL);
