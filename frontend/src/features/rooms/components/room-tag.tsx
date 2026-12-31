import { cn } from '@/lib/utils';
import { ROOM_STATUS } from '../room-status';
import type { RoomStatus } from '../types';

/**
 * Número de habitación como etiqueta de llavero. Es la forma de mostrar una
 * habitación en todo el sistema; con `status`, la perforación y el fondo
 * toman el color del estado.
 */
export function RoomTag({
  number,
  status,
  size = 'default',
  className,
}: {
  number: string;
  status?: RoomStatus;
  size?: 'default' | 'lg' | 'xl';
  className?: string;
}) {
  const style = status && ROOM_STATUS[status];
  return (
    <span
      className={cn(
        'inline-flex shrink-0 flex-col items-center gap-1 rounded-lg px-2 pt-1.5 pb-1 leading-5 font-medium tabular-nums ring-1 ring-inset',
        size === 'default' && 'min-w-11 text-sm',
        size === 'lg' && 'min-w-12 text-base',
        size === 'xl' && 'min-w-16 gap-2 rounded-xl px-3 pt-2.5 pb-2 text-2xl',
        style ? style.badge : 'bg-muted text-foreground ring-foreground/10',
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          'size-1.5 rounded-full',
          style ? style.dot : 'bg-muted-foreground/50',
        )}
      />
      {number}
    </span>
  );
}
