import AhuvaCookingStudio from "@/components/AhuvaCookingStudio";
import BottomNav from "@/components/BottomNav";
import KitchenRouteGuard from "@/components/KitchenRouteGuard";

export default function AhuvaStudioPage() {
  return (
    <KitchenRouteGuard>
      <AhuvaCookingStudio />
      <BottomNav />
    </KitchenRouteGuard>
  );
}
