import type { Metadata } from "next";
import { CryptoTableSection } from "@/components/dashboard/CryptoTableSection";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Criptomoedas",
};

export default function CryptoListPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Criptomoedas</h1>
        <p className="mt-1 text-sm text-muted">
          As 100 maiores criptomoedas por capitalização de mercado.
        </p>
      </div>
      <CryptoTableSection limit={100} />
    </div>
  );
}
