import { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { ROOM_STATUS, ROOM_STATUSES } from '../room-status';
import type { RoomStatus } from '../types';
import { RoomTag } from './room-tag';

export interface RackRoom {
  id: string;
  number: string;
  floor: number;
  status: RoomStatus;
  /** Texto adicional al pasar el cursor (tipo, huésped). */
  detail?: string;
}

/** Casillero de recepción: un llavero por habitación, agrupado por piso. */
export function RoomRack({ rooms }: { rooms: RackRoom[] }) {
  const floors = useMemo(() => {
    const map = new Map<number, RackRoom[]>();
    for (const room of rooms) {
      map.set(room.floor, [...(map.get(room.floor) ?? []), room]);
    }
    return [...map.entries()].sort(([a], [b]) => a - b);
  }, [rooms]);

  return (
    <div className="divide-y">
      {floors.map(([floor, list]) => (
        <div
          key={floor}
          className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:gap-4"
        >
          <p className="w-14 shrink-0 text-sm text-muted-foreground sm:pt-3">
            Piso {floor}
          </p>
          <ul className="flex min-w-0 flex-1 flex-wrap gap-2">
            {list.map((room) => {
              const { label } = ROOM_STATUS[room.status];
              return (
                <li
                  key={room.id}
                  className="flex"
                  title={[label, room.detail].filter(Boolean).join(' · ')}
                >
                  <RoomTag number={room.number} status={room.status} />
                  <span className="sr-only">: {label}</span>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** Leyenda del casillero con el total por estado. */
export function RackLegend({
  counts,
  className,
}: {
  counts: Record<RoomStatus, number>;
  className?: string;
}) {
  return (
    <ul className={cn('flex flex-wrap gap-x-5 gap-y-2 text-sm', className)}>
      {ROOM_STATUSES.map((s) => (
        <li key={s} className="flex items-center gap-2">
          <span className={cn('size-2 rounded-full', ROOM_STATUS[s].dot)} />
          <span className="text-muted-foreground">{ROOM_STATUS[s].label}</span>
          <span className="font-medium tabular-nums">{counts[s]}</span>
        </li>
      ))}
    </ul>
  );
}
