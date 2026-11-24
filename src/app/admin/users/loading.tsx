import { ManagementTableSkeleton } from "@/components/layout/dashboard-skeleton";

export default function AdminUsersLoading() {
  return <ManagementTableSkeleton showCta filterStyle="segmented" rows={6} />;
}
