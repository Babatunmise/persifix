import BottomNav from "@/components/BottomNav";
import AhuvaSnacking from "@/components/AhuvaSnacking";
import KitchenRouteGuard from "@/components/KitchenRouteGuard";

export default function KitchenSnackingPage() {
  return (
    <KitchenRouteGuard>
      <AhuvaSnacking />
      <BottomNav />
    </KitchenRouteGuard>
  );
}
