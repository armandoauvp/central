import { cn } from "@/lib/utils";

/**
 * Aviso de transparência exigido (regra da CVM) em todo material que cita os
 * ETFs da AUVP. Fica no rodapé de todas as páginas, e não só nas que citam os
 * ETFs hoje, para nenhuma menção nova ir ao ar sem ele.
 */
export function AvisoEtfs({ className }: { className?: string }) {
  return (
    <p className={cn("text-xs text-muted-foreground font-roboto text-center", className)}>
      <strong className="font-bold text-foreground">Aviso de transparência:</strong> A AUVP recebe
      remuneração relacionada a todos os ETFs deste site.
    </p>
  );
}
