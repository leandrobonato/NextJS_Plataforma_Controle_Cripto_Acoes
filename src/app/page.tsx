import { Suspense } from "react";
import { GlobalStatsSection } from "@/components/dashboard/GlobalStatsSection";
import { CryptoTableSection } from "@/components/dashboard/CryptoTableSection";
import { StocksTableSection } from "@/components/dashboard/StocksTableSection";
import { SkeletonStatCards, SkeletonTableRows } from "@/components/ui/Skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";

export const dynamic = "force-dynamic";

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Painel de Controle Analítico
        </h1>
        <p className="mt-1 text-sm text-muted">
          Cotações de criptomoedas e ações atualizadas a cada acesso, renderizadas no servidor.
        </p>
      </div>

      <Suspense fallback={<SkeletonStatCards />}>
        <GlobalStatsSection />
      </Suspense>

      <Suspense
        fallback={
          <Card>
            <CardHeader>
              <CardTitle>Criptomoedas em destaque</CardTitle>
            </CardHeader>
            <CardContent>
              <SkeletonTableRows rows={8} cols={6} />
            </CardContent>
          </Card>
        }
      >
        <CryptoTableSection />
      </Suspense>

      <Suspense
        fallback={
          <Card>
            <CardHeader>
              <CardTitle>Ações acompanhadas</CardTitle>
            </CardHeader>
            <CardContent>
              <SkeletonTableRows rows={8} cols={5} />
            </CardContent>
          </Card>
        }
      >
        <StocksTableSection />
      </Suspense>
    </div>
  );
}
