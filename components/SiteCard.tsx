import React from 'react';
import { TelecomSite, SiteStatus } from '../types';
import { MapPin, Server, Building2, Zap, Cpu, History } from 'lucide-react';

interface SiteCardProps {
  site: TelecomSite;
  onSelect: (site: TelecomSite) => void;
}

export const SiteCard: React.FC<SiteCardProps> = ({ site, onSelect }) => {
  const getStatusColor = (status: SiteStatus) => {
    switch (status) {
      case SiteStatus.ACTIVE: return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case SiteStatus.INACTIVE: return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div 
      onClick={() => onSelect(site)}
      className="bg-white rounded-xl border border-slate-200 p-5 hover:shadow-lg transition-all cursor-pointer group flex flex-col gap-3"
    >
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-2">
           <div className="p-2 bg-indigo-50 rounded-lg group-hover:bg-indigo-100 transition-colors">
             <Server className="w-5 h-5 text-indigo-600" />
           </div>
           <div>
             <h3 className="font-semibold text-slate-900 leading-tight">{site.name}</h3>
             <span className="text-xs text-slate-500 font-mono">{site.id}</span>
           </div>
        </div>
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(site.status)}`}>
          {site.status}
        </span>
      </div>

      <div className="space-y-2 mt-2 pt-2 border-t border-slate-100">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
          <span className="truncate">{site.address}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <Building2 className="w-4 h-4 text-slate-400 shrink-0" />
          <span className="truncate">{site.municipality}, {site.province}</span>
        </div>
        
        {site.oldName && (
          <div className="flex items-center gap-2 text-xs text-slate-500 italic">
             <History className="w-3.5 h-3.5 text-slate-400 shrink-0" />
             <span className="truncate">Ex: {site.oldName}</span>
          </div>
        )}
        
        <div className="flex flex-wrap gap-2 mt-2">
            <span className="px-2 py-1 bg-slate-100 rounded text-xs text-slate-600 font-medium">{site.type}</span>
            {site.powerType && (
                <span className="px-2 py-1 bg-amber-50 text-amber-700 rounded text-xs border border-amber-100 flex items-center gap-1">
                    <Zap className="w-3 h-3" />
                    {site.powerType}
                </span>
            )}
            {site.cmcModel && (
                <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs border border-blue-100 flex items-center gap-1">
                    <Cpu className="w-3 h-3" />
                    {site.cmcModel}
                </span>
            )}
        </div>
      </div>
    </div>
  );
};