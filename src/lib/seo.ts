import type { Metadata } from "next";

export const DEFAULT_OPEN_GRAPH = {
  siteName: "Brindavan Accounts",
  locale: "en_SG",
  type: "website",
  images: [{ url: "/images/logo.png" }],
} satisfies Metadata["openGraph"];

export function publicPageMetadata({
  title,
  description,
  path,
  article = false,
}: {
  title: string;
  description: string;
  path: string;
  article?: boolean;
}): Metadata {
  const fullTitle = path === "/" ? title : `${title} | Brindavan Accounts`;

  return {
    title: path === "/" ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    // Next replaces nested metadata, so every page must include these defaults.
    openGraph: {
      ...DEFAULT_OPEN_GRAPH,
      title: fullTitle,
      description,
      url: path,
      type: article ? "article" : "website",
    },
  };
}
