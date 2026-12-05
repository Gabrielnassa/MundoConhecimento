import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter, createMemoryRouter, Navigate, type RouteObject } from 'react-router';
import { ChildLayout } from './features/child/ChildLayout';
import { CollectionPage } from './features/child/CollectionPage';
import { PlayDaysPage } from './features/child/PlayDaysPage';
import { SessionPage } from './features/child/SessionPage';
import { TrailMapPage } from './features/child/TrailMapPage';
import { WhoPlaysPage } from './features/child/WhoPlaysPage';
import { WorldPage } from './features/child/WorldPage';

// Área dos pais e vitrine carregam sob demanda (primeira carga da criança mais leve).
const AdultLayout = lazy(() =>
  import('./features/adult/AdultLayout').then((m) => ({ default: m.AdultLayout })),
);
const AdultHomePage = lazy(() =>
  import('./features/adult/AdultHomePage').then((m) => ({ default: m.AdultHomePage })),
);
const ChildFormPage = lazy(() =>
  import('./features/adult/ChildFormPage').then((m) => ({ default: m.ChildFormPage })),
);
const ChildSettingsPage = lazy(() =>
  import('./features/adult/ChildSettingsPage').then((m) => ({ default: m.ChildSettingsPage })),
);
const AccountPage = lazy(() =>
  import('./features/adult/AccountPage').then((m) => ({ default: m.AccountPage })),
);
const PrivacyPage = lazy(() =>
  import('./features/adult/PrivacyPage').then((m) => ({ default: m.PrivacyPage })),
);
const ChildReportPage = lazy(() =>
  import('./features/adult/ChildReportPage').then((m) => ({ default: m.ChildReportPage })),
);
const ParentsReportPage = lazy(() =>
  import('./features/adult/ParentsReportPage').then((m) => ({ default: m.ParentsReportPage })),
);
const SpeechPage = lazy(() => import('./features/adult/SpeechPage').then((m) => ({ default: m.SpeechPage })));
const ClassroomsPage = lazy(() =>
  import('./features/adult/ClassroomsPage').then((m) => ({ default: m.ClassroomsPage })),
);
const ResearchPage = lazy(() =>
  import('./features/adult/ResearchPage').then((m) => ({ default: m.ResearchPage })),
);
// Lugares extras da criança (desenho, músicas, prancha, amigos): também sob demanda.
const DesenharPage = lazy(() =>
  import('./features/child/DesenharPage').then((m) => ({ default: m.DesenharPage })),
);
const CantarPage = lazy(() => import('./features/child/CantarPage').then((m) => ({ default: m.CantarPage })));
const PranchaPage = lazy(() =>
  import('./features/child/PranchaPage').then((m) => ({ default: m.PranchaPage })),
);
const AmigosPage = lazy(() => import('./features/child/AmigosPage').then((m) => ({ default: m.AmigosPage })));
const RotinaPage = lazy(() => import('./features/child/RotinaPage').then((m) => ({ default: m.RotinaPage })));
const DesignPage = lazy(() => import('./features/DesignPage').then((m) => ({ default: m.DesignPage })));

const wait = (el: ReactNode) => <Suspense fallback={null}>{el}</Suspense>;

const routes: RouteObject[] = [
  { path: '/', element: <WhoPlaysPage /> },
  {
    element: <ChildLayout />,
    children: [
      { path: '/mundo', element: <WorldPage /> },
      { path: '/trilha/:trailId', element: <TrailMapPage /> },
      { path: '/jogar/:trailId/:phaseId', element: <SessionPage /> },
      { path: '/colecao', element: <CollectionPage /> },
      { path: '/dias', element: <PlayDaysPage /> },
      { path: '/desenhar', element: wait(<DesenharPage />) },
      { path: '/cantar', element: wait(<CantarPage />) },
      { path: '/falar-figuras', element: wait(<PranchaPage />) },
      { path: '/amigos', element: wait(<AmigosPage />) },
      { path: '/rotina', element: wait(<RotinaPage />) },
    ],
  },
  {
    path: '/adulto',
    element: wait(<AdultLayout />),
    children: [
      { index: true, element: wait(<AdultHomePage />) },
      { path: 'crianca/nova', element: wait(<ChildFormPage />) },
      { path: 'crianca/:childId/editar', element: wait(<ChildFormPage />) },
      { path: 'crianca/:childId/config', element: wait(<ChildSettingsPage />) },
      { path: 'crianca/:childId/fala', element: wait(<SpeechPage />) },
      { path: 'crianca/:childId', element: wait(<ChildReportPage />) },
      { path: 'relatorio/:childId?', element: wait(<ParentsReportPage />) },
      { path: 'turmas', element: wait(<ClassroomsPage />) },
      { path: 'pesquisa', element: wait(<ResearchPage />) },
      { path: 'conta', element: wait(<AccountPage />) },
      { path: 'privacidade', element: wait(<PrivacyPage />) },
    ],
  },
  { path: '/design', element: wait(<DesignPage />) },
  { path: '*', element: <Navigate to="/" replace /> },
];

// Build de demonstração (`npm run build:demo`): a página roda numa moldura sem endereço
// próprio, então as rotas ficam só na memória.
export const router =
  import.meta.env.MODE === 'demo' ? createMemoryRouter(routes) : createBrowserRouter(routes);
