import BottomNav from "@/components/BottomNav";
import KitchenRouteGuard from "@/components/KitchenRouteGuard";
import KitchenStudioSection from "@/components/KitchenStudioSection";

export default function SavedPreparationsPage() {
  return (
    <KitchenRouteGuard>
      <KitchenStudioSection section="saved-preparations" />
      <BottomNav />
    </KitchenRouteGuard>
  );
}
