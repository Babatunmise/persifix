import BottomNav from "@/components/BottomNav";
import AhuvaMealIntelligenceStudio from "@/components/AhuvaMealIntelligenceStudio";
import KitchenRouteGuard from "@/components/KitchenRouteGuard";

export default function KitchenCookingPage() {
  return (
    <KitchenRouteGuard>
      <AhuvaMealIntelligenceStudio />
      <BottomNav />
    </KitchenRouteGuard>
  );
}
