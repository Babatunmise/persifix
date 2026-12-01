import BottomNav from "@/components/BottomNav";
import CookingHub from "@/components/CookingHub";
import KitchenRouteGuard from "@/components/KitchenRouteGuard";

export default function KitchenCookingPage() {
  return (
    <KitchenRouteGuard>
      <CookingHub />
      <BottomNav />
    </KitchenRouteGuard>
  );
}
