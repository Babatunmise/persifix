import BottomNav from "@/components/BottomNav";
import KitchenRouteGuard from "@/components/KitchenRouteGuard";
import LongTermCooking from "@/components/LongTermCooking";

export default function LongTermCookingPage() {
  return (
    <KitchenRouteGuard>
      <LongTermCooking />
      <BottomNav />
    </KitchenRouteGuard>
  );
}
