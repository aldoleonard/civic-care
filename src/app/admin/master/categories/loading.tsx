import { ManagementTableSkeleton } from "@/components/layout/dashboard-skeleton";

export default function AdminCategoriesLoading() {
  return <ManagementTableSkeleton showCta filterStyle="pills" rows={6} />;
}
