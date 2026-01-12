import { Outlet } from 'react-router-dom';
import { Header } from '@/components/Header';

/**
 * ClientLayout : layout pour toutes les pages client
 * Inclut le Header avec logo + nom utilisateur
 */
export const ClientLayout = () => {
  return (
    <>
      <Header />
      <div className="px-4 pb-28">
        <Outlet />
      </div>
    </>
  );
};
