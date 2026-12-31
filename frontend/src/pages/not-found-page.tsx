import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { RoomTag } from '@/features/rooms/components/room-tag';

export function NotFoundPage() {
  return (
    <div className="grid min-h-svh place-items-center bg-background p-6">
      <div className="flex flex-col items-center gap-6 text-center">
        <RoomTag number="404" size="xl" />
        <div className="space-y-1">
          <h1 className="text-xl font-medium">Página no encontrada</h1>
          <p className="text-sm text-muted-foreground">
            La página que buscas no existe o fue movida
          </p>
        </div>
        <Button nativeButton={false} render={<Link to="/" />}>
          Volver al inicio
        </Button>
      </div>
    </div>
  );
}
