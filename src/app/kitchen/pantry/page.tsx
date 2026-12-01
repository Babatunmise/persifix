import BottomNav from "@/components/BottomNav";
import KitchenRouteGuard from "@/components/KitchenRouteGuard";
import KitchenStudioSection from "@/components/KitchenStudioSection";

export default function PantryPage() {
  return (
    <KitchenRouteGuard>
      <KitchenStudioSection section="pantry" />
      <BottomNav />
    </KitchenRouteGuard>
  );
}
