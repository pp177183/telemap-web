import React, { useMemo } from 'react';
import { TelecomSite, SiteStatus } from '../types';
import { PieChart, BarChart3, TrendingUp, Activity, Map, Server, Building2 } from 'lucide-react';

interface AnalyticsDashboardProps {
  sites: TelecomSite[];
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ sites }) => {
  // Calculate Statistics
  const stats = useMemo(() => {
    const total = sites.length;
    const active = sites.filter(s => s.status === SiteStatus.ACTIVE).length;
    const inactive = sites.filter(s => s.status === SiteStatus.INACTIVE).length;
    
    // Group by Type
    const byType = sites.reduce((acc, site) => {
      acc[site.type] = (acc[site.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Group by Province
    const byProvince = sites.reduce((acc, site) => {
      acc[site.province] = (acc[site.province] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Group by Municipality
    const byMunicipality = sites.reduce((acc, site) => {
      const muni = site.municipality || 'Desconocido';
      acc[muni] = (acc[muni] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Sort Types by count
    const sortedTypes = Object.entries(byType)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5); // Top 5 types

    // Sort Provinces by count
    const sortedProvinces = Object.entries(byProvince)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5); // Top 5 provinces

    // Sort Municipalities by count
    const sortedMunicipalities = Object.entries(byMunicipality)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10); // Top 10 municipalities

    return { total, active, inactive, sortedTypes, sortedProvinces, sortedMunicipalities };
  }, [sites]);

  const activePercentage = stats.total > 0 ? Math.round((stats.active / stats.total) * 100) : 0;
  const inactivePercentage = stats.total > 0 ? Math.round((stats.inactive / stats.total) * 100) : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-200">
          <TrendingUp className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Dashboard de Análisis</h2>
          <p className="text-slate-500 text-sm">Visión general métrica del inventario de red.</p>
        </div>
      </div>

      {/* Top Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500 uppercase tracking-wide">Total Emplazamientos</p>
            <h3 className="text-4xl font-bold text-slate-900 mt-2">{stats.total}</h3>
          </div>
          <div className="p-4 bg-slate-100 rounded-full">
            <Activity className="w-8 h-8 text-slate-600" />
          </div>
        </div>

        {/* Active Card */}
        <div className="bg-white p-6 rounded-2xl border border-emerald-100 shadow-sm flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-50 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
          <div>
            <p className="text-sm font-medium text-emerald-600 uppercase tracking-wide flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              Activos
            </p>
            <div className="flex items-end gap-2 mt-2">
              <h3 className="text-4xl font-bold text-slate-900">{stats.active}</h3>
              <span className="text-emerald-600 font-medium mb-1">({activePercentage}%)</span>
            </div>
          </div>
          <div className="w-full bg-emerald-100 h-1.5 rounded-full mt-4">
            <div className="bg-emerald-500 h-1.5 rounded-full transition-all duration-1000" style={{ width: `${activePercentage}%` }}></div>
          </div>
        </div>

        {/* Inactive Card */}
        <div className="bg-white p-6 rounded-2xl border border-red-100 shadow-sm flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-red-50 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
          <div>
            <p className="text-sm font-medium text-red-600 uppercase tracking-wide flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500"></span>
              Inactivos / Mantenimiento
            </p>
            <div className="flex items-end gap-2 mt-2">
              <h3 className="text-4xl font-bold text-slate-900">{stats.inactive}</h3>
              <span className="text-red-600 font-medium mb-1">({inactivePercentage}%)</span>
            </div>
          </div>
          <div className="w-full bg-red-100 h-1.5 rounded-full mt-4">
            <div className="bg-red-500 h-1.5 rounded-full transition-all duration-1000" style={{ width: `${inactivePercentage}%` }}></div>
          </div>
        </div>
      </div>

      {/* Breakdown Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Distribution by Type */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 mb-6 pb-4 border-b border-slate-100">
            <Server className="w-5 h-5 text-indigo-600" />
            <h3 className="text-lg font-bold text-slate-900">Distribución por Tipo (Top 5)</h3>
          </div>
          <div className="space-y-4">
            {stats.sortedTypes.map(([type, count], index) => {
              const percentage = Math.round((count / stats.total) * 100);
              return (
                <div key={type} className="group">
                  <div className="flex justify-between text-sm font-medium mb-1">
                    <span className="text-slate-700">{type}</span>
                    <span className="text-slate-500">{count} sitios ({percentage}%)</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                    <div 
                      className="bg-indigo-500 h-2.5 rounded-full transition-all duration-1000 group-hover:bg-indigo-600" 
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
            {stats.sortedTypes.length === 0 && <p className="text-slate-400 text-center py-4">Sin datos disponibles</p>}
          </div>
        </div>

        {/* Distribution by Province */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 mb-6 pb-4 border-b border-slate-100">
            <Map className="w-5 h-5 text-blue-600" />
            <h3 className="text-lg font-bold text-slate-900">Distribución por Provincia (Top 5)</h3>
          </div>
          <div className="space-y-5">
             {stats.sortedProvinces.map(([province, count], index) => {
               const percentage = Math.round((count / stats.total) * 100);
               return (
                 <div key={province} className="flex items-center gap-4">
                   <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-lg shrink-0 border border-blue-100">
                     {index + 1}
                   </div>
                   <div className="flex-1">
                      <div className="flex justify-between items-center mb-1">
                        <h4 className="font-semibold text-slate-800">{province}</h4>
                        <span className="text-xs font-bold bg-slate-100 px-2 py-0.5 rounded text-slate-600">{count}</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-1.5">
                        <div 
                          className="bg-blue-500 h-1.5 rounded-full" 
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                   </div>
                 </div>
               );
             })}
             {stats.sortedProvinces.length === 0 && <p className="text-slate-400 text-center py-4">Sin datos geográficos</p>}
          </div>
        </div>
      </div>

      {/* Distribution by Municipality - Full Width */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2 mb-6 pb-4 border-b border-slate-100">
            <Building2 className="w-5 h-5 text-emerald-600" />
            <h3 className="text-lg font-bold text-slate-900">Top Municipios</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
            {stats.sortedMunicipalities.map(([municipality, count]) => {
                const percentage = Math.round((count / stats.total) * 100);
                return (
                    <div key={municipality}>
                        <div className="flex justify-between items-end mb-2">
                            <span className="font-medium text-slate-800">{municipality}</span>
                            <span className="text-sm text-slate-500 font-mono">{count}</span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-sm h-3 relative overflow-hidden">
                             <div 
                                className="bg-emerald-500 h-full rounded-sm transition-all duration-1000" 
                                style={{ width: `${percentage}%` }}
                             ></div>
                        </div>
                    </div>
                )
            })}
             {stats.sortedMunicipalities.length === 0 && <p className="text-slate-400 text-center col-span-2 py-4">Sin datos de municipios</p>}
        </div>
      </div>
    </div>
  );
};