import React, { useState, useEffect } from 'react';
import { Login } from './components/Login';
import { Inventory } from './components/Inventory';
import { AIDiscovery } from './components/AIDiscovery';
import { SiteDetailModal } from './components/SiteDetailModal';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { TelecomSite, ViewMode } from './types';
import { MOCK_SITES, MOCK_SECONDARY_SITES } from './constants';
import { LayoutGrid, Globe, LogOut, Radio, BarChart3, Network, Zap } from 'lucide-react';

const App: React.FC = () => {
  // --- STATE INITIALIZATION WITH PERSISTENCE ---
  
  // 1. Session Persistence
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    const saved = localStorage.getItem('telemap_auth');
    return saved === 'true';
  });

  const [viewMode, setViewMode] = useState<ViewMode>('INVENTORY');
  const [selectedSite, setSelectedSite] = useState<TelecomSite | null>(null);
  
  // 2. Sites Persistence
  const [sites, setSites] = useState<TelecomSite[]>(() => {
    const saved = localStorage.getItem('telemap_sites');
    try {
        return saved ? JSON.parse(saved) : MOCK_SITES;
    } catch (e) {
        console.error("Failed to load sites", e);
        return MOCK_SITES;
    }
  });

  // 3. Secondary Sites Persistence
  const [secondarySites, setSecondarySites] = useState<TelecomSite[]>(() => {
    const saved = localStorage.getItem('telemap_secondary_sites');
    try {
        return saved ? JSON.parse(saved) : MOCK_SECONDARY_SITES;
    } catch (e) {
        console.error("Failed to load secondary sites", e);
        return MOCK_SECONDARY_SITES;
    }
  });

  // --- PERSISTENCE EFFECTS ---
  // These run whenever the data changes to save it to the browser

  useEffect(() => {
    localStorage.setItem('telemap_auth', String(isLoggedIn));
  }, [isLoggedIn]);

  useEffect(() => {
    localStorage.setItem('telemap_sites', JSON.stringify(sites));
  }, [sites]);

  useEffect(() => {
    localStorage.setItem('telemap_secondary_sites', JSON.stringify(secondarySites));
  }, [secondarySites]);


  // --- HANDLERS ---

  const handleClearAll = () => {
    if (window.confirm('Are you sure you want to delete all sites? This cannot be undone.')) {
        if (viewMode === 'SECONDARY_NODES') {
            setSecondarySites([]);
        } else {
            setSites([]);
        }
        setSelectedSite(null);
    }
  };

  const handleImportSites = (newSites: TelecomSite[]) => {
    if (viewMode === 'SECONDARY_NODES') {
        setSecondarySites(newSites);
    } else {
        setSites(newSites);
    }
    alert(`Successfully imported ${newSites.length} sites.`);
  };

  const handleUpdateSite = (updatedSite: TelecomSite) => {
    // Try to update in main list
    setSites(prev => {
        const exists = prev.some(s => s.id === updatedSite.id);
        if (exists) return prev.map(s => s.id === updatedSite.id ? updatedSite : s);
        return prev;
    });
    // Try to update in secondary list
    setSecondarySites(prev => {
        const exists = prev.some(s => s.id === updatedSite.id);
        if (exists) return prev.map(s => s.id === updatedSite.id ? updatedSite : s);
        return prev;
    });
    setSelectedSite(updatedSite);
  };

  // Helper for button styles
  const getNavBtnClass = (mode: ViewMode, activeColorClass: string) => {
    const isActive = viewMode === mode;
    const baseClass = "px-4 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2 border shadow-sm duration-200";
    
    if (isActive) {
        return `${baseClass} ${activeColorClass} text-white border-transparent transform scale-105 shadow-md`;
    }
    return `${baseClass} bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900`;
  };

  if (!isLoggedIn) {
    return <Login onLogin={() => setIsLoggedIn(true)} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Navbar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex justify-between items-center">
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
              <Radio className="w-6 h-6 text-white" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">TeleMap<span className="text-indigo-600">Pro</span></h1>
              <p className="text-xs text-slate-500 font-medium -mt-1">Infrastructure Management</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <nav className="hidden xl:flex items-center gap-3">
              <button
                onClick={() => setViewMode('INVENTORY')}
                className={getNavBtnClass('INVENTORY', 'bg-indigo-600 shadow-indigo-200')}
              >
                <LayoutGrid className="w-4 h-4" />
                Inventory
              </button>
              
              <button
                onClick={() => setViewMode('SECONDARY_NODES')}
                className={getNavBtnClass('SECONDARY_NODES', 'bg-violet-600 shadow-violet-200')}
              >
                <Network className="w-4 h-4" />
                Nodos Secundarios
              </button>

              <button
                onClick={() => setViewMode('TELE_POWER_220V')}
                className={getNavBtnClass('TELE_POWER_220V', 'bg-amber-500 shadow-amber-200')}
              >
                <Zap className="w-4 h-4" />
                Tele-alimentación 220 V
              </button>

              <button
                onClick={() => setViewMode('ANALYTICS')}
                className={getNavBtnClass('ANALYTICS', 'bg-emerald-600 shadow-emerald-200')}
              >
                <BarChart3 className="w-4 h-4" />
                Analytics
              </button>
              <button
                onClick={() => setViewMode('DISCOVERY')}
                className={getNavBtnClass('DISCOVERY', 'bg-blue-600 shadow-blue-200')}
              >
                <Globe className="w-4 h-4" />
                AI Discovery
              </button>
            </nav>

            <div className="h-8 w-px bg-slate-200 hidden xl:block mx-2"></div>

            <button 
              onClick={() => setIsLoggedIn(false)}
              className="group flex items-center gap-2 px-3 py-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition-all border border-transparent hover:border-red-100"
              title="Logout"
            >
              <LogOut className="w-5 h-5 transition-transform group-hover:-translate-x-0.5" />
              <span className="hidden lg:inline text-sm font-medium">Salir</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        {viewMode === 'INVENTORY' && (
          <div className="space-y-6 animate-fade-in">
             <div className="flex justify-between items-end border-b border-slate-200 pb-4">
                <div>
                  <h2 className="text-3xl font-bold text-slate-900">Site Inventory</h2>
                  <p className="text-slate-600 mt-1">Manage and monitor active telecommunication nodes.</p>
                </div>
             </div>
             <Inventory 
               sites={sites} 
               onSiteSelect={setSelectedSite} 
               onClearAll={handleClearAll}
               onImport={handleImportSites}
             />
          </div>
        )}

        {viewMode === 'SECONDARY_NODES' && (
          <div className="space-y-6 animate-fade-in">
             <div className="flex justify-between items-end border-b border-slate-200 pb-4">
                <div>
                  <h2 className="text-3xl font-bold text-slate-900 text-violet-900">Nodos Secundarios</h2>
                  <p className="text-slate-600 mt-1">Gestión de micro-celdas, repetidores y equipamiento auxiliar.</p>
                </div>
             </div>
             <Inventory 
               sites={secondarySites} 
               onSiteSelect={setSelectedSite} 
               onClearAll={handleClearAll}
               onImport={handleImportSites}
             />
          </div>
        )}

        {viewMode === 'TELE_POWER_220V' && (
          <div className="space-y-6 animate-fade-in">
             <div className="flex justify-between items-end border-b border-slate-200 pb-4">
                <div>
                  <h2 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
                      <div className="bg-amber-100 p-2 rounded-lg"><Zap className="w-8 h-8 text-amber-600" /></div>
                      Tele-alimentación 220 V
                  </h2>
                  <p className="text-slate-600 mt-1">Gestión completa de suministro eléctrico (Todos los emplazamientos).</p>
                </div>
             </div>
             <Inventory 
               sites={sites} 
               onSiteSelect={setSelectedSite} 
               onClearAll={handleClearAll}
               onImport={handleImportSites}
             />
          </div>
        )}

        {viewMode === 'ANALYTICS' && (
          <AnalyticsDashboard sites={sites} />
        )}

        {viewMode === 'DISCOVERY' && (
          <AIDiscovery />
        )}
      </main>

      {/* Site Detail Modal */}
      {selectedSite && (
        <SiteDetailModal 
          site={selectedSite} 
          onClose={() => setSelectedSite(null)}
          onUpdate={handleUpdateSite}
        />
      )}
    </div>
  );
};

export default App;