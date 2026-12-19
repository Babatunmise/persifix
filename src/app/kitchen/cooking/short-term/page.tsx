import BottomNav from "@/components/BottomNav";
import AhuvaKitchenStudio from "@/components/AhuvaKitchenStudio";
import KitchenRouteGuard from "@/components/KitchenRouteGuard";

export default function LegacyCookingRoutePage() {
  return (
    <KitchenRouteGuard>
      <AhuvaKitchenStudio />
      <BottomNav />
    </KitchenRouteGuard>
  );
}
