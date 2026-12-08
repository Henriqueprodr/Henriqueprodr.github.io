// <ascii-art> is the ASCII Magic web component (https://www.ascii-magic.com/ascii/ascii.js),
// defined in the browser only. Every attribute is a string; boolean ones are presence flags.
import type { DetailedHTMLProps, HTMLAttributes } from "react";

type AsciiArtAttributes = DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & {
  piece: string;
  look?: "dots" | "ascii" | "dense" | "numbers" | "binary" | "letters" | "blocks" | "squares" | "lines" | "dither";
  size?: number | string;
  speed?: number | string;
  still?: boolean;
  bg?: string;
  chars?: string;
  mono?: boolean;
  contrast?: number | string;
  "dot-size"?: number | string;
  steps?: number | string;
  density?: number | string;
  all?: boolean;
};

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      "ascii-art": AsciiArtAttributes;
    }
  }
}
