import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter, Navigate } from 'react-router';
import { ChildLayout } from './features/child/ChildLayout';
import { CollectionPage } from './features/child/CollectionPage';
import { PlayDaysPage } from './features/child/PlayDaysPage';
import { SessionPage } from './features/child/SessionPage';
import { TrailMapPage } from './features/child/TrailMapPage';
import { WhoPlaysPage } from './features/child/WhoPlaysPage';
import { WorldPage } from './features/child/WorldPage';

// Área do adulto e vitrine carregam sob demanda (primeira carga da criança mais leve).
const AdultLayout = lazy(() =>
  import('./features/adult/AdultLayout').then((m) => ({ default: m.AdultLayout })),
);
const AdultHomePage = lazy(() =>
  import('./features/adult/AdultHomePage').then((m) => ({ default: m.AdultHomePage })),
);
const ChildFormPage = lazy(() =>
  import('./features/adult/ChildFormPage').then((m) => ({ default: m.ChildFormPage })),
);
const DesignPage = lazy(() => import('./features/DesignPage').then((m) => ({ default: m.DesignPage })));

const wait = (el: ReactNode) => <Suspense fallback={null}>{el}</Suspense>;

export const router = createBrowserRouter([
  { path: '/', element: <WhoPlaysPage /> },
  {
    element: <ChildLayout />,
    children: [
      { path: '/mundo', element: <WorldPage /> },
      { path: '/trilha/:trailId', element: <TrailMapPage /> },
      { path: '/jogar/:trailId/:phaseId', element: <SessionPage /> },
      { path: '/colecao', element: <CollectionPage /> },
      { path: '/dias', element: <PlayDaysPage /> },
    ],
  },
  {
    path: '/adulto',
    element: wait(<AdultLayout />),
    children: [
      { index: true, element: wait(<AdultHomePage />) },
      { path: 'crianca/nova', element: wait(<ChildFormPage />) },
      { path: 'crianca/:childId/editar', element: wait(<ChildFormPage />) },
    ],
  },
  { path: '/design', element: wait(<DesignPage />) },
  { path: '*', element: <Navigate to="/" replace /> },
]);
