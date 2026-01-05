import React, { useState, useEffect } from 'react';
import { Login } from './components/Login';
import { Inventory } from './components/Inventory';
import { AIDiscovery } from './components/AIDiscovery';
import { SiteDetailModal } from './components/SiteDetailModal';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { UserManagementModal } from './components/UserManagementModal';
import { CloudSetupModal } from './components/CloudSetupModal';
import { TelecomSite, ViewMode } from './types';
import { MOCK_SITES, MOCK_SECONDARY_SITES } from './constants';
import { LayoutGrid, Globe, LogOut, Radio, BarChart3, Network, Zap, Users, Cloud, CloudOff } from 'lucide-react';
import { cloudService } from './services/cloud';

const App: React.FC = () => {
  // --- STATE INITIALIZATION ---
  
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    const saved = localStorage.getItem('telemap_auth');
    return saved === 'true';
  });

  const [viewMode, setViewMode] = useState<ViewMode>('INVENTORY');
  const [selectedSite, setSelectedSite] = useState<TelecomSite | null>(null);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isCloudModalOpen, setIsCloudModalOpen] = useState(false);
  
  // Cloud State
  const [isCloudConnected, setIsCloudConnected] = useState(false);

  // Data States
  const [sites, setSites] = useState<TelecomSite[]>(() => {
    const saved = localStorage.getItem('telemap_sites');
    try {
        return saved ? JSON.parse(saved) : MOCK_SITES;
    } catch (e) {
        return MOCK_SITES;
    }
  });

  const [secondarySites, setSecondarySites] = useState<TelecomSite[]>(() => {
    const saved = localStorage.getItem('telemap_secondary_sites');
    try {
        return saved ? JSON.parse(saved) : MOCK_SECONDARY_SITES;
    } catch (e) {
        return MOCK_SECONDARY_SITES;
    }
  });

  // --- PERSISTENCE EFFECTS ---

  useEffect(() => {
    localStorage.setItem('telemap_auth', String(isLoggedIn));
  }, [isLoggedIn]);

  // Local persistence only if NOT connected to cloud (Cloud overrides local)
  useEffect(() => {
    if (!isCloudConnected) {
        localStorage.setItem('telemap_sites', JSON.stringify(sites));
    }
  }, [sites, isCloudConnected]);

  useEffect(() => {
    if (!isCloudConnected) {
        localStorage.setItem('telemap_secondary_sites', JSON.stringify(secondarySites));
    }
  }, [secondarySites, isCloudConnected]);

  // --- CLOUD INITIALIZATION ---
  useEffect(() => {
      const savedConfig = localStorage.getItem('telemap_firebase_config');
      if (savedConfig) {
          try {
              const config = JSON.parse(savedConfig);
              const success = cloudService.initialize(config);
              if (success) {
                  setIsCloudConnected(true);
                  // Setup listeners
                  cloudService.subscribeToSites((cloudSites) => {
                      if (cloudSites && cloudSites.length > 0) setSites(cloudSites);
                  });
                  cloudService.subscribeToSecondarySites((cloudSites) => {
                      if (cloudSites && cloudSites.length > 0) setSecondarySites(cloudSites);
                  });
              }
          } catch (e) {
              console.error("Failed to auto-connect cloud", e);
          }
      }
  }, []);

  const handleCloudConnected = () => {
      setIsCloudConnected(true);
      // Immediately subscribe
      cloudService.subscribeToSites((cloudSites) => {
          if (cloudSites.length > 0) {
              setSites(cloudSites); 
          } else {
              // If cloud is empty, upload local
              cloudService.overrideSites(sites);
          }
      });
      cloudService.subscribeToSecondarySites((cloudSites) => {
          if (cloudSites.length > 0) {
              setSecondarySites(cloudSites);
          } else {
              cloudService.overrideSecondarySites(secondarySites);
          }
      });
      // Users are handled in UserManagementModal
  };

  const handleDisconnectCloud = () => {
      if (confirm("¿Desconectar de la nube? Volverás a usar los datos locales.")) {
          cloudService.disconnect();
          setIsCloudConnected(false);
          localStorage.removeItem('telemap_firebase_config');
          window.location.reload(); // Simple refresh to clear state cleanly
      }
  };

  // --- DATA HANDLERS ---

  const handleClearAll = () => {
    if (window.confirm('Are you sure you want to delete all sites? This cannot be undone.')) {
        const empty: TelecomSite[] = [];
        if (viewMode === 'SECONDARY_NODES') {
            setSecondarySites(empty);
            if (isCloudConnected) cloudService.overrideSecondarySites(empty);
        } else {
            setSites(empty);
            if (isCloudConnected) cloudService.overrideSites(empty);
        }
        setSelectedSite(null);
    }
  };

  const handleImportSites = (newSites: TelecomSite[]) => {
    if (viewMode === 'SECONDARY_NODES') {
        setSecondarySites(newSites);
        if (isCloudConnected) cloudService.overrideSecondarySites(newSites);
    } else {
        setSites(newSites);
        if (isCloudConnected) cloudService.overrideSites(newSites);
    }
    alert(`Successfully imported ${newSites.length} sites.`);
  };

  const handleUpdateSite = (updatedSite: TelecomSite) => {
    // Optimistic update
    const updater = (prev: TelecomSite[]) => {
        const exists = prev.some(s => s.id === updatedSite.id);
        if (exists) return prev.map(s => s.id === updatedSite.id ? updatedSite : s);
        return [...prev, updatedSite]; // Should theoretically be add, but this handles simple updates
    };

    // If cloud is connected, send there
    if (isCloudConnected) {
        if (viewMode === 'SECONDARY_NODES') {
             cloudService.saveSecondarySite(updatedSite);
        } else {
             cloudService.saveSite(updatedSite);
        }
    }

    // Local state update (for immediate UI feedback if offline or latency)
    if (viewMode === 'SECONDARY_NODES') {
        setSecondarySites(prev => updater(prev));
    } else {
        setSites(prev => updater(prev));
    }
    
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex justify-between items-center overflow-x-auto">
          <div className="flex items-center gap-3 shrink-0 mr-8">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
              <Radio className="w-6 h-6 text-white" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">TeleMap<span className="text-indigo-600">Pro</span></h1>
              <p className="text-xs text-slate-500 font-medium -mt-1">Infrastructure Management</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <nav className="flex items-center gap-2">
              <button
                onClick={() => setViewMode('INVENTORY')}
                className={getNavBtnClass('INVENTORY', 'bg-indigo-600 shadow-indigo-200')}
              >
                <LayoutGrid className="w-4 h-4" />
                <span className="hidden xl:inline">Inventory</span>
              </button>
              
              <button
                onClick={() => setViewMode('SECONDARY_NODES')}
                className={getNavBtnClass('SECONDARY_NODES', 'bg-violet-600 shadow-violet-200')}
              >
                <Network className="w-4 h-4" />
                <span className="hidden xl:inline">Nodos Sec.</span>
              </button>

              <button
                onClick={() => setViewMode('TELE_POWER_220V')}
                className={getNavBtnClass('TELE_POWER_220V', 'bg-amber-500 shadow-amber-200')}
              >
                <Zap className="w-4 h-4" />
                <span className="hidden xl:inline">Power 220V</span>
              </button>

              <button
                onClick={() => setViewMode('ANALYTICS')}
                className={getNavBtnClass('ANALYTICS', 'bg-emerald-600 shadow-emerald-200')}
              >
                <BarChart3 className="w-4 h-4" />
                <span className="hidden xl:inline">Analytics</span>
              </button>

              <button
                onClick={() => setViewMode('DISCOVERY')}
                className={getNavBtnClass('DISCOVERY', 'bg-blue-600 shadow-blue-200')}
              >
                <Globe className="w-4 h-4" />
                <span className="hidden xl:inline">AI Discovery</span>
              </button>

              {/* Botón de Gestión de Usuarios */}
              <button
                onClick={() => setIsUserModalOpen(true)}
                className="px-4 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2 border shadow-sm duration-200 bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
                title="Gestión de Usuarios"
              >
                <Users className="w-4 h-4" />
                <span className="hidden 2xl:inline">Usuarios</span>
              </button>
            </nav>

            <div className="h-8 w-px bg-slate-200 mx-2 hidden sm:block"></div>
            
            {/* Cloud Toggle */}
            <button 
                onClick={() => isCloudConnected ? handleDisconnectCloud() : setIsCloudModalOpen(true)}
                className={`p-2.5 rounded-xl transition-colors ${isCloudConnected ? 'bg-indigo-100 text-indigo-700 hover:bg-red-100 hover:text-red-600' : 'text-slate-400 hover:bg-slate-100'}`}
                title={isCloudConnected ? "Conectado a la Nube (Click para desconectar)" : "Modo Local (Click para conectar a Nube)"}
            >
                {isCloudConnected ? <Cloud className="w-5 h-5" /> : <CloudOff className="w-5 h-5" />}
            </button>

            <button 
              onClick={() => setIsLoggedIn(false)}
              className="p-2.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
              title="Cerrar Sesión"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-4 sm:p-6 lg:p-8">
        {viewMode === 'INVENTORY' && (
            <Inventory 
                sites={sites} 
                onSiteSelect={setSelectedSite} 
                onClearAll={handleClearAll}
                onImport={handleImportSites}
            />
        )}

        {viewMode === 'SECONDARY_NODES' && (
            <div className="space-y-4">
                <div className="bg-violet-50 p-4 rounded-xl border border-violet-100 flex items-center gap-3 text-violet-800">
                    <Network className="w-6 h-6" />
                    <div>
                        <h2 className="font-bold text-lg">Inventario de Nodos Secundarios</h2>
                        <p className="text-sm opacity-80">Gestión de repetidores, microcells y equipamiento auxiliar.</p>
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
             <div className="space-y-4">
                <div className="bg-amber-50 p-4 rounded-xl border border-amber-100 flex items-center gap-3 text-amber-800">
                    <Zap className="w-6 h-6" />
                    <div>
                        <h2 className="font-bold text-lg">Suministros 220V</h2>
                        <p className="text-sm opacity-80">Emplazamientos filtrados por tipo de alimentación 220V.</p>
                    </div>
                </div>
                <Inventory 
                    sites={sites.filter(s => s.powerType === '220V')} 
                    onSiteSelect={setSelectedSite} 
                    onClearAll={() => {}} // Disabled for filtered view
                    onImport={() => {}} // Disabled for filtered view
                />
            </div>
        )}

        {viewMode === 'ANALYTICS' && (
            <AnalyticsDashboard sites={[...sites, ...secondarySites]} />
        )}

        {viewMode === 'DISCOVERY' && (
            <AIDiscovery />
        )}
      </main>

      {/* Modals */}
      {selectedSite && (
        <SiteDetailModal 
          site={selectedSite} 
          onClose={() => setSelectedSite(null)} 
          onUpdate={handleUpdateSite}
        />
      )}

      {isUserModalOpen && (
          <UserManagementModal onClose={() => setIsUserModalOpen(false)} />
      )}

      {isCloudModalOpen && (
          <CloudSetupModal 
            onClose={() => setIsCloudModalOpen(false)} 
            onConnected={handleCloudConnected}
          />
      )}
    </div>
  );
};

export default App;