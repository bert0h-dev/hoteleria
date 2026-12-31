import { useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  Crown,
  LogOut,
  Broom,
} from 'lucide-react';
import { formatDay, formatDayTime, formatRelative } from '@/lib/format';
import { cn } from '@/lib/utils';
import { isBlockingStatus, ROOM_STATUS } from '../room-status';
import type { Room } from '../types';
import { RoomTag } from './room-tag';

export function RoomCard({
  room,
  onClick,
}: {
  room: Room;
  onClick: () => void;
}) {
  // Hora de referencia para marcar salidas vencidas (no en cada render).
  const [renderedAt] = useState(() => Date.now());
  const style = ROOM_STATUS[room.status];
  const Icon = style.icon;

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex flex-col gap-3 rounded-xl border bg-card p-3 text-left transition-colors hover:border-foreground/25 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
        room.blockOverdue && 'border-destructive/60',
        !room.isActive && 'border-dashed opacity-50',
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <RoomTag number={room.number} status={room.status} size="lg" />
        {room.currentStay?.guest.isVip && (
          <Crown
            className="size-4 text-amber-600 dark:text-amber-400"
            aria-label="Huésped VIP"
          />
        )}
      </div>

      <div className="min-w-0 space-y-0.5">
        <p className="truncate text-sm font-medium">{room.roomType.name}</p>
        <p className="flex items-center gap-1 text-xs text-muted-foreground">
          <Icon className="size-3" />
          {room.isActive ? style.label : 'Dada de baja'}
        </p>
      </div>

      {room.currentStay && (
        <div className="space-y-0.5 rounded-lg bg-muted/60 px-2 py-1.5">
          <p className="truncate text-xs font-medium">
            {room.currentStay.guest.firstName} {room.currentStay.guest.lastName}
          </p>
          <p
            className={cn(
              'flex items-center gap-1 text-[11px]',
              new Date(room.currentStay.checkOut).getTime() < renderedAt
                ? 'font-medium text-destructive'
                : 'text-muted-foreground',
            )}
          >
            <LogOut className="size-3 shrink-0" />
            {formatDayTime(room.currentStay.checkOut)}
          </p>
        </div>
      )}

      {room.isActive && isBlockingStatus(room.status) && (
        <p
          className={cn(
            'flex items-center gap-1 text-[11px] font-medium',
            room.blockOverdue ? 'text-destructive' : 'text-muted-foreground',
          )}
        >
          {room.blockOverdue ? (
            <AlertTriangle className="size-3 shrink-0" />
          ) : (
            <CalendarClock className="size-3 shrink-0" />
          )}
          {room.blockOverdue
            ? 'Vencido · ' + formatDay(room.blockedUntil!)
            : room.blockedUntil
              ? 'Hasta ' + formatDay(room.blockedUntil)
              : 'Indefinido'}
        </p>
      )}

      {room.lastCleanedBy && room.lastCleanedAt && (
        <p
          className="flex items-center gap-1 truncate border-t pt-2 text-[11px] text-muted-foreground"
          title={`Última limpieza: ${room.lastCleanedBy.name}`}
        >
          <Broom className="size-3 shrink-0" />
          <span className="truncate">
            {room.lastCleanedBy.name.split(' ')[0]} ·{' '}
            {formatRelative(room.lastCleanedAt)}
          </span>
        </p>
      )}
    </button>
  );
}
