import { Link } from 'react-router';
import {
  AlertTriangle,
  CircleAlert,
  Database,
  Info,
  Server,
  type LucideIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { PageHeader } from '@/components/page-header';
import { StatCard } from '@/components/stat-card';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/features/auth/auth-context';
import { OccupancyChart } from '@/features/dashboard/components/occupancy-chart';
import {
  useDashboard,
  type Dashboard,
  type DashboardAlert,
} from '@/features/dashboard/dashboard-api';
import { useHealth } from '@/features/health/use-health';
import { RackLegend, RoomRack } from '@/features/rooms/components/room-rack';
import { RoomTag } from '@/features/rooms/components/room-tag';
import { useRooms } from '@/features/rooms/rooms-api';
import { formatCents, formatRelative, todayInHotel } from '@/lib/format';
import { cn } from '@/lib/utils';

const plural = (n: number, one: string, many: string) =>
  `${n} ${n === 1 ? one : many}`;

/** "2026-12-31" → "Jueves 31 de diciembre". */
function dayTitle(date: string) {
  const text = new Date(`${date}T12:00:00Z`)
    .toLocaleDateString('es-MX', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      timeZone: 'UTC',
    })
    .replace(',', '');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function HomePage() {
  const { hasRole } = useAuth();
  const { data, isLoading } = useDashboard();

  return (
    <div className="space-y-6">
      <PageHeader
        title={dayTitle(data?.today ?? todayInHotel())}
        description="Así está el hotel ahora"
      />

      <RackCard data={data} />

      {isLoading && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
      )}

      {data?.alerts && data.alerts.length > 0 && (
        <Alerts alerts={data.alerts} />
      )}

      {data?.frontDesk && data.money && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            label="Llegadas pendientes"
            value={String(data.frontDesk.arrivals)}
            to="/recepcion"
          />
          <StatCard
            label="Salidas de hoy"
            value={String(data.frontDesk.departures)}
            hint={
              data.frontDesk.overdue
                ? plural(data.frontDesk.overdue, 'vencida', 'vencidas')
                : undefined
            }
            alert={data.frontDesk.overdue > 0}
            to="/recepcion"
          />
          <StatCard
            label="Cobrado hoy"
            value={formatCents(data.money.collectedTodayCents)}
            to={hasRole('ADMIN') ? '/caja/cortes' : '/caja'}
          />
          <StatCard
            label="Por cobrar"
            value={formatCents(data.money.receivablesCents)}
            hint={plural(data.money.receivablesCount, 'cuenta', 'cuentas')}
            to="/cuentas-por-cobrar"
          />
        </div>
      )}

      {data && (
        <div className="grid items-start gap-6 lg:grid-cols-3">
          {data.forecast && (
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Ocupación de los próximos 14 días</CardTitle>
                <CardDescription>
                  Reservas confirmadas y huéspedes en casa sobre habitaciones
                  vendibles
                </CardDescription>
              </CardHeader>
              <CardContent>
                <OccupancyChart days={data.forecast} />
              </CardContent>
            </Card>
          )}
          <div className={cn('space-y-6', !data.forecast && 'lg:col-span-3')}>
            <CleaningCard data={data} />
            {hasRole('ADMIN') && <SystemStatusCard />}
          </div>
        </div>
      )}
    </div>
  );
}

const ALERT_STYLE: Record<
  DashboardAlert['severity'],
  { icon: LucideIcon; className: string }
> = {
  danger: {
    icon: CircleAlert,
    className:
      'border-rose-500/40 bg-rose-500/5 text-rose-700 dark:text-rose-300',
  },
  warning: {
    icon: AlertTriangle,
    className:
      'border-amber-500/40 bg-amber-500/5 text-amber-700 dark:text-amber-300',
  },
  info: {
    icon: Info,
    className: 'border-sky-500/40 bg-sky-500/5 text-sky-700 dark:text-sky-300',
  },
};

function Alerts({ alerts }: { alerts: DashboardAlert[] }) {
  return (
    <div className="grid gap-2 md:grid-cols-2">
      {alerts.map((a) => {
        const { icon: Icon, className } = ALERT_STYLE[a.severity];
        const body = (
          <>
            <Icon className="size-4 shrink-0" />
            <span className="flex-1 text-sm font-medium">{a.text}</span>
          </>
        );
        const cls = cn(
          'flex items-center gap-3 rounded-xl border px-4 py-3',
          className,
          a.link && 'transition-opacity hover:opacity-80',
        );
        return a.link ? (
          <Link key={a.kind + a.text} to={a.link} className={cls}>
            {body}
          </Link>
        ) : (
          <div key={a.kind + a.text} className={cls}>
            {body}
          </div>
        );
      })}
    </div>
  );
}

