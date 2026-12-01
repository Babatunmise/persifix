import AhuvaDestination from "@/components/AhuvaDestination";
import BottomNav from "@/components/BottomNav";
import KitchenRouteGuard from "@/components/KitchenRouteGuard";

export default async function AhuvaDestinationPage({
  params,
}: {
  params: Promise<{ destination: string }>;
}) {
  const { destination } = await params;
  return (
    <KitchenRouteGuard>
      <AhuvaDestination slug={destination} />
      <BottomNav />
    </KitchenRouteGuard>
  );
}
