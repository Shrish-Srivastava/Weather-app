import { Outlet } from 'react-router-dom';
import { FilterProvider } from '../contexts/FilterContext';
import Header from './Header';
import FilterBar from './FilterBar';
import './Layout.css';

export default function Layout() {
  return (
    <FilterProvider>
      <div className="layout">
        <Header />
        <main className="layout-main">
          <FilterBar />
          <Outlet />
        </main>
      </div>
    </FilterProvider>
  );
}
