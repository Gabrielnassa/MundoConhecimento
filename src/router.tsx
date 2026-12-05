import { createBrowserRouter } from 'react-router';
import { DesignPage } from './features/DesignPage';
import { StartPage } from './features/child/StartPage';

export const router = createBrowserRouter([
  { path: '/', element: <StartPage /> },
  { path: '/design', element: <DesignPage /> },
]);
