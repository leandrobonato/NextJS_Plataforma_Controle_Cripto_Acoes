import type { Metadata } from "next";
import { StocksTableSection } from "@/components/dashboard/StocksTableSection";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ações",
};

export default function StocksListPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Ações</h1>
        <p className="mt-1 text-sm text-muted">
          Lista curada de ações acompanhadas pelo painel, via Yahoo Finance.
        </p>
      </div>
      <StocksTableSection />
    </div>
  );
}
