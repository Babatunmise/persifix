import type { Metadata } from "next";
import BottomNav from "@/components/BottomNav";
import AhuvaSnacking from "@/components/AhuvaSnacking";
import KitchenRouteGuard from "@/components/KitchenRouteGuard";

export const metadata: Metadata = {
  title: "Ahuva Snacking | Sanctos",
  description: "Enjoy snacks with practical portion guidance and clear heart-health nutrition label support.",
};

export default function KitchenSnackingPage() {
  return (
    <KitchenRouteGuard>
      <AhuvaSnacking />
      <BottomNav />
    </KitchenRouteGuard>
  );
}
