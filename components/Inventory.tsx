import React, { useState, useMemo, useRef, useEffect } from 'react';
import { SiteCard } from './SiteCard';
import { MapView } from './MapView';
import { TelecomSite, SiteStatus } from '../types';
import { Search, Filter, Trash2, Download, Upload, LayoutGrid, Map as MapIcon, Cloud, RefreshCw } from 'lucide-react';
import * as XLSX from 'xlsx';

interface InventoryProps {
  sites: TelecomSite[];
  onSiteSelect: (site: TelecomSite) => void;
  onClearAll: () => void;
  onImport: (sites: TelecomSite[]) => void;
}

export const Inventory: React.FC<InventoryProps> = ({ sites, onSiteSelect, onClearAll, onImport }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<SiteStatus | 'ALL'>('ALL');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [view, setView] = useState<'LIST' | 'MAP'>('LIST');
  const [isSyncing, setIsSyncing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Dynamically calculate unique types available in the data
  const uniqueTypes = useMemo(() => {
    const types = new Set(sites.map(site => site.type));
    return Array.from(types).sort();
  }, [sites]);

  const filteredSites = useMemo(() => {
    return sites.filter(site => {
      const lowerSearch = searchTerm.toLowerCase();
      const matchesSearch = 
        site.name.toLowerCase().includes(lowerSearch) ||
        site.id.toLowerCase().includes(lowerSearch) ||
        (site.oldName && site.oldName.toLowerCase().includes(lowerSearch)) ||
        site.address.toLowerCase().includes(lowerSearch) ||
        site.municipality.toLowerCase().includes(lowerSearch) ||
        site.province.toLowerCase().includes(lowerSearch) ||
        (site.cups && site.cups.toLowerCase().includes(lowerSearch));
      
      const matchesStatus = statusFilter === 'ALL' || site.status === statusFilter;
      const matchesType = typeFilter === 'ALL' || site.type === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [sites, searchTerm, statusFilter, typeFilter]);

  // Excel Columns Mapping
  const HEADERS = {
    id: "Código",
    name: "Nombre de emplazamiento",
    oldName: "Nombre Antiguo",
    type: "Tipo de emplazamiento",
    address: "Dirección",
    municipality: "Municipio",
    province: "Provincia",
    cups: "CUPS",
    status: "Estado",
    notes: "Notas",
    powerType: "Tipo Alimentación",
    cmcModel: "Modelo CMC"
  };

  const processImportData = (data: any[]) => {
    const importedSites: TelecomSite[] = data.map((row: any) => ({
      id: row[HEADERS.id] || `UNKNOWN-${Math.random().toString(36).substr(2, 5)}`,
      name: row[HEADERS.name] || 'Sin nombre',
      oldName: row[HEADERS.oldName] || '',
      type: row[HEADERS.type] ? String(row[HEADERS.type]) : 'Desconocido',
      address: row[HEADERS.address] || '',
      municipality: row[HEADERS.municipality] || '',
      province: row[HEADERS.province] || '',
      cups: row[HEADERS.cups] || '',
      status: (Object.values(SiteStatus).includes(row[HEADERS.status]) ? row[HEADERS.status] : SiteStatus.INACTIVE) as SiteStatus,
      notes: row[HEADERS.notes] || '',
      powerType: row[HEADERS.powerType] || '220V',
      cmcModel: row[HEADERS.cmcModel] || 'Generación 1'
    }));
    return importedSites;
  };

  const handleExport = () => {
    const data = sites.map(site => ({
      [HEADERS.id]: site.id,
      [HEADERS.name]: site.name,
      [HEADERS.oldName]: site.oldName || '',
      [HEADERS.type]: site.type,
      [HEADERS.address]: site.address,
      [HEADERS.municipality]: site.municipality,
      [HEADERS.province]: site.province,
      [HEADERS.cups]: site.cups,
      [HEADERS.status]: site.status,
      [HEADERS.notes]: site.notes,
      [HEADERS.powerType]: site.powerType || '',
      [HEADERS.cmcModel]: site.cmcModel || ''
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Emplazamientos");
    XLSX.writeFile(workbook, "Emplazamientos_Telecom.xlsx");
  };

  const handleImportTrigger = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const bstr = evt.target?.result;
      if (!bstr) return;

      try {
        const workbook = XLSX.read(bstr, { type: 'binary' });
        const wsname = workbook.SheetNames[0];
        const ws = workbook.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);
        const importedSites = processImportData(data);
        onImport(importedSites);
      } catch (error) {
        console.error("Error parsing Excel:", error);
        alert("Error al leer el archivo Excel. Asegúrate de que el formato sea correcto.");
      }
    };
    reader.readAsBinaryString(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleCloudSync = async () => {
    const savedUrl = localStorage.getItem('telemap_sheet_url');
    let url = prompt("Introduce el enlace de Google Sheets 'Publicado en la web' (Formato CSV):", savedUrl || "");

    if (!url) return;

    // Basic validation to ensure it's a CSV link if it comes from google
    if (url.includes('docs.google.com') && !url.includes('output=csv')) {
       // Try to auto-fix common mistake of pasting the edit link
       if (confirm("El enlace parece ser de edición. ¿Intentar convertirlo a enlace de exportación CSV?")) {
           url = url.replace('/edit', '/export').replace(/#gid=.*/, '') + '?format=csv';
       }
    }

    localStorage.setItem('telemap_sheet_url', url);
    setIsSyncing(true);

    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('Network response was not ok');
        
        const arrayBuffer = await response.arrayBuffer();
        const workbook = XLSX.read(arrayBuffer, { type: 'array' });
        const wsname = workbook.SheetNames[0];
        const ws = workbook.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);
        
        const importedSites = processImportData(data);
        
        if (importedSites.length > 0) {
            onImport(importedSites);
        } else {
            alert("No se encontraron datos válidos en el archivo.");
        }
    } catch (error) {
        console.error("Sync error:", error);
        alert("Error al sincronizar. Verifica que el enlace sea 'Publicado en la web' como CSV y que no tenga restricciones de acceso.");
    } finally {
        setIsSyncing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex flex-col xl:flex-row gap-4">
          
          {/* Search Box */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar por ID, Nombre, Antiguo, CUPS..."
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all bg-white"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="flex flex-col md:flex-row gap-4 items-center">
            
            {/* Filters Group */}
            <div className="flex gap-2 w-full md:w-auto">
                <select 
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as SiteStatus | 'ALL')}
                  className="px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-700 focus:ring-2 focus:ring-indigo-500 outline-none w-full md:w-auto"
                >
                  <option value="ALL">Todos los Estados</option>
                  {Object.values(SiteStatus).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                
                <select 
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-700 focus:ring-2 focus:ring-indigo-500 outline-none w-full md:w-auto"
                >
                  <option value="ALL">Todos los Tipos</option>
                  {uniqueTypes.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
            </div>

            {/* View Toggle */}
            <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200 w-full md:w-auto">
                <button 
                    onClick={() => setView('LIST')}
                    className={`flex-1 md:flex-none px-3 py-1.5 rounded-md text-sm font-medium flex items-center justify-center gap-2 transition-all ${
                        view === 'LIST' 
                        ? 'bg-white text-indigo-600 shadow-sm' 
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                >
                    <LayoutGrid className="w-4 h-4" />
                    <span className="hidden sm:inline">Lista</span>
                </button>
                <button 
                    onClick={() => setView('MAP')}
                    className={`flex-1 md:flex-none px-3 py-1.5 rounded-md text-sm font-medium flex items-center justify-center gap-2 transition-all ${
                        view === 'MAP' 
                        ? 'bg-white text-indigo-600 shadow-sm' 
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                >
                    <MapIcon className="w-4 h-4" />
                    <span className="hidden sm:inline">Mapa</span>
                </button>
            </div>

            {/* Actions Group */}
            <div className="flex gap-2 w-full md:w-auto border-t md:border-t-0 md:border-l border-slate-200 pt-4 md:pt-0 md:pl-4">
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept=".xlsx, .xls"
                  onChange={handleFileChange}
                />
                
                <button
                  onClick={handleCloudSync}
                  disabled={isSyncing}
                  className={`p-2.5 bg-indigo-50 text-indigo-600 border border-indigo-100 hover:bg-indigo-100 rounded-lg transition-colors flex items-center justify-center ${isSyncing ? 'opacity-50 cursor-not-allowed' : ''}`}
                  title="Sincronizar con Google Sheets (Nube)"
                >
                  {isSyncing ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Cloud className="w-5 h-5" />}
                </button>

                <button
                  onClick={handleImportTrigger}
                  className="p-2.5 bg-emerald-50 text-emerald-600 border border-emerald-100 hover:bg-emerald-100 rounded-lg transition-colors flex items-center justify-center"
                  title="Importar Excel Local"
                >
                  <Upload className="w-5 h-5" />
                </button>

                <button
                  onClick={handleExport}
                  className="p-2.5 bg-blue-50 text-blue-600 border border-blue-100 hover:bg-blue-100 rounded-lg transition-colors flex items-center justify-center"
                  title="Descargar planilla Excel"
                >
                  <Download className="w-5 h-5" />
                </button>

                <button
                  onClick={onClearAll}
                  className="p-2.5 bg-red-50 text-red-600 border border-red-100 hover:bg-red-100 rounded-lg transition-colors flex items-center justify-center"
                  title="Borrar todos los emplazamientos"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
            </div>
          </div>
        </div>
      </div>

      {view === 'LIST' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSites.length > 0 ? (
            filteredSites.map(site => (
                <SiteCard key={site.id} site={site} onSelect={onSiteSelect} />
            ))
            ) : (
            <div className="col-span-full text-center py-20 text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                <Filter className="w-10 h-10 mx-auto mb-3 text-slate-300" />
                <p className="text-lg font-medium">No se encontraron emplazamientos</p>
                <p className="text-sm">Intenta ajustar los filtros o el término de búsqueda</p>
                {sites.length > 0 && (
                    <button 
                    onClick={() => { setSearchTerm(''); setStatusFilter('ALL'); setTypeFilter('ALL'); }}
                    className="mt-4 text-indigo-600 hover:text-indigo-700 text-sm font-medium"
                    >
                    Limpiar filtros
                    </button>
                )}
                {sites.length === 0 && (
                    <div className="mt-4 space-y-2">
                        <p className="text-sm text-slate-400">El inventario está vacío.</p>
                        <div className="flex gap-3 justify-center">
                            <button 
                                onClick={handleCloudSync}
                                className="text-indigo-600 hover:text-indigo-700 text-sm font-medium flex items-center justify-center gap-1"
                            >
                                <Cloud className="w-3 h-3" />
                                Sincronizar Drive
                            </button>
                            <span className="text-slate-300">|</span>
                            <button 
                                onClick={handleImportTrigger}
                                className="text-emerald-600 hover:text-emerald-700 text-sm font-medium flex items-center justify-center gap-1"
                            >
                                <Upload className="w-3 h-3" />
                                Subir Excel
                            </button>
                        </div>
                    </div>
                )}
            </div>
            )}
        </div>
      ) : (
        <MapView sites={filteredSites} />
      )}
    </div>
  );
};