import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Skeleton, SkeletonChart, SkeletonStatCards } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <Skeleton className="h-6 w-56" />
      <Card>
        <CardHeader>
          <Skeleton className="h-4 w-32" />
        </CardHeader>
        <CardContent>
          <SkeletonChart />
        </CardContent>
      </Card>
      <SkeletonStatCards count={6} />
    </div>
  );
}
