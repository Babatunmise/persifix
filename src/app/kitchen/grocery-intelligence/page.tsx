import BottomNav from "@/components/BottomNav";
import KitchenRouteGuard from "@/components/KitchenRouteGuard";
import KitchenStudioSection from "@/components/KitchenStudioSection";

export default function GroceryIntelligencePage() {
  return (
    <KitchenRouteGuard>
      <KitchenStudioSection section="grocery-intelligence" />
      <BottomNav />
    </KitchenRouteGuard>
  );
}
