import { redirect } from "next/navigation";

export default function KitchenCookingPage() {
  // Keep the legacy route pointed at the single, canonical Ahuva experience.
  redirect("/ahuva-studio");
}
