import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLocation, useNavigate } from 'react-router';
import { AlertCircle, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react';
import { z } from 'zod';
import { Logo } from '@/components/logo';
import { ThemePicker } from '@/features/theme/theme-picker';
import { Button } from '@/components/ui/button';
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/features/auth/auth-context';
import {
  RackLegend,
  RoomRack,
  type RackRoom,
} from '@/features/rooms/components/room-rack';
import { ROOM_STATUSES } from '@/features/rooms/room-status';
import type { RoomStatus } from '@/features/rooms/types';
import { getErrorMessage } from '@/lib/api';

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Escribe tu correo')
    .pipe(z.email('El correo no es válido')),
  password: z.string().min(1, 'Escribe tu contraseña'),
});

type LoginValues = z.infer<typeof loginSchema>;

const CURRENT_YEAR = new Date().getFullYear();

const HIGHLIGHTS = [
  'Disponibilidad en tiempo real, sin dobles reservas',
  'Llegadas, salidas y limpieza en un solo lugar',
  'Cada quien ve solo lo que necesita para su puesto',
];

// A = disponible, O = ocupada, L = limpieza, M = mantenimiento.
const SAMPLE_STATUS: Record<string, RoomStatus> = {
  A: 'AVAILABLE',
  O: 'OCCUPIED',
  L: 'CLEANING',
  M: 'MAINTENANCE',
};
const SAMPLE_ROOMS: RackRoom[] = ['OOALOAOA', 'AOOOLAOO', 'OAMOAOLA'].flatMap(
  (codes, i) =>
    [...codes].map((code, j) => {
      const number = String((i + 1) * 100 + j + 1);
      return { id: number, number, floor: i + 1, status: SAMPLE_STATUS[code] };
    }),
);
const SAMPLE_COUNTS = Object.fromEntries(
  ROOM_STATUSES.map((s) => [
    s,
    SAMPLE_ROOMS.filter((r) => r.status === s).length,
  ]),
) as Record<RoomStatus, number>;

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = handleSubmit(async ({ email, password }) => {
    setServerError(null);
    try {
      await login(email, password);
      const from = (location.state as { from?: Location } | null)?.from;
      navigate(from?.pathname ?? '/', { replace: true });
    } catch (error) {
      setServerError(getErrorMessage(error));
    }
  });

  return (
    <div className="grid min-h-svh bg-background lg:grid-cols-[1.1fr_1fr]">
      {/* Presentación: el casillero de recepción con datos de muestra */}
      <aside className="hidden border-r bg-muted/60 p-12 lg:flex lg:flex-col">
        <Logo />

        <div className="my-auto w-full max-w-xl space-y-10 py-10">
          <h1 className="text-4xl leading-tight font-medium tracking-tight xl:text-5xl xl:leading-tight">
            Recepción, reservas, habitaciones y cobros en un solo panel
          </h1>

          <figure className="space-y-3">
            <div className="space-y-5 rounded-xl bg-card p-6 ring-1 ring-foreground/10">
              <RoomRack rooms={SAMPLE_ROOMS} />
              <RackLegend counts={SAMPLE_COUNTS} />
            </div>
            <figcaption className="text-xs text-muted-foreground">
              Casillero con datos de muestra
            </figcaption>
          </figure>

          <ul className="space-y-2 text-muted-foreground">
            {HIGHLIGHTS.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        </div>

        <p className="text-sm text-muted-foreground">
          © {CURRENT_YEAR} Hotelería
        </p>
      </aside>

      {/* Formulario */}
      <main className="relative flex flex-col p-6 sm:p-10">
        <div className="flex items-center justify-between">
          <div className="lg:hidden">
            <Logo />
          </div>
          <div className="ml-auto">
            <ThemePicker />
          </div>
        </div>

        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          <div className="mb-8 space-y-2">
            <h2 className="text-3xl font-medium">Iniciar sesión</h2>
            <p className="text-muted-foreground">
              Entra con tu correo para continuar con tu turno
            </p>
          </div>

          <form onSubmit={onSubmit} noValidate>
            <FieldGroup className="gap-5">
              {serverError && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
                >
                  <AlertCircle className="mt-0.5 size-4 shrink-0" />
                  <p>{serverError}</p>
                </div>
              )}

              <Field data-invalid={!!errors.email}>
                <FieldLabel htmlFor="email">Correo electrónico</FieldLabel>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    autoFocus
                    placeholder="tu@correo.com"
                    className="h-11 pl-10"
                    aria-invalid={!!errors.email}
                    {...register('email')}
                  />
                </div>
                <FieldError errors={[errors.email]} />
              </Field>

              <Field data-invalid={!!errors.password}>
                <FieldLabel htmlFor="password">Contraseña</FieldLabel>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    className="h-11 px-10"
                    aria-invalid={!!errors.password}
                    {...register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                    aria-label={
                      showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'
                    }
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                </div>
                <FieldError errors={[errors.password]} />
              </Field>

              <Button
                type="submit"
                size="lg"
                disabled={isSubmitting}
                className="h-11 w-full"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="animate-spin" />
                    Entrando…
                  </>
                ) : (
                  'Entrar'
                )}
              </Button>
            </FieldGroup>
          </form>

          <p className="mt-8 text-center text-sm text-muted-foreground">
            ¿Olvidaste tu contraseña? Pide a un administrador que la
            restablezca.
          </p>
        </div>
      </main>
    </div>
  );
}
