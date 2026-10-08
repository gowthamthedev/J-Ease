import type { DetailedHTMLProps, HTMLAttributes } from "react";

type WistiaPlayerProps = DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & {
  "media-id"?: string;
  aspect?: string | number;
};

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "wistia-player": WistiaPlayerProps;
    }
  }
}

export {};
