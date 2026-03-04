import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { LocationProvider } from './contexts/LocationContext';
import Layout from './components/Layout';
import CurrentWeather from './views/CurrentWeather';
import Forecast from './views/Forecast';
import Historical from './views/Historical';
import Marine from './views/Marine';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <CurrentWeather /> },
      { path: 'forecast', element: <Forecast /> },
      { path: 'historical', element: <Historical /> },
      { path: 'marine', element: <Marine /> },
    ],
  },
]);

export default function App() {
  return (
    <LocationProvider>
      <RouterProvider router={router} />
    </LocationProvider>
  );
}
