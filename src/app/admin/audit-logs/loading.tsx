import { ManagementTableSkeleton } from "@/components/layout/dashboard-skeleton";

export default function AdminAuditLogsLoading() {
  return (
    <ManagementTableSkeleton showCta={false} filterStyle="audit" rows={8} />
  );
}
