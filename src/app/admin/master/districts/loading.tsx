import { ManagementTableSkeleton } from "@/components/layout/dashboard-skeleton";

export default function AdminDistrictsLoading() {
  return <ManagementTableSkeleton showCta filterStyle="segmented" rows={8} />;
}
