import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { AmbientBackground } from './AmbientBackground';
import { DataProvider } from './DataProvider';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

export function DashboardLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <DataProvider>
      <div className="relative min-h-screen w-full">
        <AmbientBackground />
        <Sidebar
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
        />
        <div className="min-h-screen px-4 py-4 sm:px-6 lg:pl-[288px] lg:pr-6">
          <div className="mx-auto max-w-[1280px]">
            <Header onOpenMobile={() => setMobileOpen(true)} />
            <main className="pb-10">
              <Outlet />
            </main>
          </div>
        </div>
      </div>
    </DataProvider>
  );
}
