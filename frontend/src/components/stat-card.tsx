import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

/** Tarjeta de métrica: etiqueta, valor y nota opcional. */
export function StatCard({
  label,
  value,
  hint,
  alert,
  to,
  loading,
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  /** Pide atención: pinta la nota (o el valor, si no hay nota) en rojo. */
  alert?: boolean;
  /** Si se indica, la tarjeta entera es un enlace. */
  to?: string;
  loading?: boolean;
}) {
  const card = (
    <Card
      className={cn(
        'h-full gap-0 p-4',
        to && 'transition-colors group-hover:bg-muted/50',
      )}
    >
      <p className="text-sm text-muted-foreground">{label}</p>
      {loading ? (
        <Skeleton className="mt-1 h-8 w-12" />
      ) : (
        <p
          className={cn(
            'mt-1 text-2xl font-medium tabular-nums',
            alert && !hint && 'text-destructive',
          )}
        >
          {value}
        </p>
      )}
      {hint && (
        <p
          className={cn(
            'mt-1 text-xs text-muted-foreground',
            alert && 'text-destructive',
          )}
        >
          {hint}
        </p>
      )}
    </Card>
  );

  return to ? (
    <Link
      to={to}
      className="group rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {card}
    </Link>
  ) : (
    card
  );
}