/** Casillero: la cifra del día y todas las habitaciones por piso. */
function RackCard({ data }: { data?: Dashboard }) {
  const { data: rooms, isError } = useRooms({});
  const figure = data?.occupancy
    ? {
        value: `${data.occupancy.percent}%`,
        label: 'de ocupación',
        note: `${data.occupancy.occupied} de ${data.occupancy.sellable} habitaciones`,
      }
    : data?.cleanedToday !== undefined
      ? {
          value: String(data.cleanedToday),
          label: data.cleanedToday === 1 ? 'limpieza tuya' : 'limpiezas tuyas',
          note: 'hoy',
        }
      : null;

  return (
    <Card className="gap-0 py-0">
      <div className="grid lg:grid-cols-[15rem_1fr]">
        <div className="flex flex-col justify-between gap-6 border-b p-6 lg:border-r lg:border-b-0">
          {figure ? (
            <div>
              <p className="text-5xl font-medium tabular-nums">
                {figure.value}
              </p>
              <p className="mt-2 text-base">{figure.label}</p>
              <p className="text-sm text-muted-foreground">{figure.note}</p>
            </div>
          ) : (
            <Skeleton className="h-24 w-32" />
          )}
          {data && (
            <p className="text-sm text-muted-foreground">
              {plural(data.rooms.total, 'activa', 'activas')} ·{' '}
              {plural(data.rooms.sellable, 'vendible', 'vendibles')} hoy
            </p>
          )}
        </div>
        <div className="min-w-0 space-y-5 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle>Habitaciones</CardTitle>
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={<Link to="/habitaciones" />}
            >
              Ver tablero
            </Button>
          </div>
          {rooms ? (
            rooms.length > 0 ? (
              <RoomRack
                rooms={rooms.map((r) => ({
                  id: r.id,
                  number: r.number,
                  floor: r.floor,
                  status: r.status,
                  detail: [
                    r.roomType.name,
                    r.currentStay &&
                      `${r.currentStay.guest.firstName} ${r.currentStay.guest.lastName}`,
                  ]
                    .filter(Boolean)
                    .join(' · '),
                }))}
              />
            ) : (
              <p className="text-sm text-muted-foreground">
                Aún no hay habitaciones registradas
              </p>
            )
          ) : isError ? (
            <p className="text-sm text-muted-foreground">
              No se pudieron cargar las habitaciones
            </p>
          ) : (
            <Skeleton className="h-28 w-full" />
          )}
          {data && <RackLegend counts={data.rooms.byStatus} />}
        </div>
      </div>
    </Card>
  );
}

function CleaningCard({ data }: { data: Dashboard }) {
  const { rooms } = data;
  return (
    <Card>
      <CardHeader>
        <CardTitle>Por limpiar</CardTitle>
        <CardDescription>
          {rooms.toClean.length === 0
            ? 'Todo limpio por ahora'
            : plural(rooms.toClean.length, 'habitación', 'habitaciones')}
        </CardDescription>
      </CardHeader>
      {(rooms.toClean.length > 0 || rooms.overdueBlocks > 0) && (
        <CardContent className="space-y-4">
          {rooms.toClean.length > 0 && (
            <ul className="space-y-2">
              {rooms.toClean.map((r) => (
                <li key={r.id} className="flex items-center gap-3">
                  <RoomTag number={r.number} status="CLEANING" />
                  <span className="min-w-0 flex-1 truncate">{r.roomType}</span>
                  <span className="text-xs text-muted-foreground">
                    {formatRelative(r.since)}
                  </span>
                </li>
              ))}
            </ul>
          )}
          {rooms.overdueBlocks > 0 && (
            <p className="text-sm text-destructive">
              {plural(
                rooms.overdueBlocks,
                'bloqueo con fecha de fin vencida',
                'bloqueos con fecha de fin vencida',
              )}
            </p>
          )}
        </CardContent>
      )}
    </Card>
  );
}

function SystemStatusCard() {
  const { data, isLoading, isError } = useHealth();
  const items = [
    {
      icon: Server,
      label: 'API',
      ok: !!data,
      text: isLoading ? 'Verificando…' : isError ? 'Sin conexión' : 'En línea',
    },
    {
      icon: Database,
      label: 'Base de datos',
      ok: data?.database === 'up',
      text: !data ? '—' : data.database === 'up' ? 'Conectada' : 'Sin conexión',
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Estado del sistema</CardTitle>
        <CardDescription>Se actualiza cada 30 segundos</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {items.map(({ icon: Icon, label, ok, text }) => (
          <div
            key={label}
            className="flex items-center gap-3 rounded-lg border p-3"
          >
            <Icon className="size-4 text-muted-foreground" />
            <span className="flex-1 text-sm">{label}</span>
            <span
              className={cn(
                'flex items-center gap-1.5 text-xs font-medium',
                ok ? 'text-success' : 'text-destructive',
                isLoading && 'text-muted-foreground',
              )}
            >
              <span className="size-2 rounded-full bg-current" />
              {text}
            </span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
