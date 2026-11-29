import AhuvaCookingStudio from "@/components/AhuvaCookingStudio";
import KitchenRouteGuard from "@/components/KitchenRouteGuard";

export default function AhuvaStudioPage() {
  return (
    <KitchenRouteGuard>
      <AhuvaCookingStudio />
    </KitchenRouteGuard>
  );
}
