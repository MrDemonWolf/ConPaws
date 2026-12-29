import { BrandKitPage } from "@/components/brand-kit-page";
import { pageMetadata } from "@/lib/root-metadata";

export const metadata = pageMetadata({
  title: "Brand kit",
  description:
    "Download the ConPaws logo, app icon and screenshots, copy the brand colors, and see how to write the name.",
  path: "/brand",
});

export default function Brand() {
  return <BrandKitPage />;
}
