import { ManagementTableSkeleton } from "@/components/layout/dashboard-skeleton";

export default function AdminBlogLoading() {
  return <ManagementTableSkeleton showCta filterStyle="segmented" rows={6} />;
}
