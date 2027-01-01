import BottomNav from "@/components/BottomNav";
import AhuvaOnboarding from "@/components/AhuvaOnboarding";
import KitchenRouteGuard from "@/components/KitchenRouteGuard";

export default function KitchenCookingPage() {
  return (
    <KitchenRouteGuard>
      <AhuvaOnboarding />
      <BottomNav />
    </KitchenRouteGuard>
  );
}
