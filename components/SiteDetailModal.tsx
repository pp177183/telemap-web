import React, { useState, useEffect } from 'react';
import { TelecomSite, SiteStatus } from '../types';
import { X, Server, MapPin, Building2, FileText, Zap, Sparkles, Pencil, Save, ExternalLink, Cpu, History } from 'lucide-react';
import { analyzeSiteTech } from '../services/gemini';
import ReactMarkdown from 'react-markdown';

interface SiteDetailModalProps {
  site: TelecomSite;
  onClose: () => void;
  onUpdate: (site: TelecomSite) => void;
}

export const SiteDetailModal: React.FC<SiteDetailModalProps> = ({ site, onClose, onUpdate }) => {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<TelecomSite>(site);

  useEffect(() => {
    setFormData(site);
    // Generate AI analysis only when not editing and only once per site open
    if (!isEditing) {
        const fetchAnalysis = async () => {
            setIsAnalyzing(true);
            const promptData = JSON.stringify(site);
            const result = await analyzeSiteTech(promptData);
            setAnalysis(result);
            setIsAnalyzing(false);
        };
        fetchAnalysis();
    }
  }, [site]);

  const handleSave = () => {
      onUpdate(formData);
      setIsEditing(false);
  };

  const handleCancel = () => {
      setFormData(site);
      setIsEditing(false);
  };

  const openInMaps = () => {
      const query = encodeURIComponent(`${formData.address}, ${formData.municipality}, ${formData.province}`);
      window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex justify-between items-start sticky top-0 bg-white z-10">
          <div className="flex-1 mr-4">
            {isEditing ? (
                <div className="space-y-2">
                    <input 
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        className="text-2xl font-bold text-slate-900 w-full border-b border-slate-300 focus:border-indigo-500 outline-none pb-1 bg-white"
                        placeholder="Site Name"
                    />
                    <div className="grid grid-cols-2 gap-4">
                        <div className="flex items-center gap-2">
                            <span className="text-slate-400 text-sm">ID:</span>
                            <input 
                                type="text"
                                value={formData.id}
                                onChange={(e) => setFormData({...formData, id: e.target.value})}
                                className="bg-white border border-slate-200 rounded px-2 py-1 text-xs font-mono font-medium text-slate-700 outline-none focus:border-indigo-500 w-full"
                            />
                        </div>
                         <div className="flex items-center gap-2">
                            <span className="text-slate-400 text-sm">Antiguo:</span>
                            <input 
                                type="text"
                                value={formData.oldName || ''}
                                onChange={(e) => setFormData({...formData, oldName: e.target.value})}
                                className="bg-white border border-slate-200 rounded px-2 py-1 text-xs text-slate-700 outline-none focus:border-indigo-500 w-full"
                                placeholder="Nombre anterior"
                            />
                        </div>
                    </div>
                </div>
            ) : (
                <>
                    <div className="flex flex-col gap-1 mb-2">
                        <div className="flex items-center gap-3">
                            <h2 className="text-2xl font-bold text-slate-900">{site.name}</h2>
                            <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-mono font-medium">{site.id}</span>
                        </div>
                        {site.oldName && (
                             <div className="flex items-center gap-1.5 text-slate-500 text-sm italic">
                                <History className="w-3.5 h-3.5" />
                                <span>Ex: {site.oldName}</span>
                             </div>
                        )}
                    </div>
                    <div className="flex items-center gap-2 text-slate-500 cursor-pointer hover:text-indigo-600 transition-colors" onClick={openInMaps} title="Open in Google Maps">
                        <MapPin className="w-4 h-4" />
                        <span>{site.municipality}, {site.province}</span>
                        <ExternalLink className="w-3 h-3 ml-1 opacity-50" />
                    </div>
                </>
            )}
          </div>
          
          <div className="flex items-center gap-2">
            {!isEditing ? (
                <button 
                    onClick={() => setIsEditing(true)}
                    className="p-2 bg-indigo-50 text-indigo-600 rounded-full hover:bg-indigo-100 transition-colors"
                    title="Edit Site"
                >
                    <Pencil className="w-5 h-5" />
                </button>
            ) : (
                <>
                    <button 
                        onClick={handleSave}
                        className="p-2 bg-emerald-50 text-emerald-600 rounded-full hover:bg-emerald-100 transition-colors"
                        title="Save Changes"
                    >
                        <Save className="w-5 h-5" />
                    </button>
                    <button 
                        onClick={handleCancel}
                        className="p-2 bg-red-50 text-red-600 rounded-full hover:bg-red-100 transition-colors"
                        title="Cancel"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </>
            )}
            {!isEditing && (
                <button 
                    onClick={onClose}
                    className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400 hover:text-slate-600"
                >
                    <X className="w-6 h-6" />
                </button>
            )}
          </div>
        </div>

        <div className="p-6 space-y-8">
            {/* Key Info Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className={`p-4 rounded-xl border ${isEditing ? 'border-indigo-200 bg-indigo-50/30' : 'border-slate-200 bg-slate-50'}`}>
                    <div className="text-slate-500 text-xs uppercase tracking-wide font-semibold mb-1">Estado</div>
                    {isEditing ? (
                         <select 
                            value={formData.status}
                            onChange={(e) => setFormData({...formData, status: e.target.value as SiteStatus})}
                            className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                        >
                            {Object.values(SiteStatus).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    ) : (
                        <div className={`text-lg font-bold flex items-center gap-2 ${site.status === SiteStatus.ACTIVE ? 'text-emerald-600' : 'text-red-600'}`}>
                            <div className={`w-2.5 h-2.5 rounded-full ${site.status === SiteStatus.ACTIVE ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
                            {site.status}
                        </div>
                    )}
                </div>
                
                <div className={`p-4 rounded-xl border ${isEditing ? 'border-indigo-200 bg-indigo-50/30' : 'border-slate-200 bg-slate-50'}`}>
                    <div className="text-slate-500 text-xs uppercase tracking-wide font-semibold mb-1">Tipo de Emplazamiento</div>
                    {isEditing ? (
                         <input 
                            type="text"
                            value={formData.type}
                            onChange={(e) => setFormData({...formData, type: e.target.value})}
                            className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                            placeholder="Tipo de emplazamiento"
                        />
                    ) : (
                        <div className="text-lg font-bold text-slate-900 flex items-center gap-2">
                             <Server className="w-4 h-4 text-indigo-500" />
                            {site.type}
                        </div>
                    )}
                </div>

                {/* Power Type */}
                <div className={`p-4 rounded-xl border ${isEditing ? 'border-indigo-200 bg-indigo-50/30' : 'border-slate-200 bg-slate-50'}`}>
                    <div className="text-slate-500 text-xs uppercase tracking-wide font-semibold mb-1">Alimentación</div>
                    {isEditing ? (
                         <input 
                            type="text"
                            value={formData.powerType || ''}
                            onChange={(e) => setFormData({...formData, powerType: e.target.value})}
                            className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                            placeholder="e.g. 220V"
                        />
                    ) : (
                        <div className="text-lg font-bold text-slate-900 flex items-center gap-2">
                             <Zap className="w-4 h-4 text-amber-500" />
                            {site.powerType || 'N/A'}
                        </div>
                    )}
                </div>

                {/* CMC Model */}
                <div className={`p-4 rounded-xl border ${isEditing ? 'border-indigo-200 bg-indigo-50/30' : 'border-slate-200 bg-slate-50'}`}>
                    <div className="text-slate-500 text-xs uppercase tracking-wide font-semibold mb-1">Modelo CMC</div>
                    {isEditing ? (
                        <input 
                            type="text"
                            value={formData.cmcModel || ''}
                            onChange={(e) => setFormData({...formData, cmcModel: e.target.value})}
                            className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                            placeholder="e.g. Generación 1"
                        />
                    ) : (
                        <div className="text-lg font-bold text-slate-900 flex items-center gap-2">
                             <Cpu className="w-4 h-4 text-blue-500" />
                            {site.cmcModel || 'N/A'}
                        </div>
                    )}
                </div>

                <div className={`p-4 rounded-xl border md:col-span-2 ${isEditing ? 'border-indigo-200 bg-indigo-50/30' : 'border-slate-200 bg-slate-50'}`}>
                    <div className="text-slate-500 text-xs uppercase tracking-wide font-semibold mb-1">CUPS (Suministro Eléctrico)</div>
                    {isEditing ? (
                         <input 
                            type="text"
                            value={formData.cups || ''}
                            onChange={(e) => setFormData({...formData, cups: e.target.value})}
                            className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none font-mono"
                            placeholder="ES..."
                        />
                    ) : (
                        <div className="text-lg font-bold text-slate-900 flex items-center gap-2">
                             <Zap className="w-4 h-4 text-slate-400" />
                             {site.cups ? <span className="font-mono">{site.cups}</span> : <span className="text-slate-400 text-sm font-normal italic">No registrado</span>}
                        </div>
                    )}
                </div>
            </div>

            {/* Location Details */}
            <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Building2 className="w-5 h-5 text-indigo-600" />
                        Ubicación
                    </div>
                    {!isEditing && (
                        <button 
                            onClick={openInMaps}
                            className="text-xs flex items-center gap-1.5 text-indigo-600 hover:text-indigo-800 font-medium bg-indigo-50 px-3 py-1.5 rounded-full transition-colors"
                        >
                            <MapPin className="w-3.5 h-3.5" />
                            Ver en Maps
                        </button>
                    )}
                </h3>
                <div className={`rounded-xl p-5 border space-y-3 ${isEditing ? 'border-indigo-200 bg-white shadow-sm' : 'border-slate-200 bg-slate-50'}`}>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="sm:col-span-3">
                            <span className="block text-xs text-slate-500 uppercase font-semibold mb-1">Dirección</span>
                            {isEditing ? (
                                <input 
                                    type="text"
                                    value={formData.address}
                                    onChange={(e) => setFormData({...formData, address: e.target.value})}
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                                />
                            ) : (
                                <span className="text-slate-900 font-medium block">{site.address}</span>
                            )}
                        </div>
                        <div>
                            <span className="block text-xs text-slate-500 uppercase font-semibold mb-1">Municipio</span>
                             {isEditing ? (
                                <input 
                                    type="text"
                                    value={formData.municipality}
                                    onChange={(e) => setFormData({...formData, municipality: e.target.value})}
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                                />
                            ) : (
                                <span className="text-slate-900 font-medium">{site.municipality}</span>
                            )}
                        </div>
                        <div>
                            <span className="block text-xs text-slate-500 uppercase font-semibold mb-1">Provincia</span>
                             {isEditing ? (
                                <input 
                                    type="text"
                                    value={formData.province}
                                    onChange={(e) => setFormData({...formData, province: e.target.value})}
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                                />
                            ) : (
                                <span className="text-slate-900 font-medium">{site.province}</span>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Notes */}
            <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-indigo-600" />
                    Notas
                </h3>
                {isEditing ? (
                    <textarea 
                        value={formData.notes}
                        onChange={(e) => setFormData({...formData, notes: e.target.value})}
                        className="w-full h-32 border border-slate-300 rounded-xl p-4 text-sm focus:ring-2 focus:ring-indigo-500 outline-none resize-none bg-white"
                        placeholder="Añadir notas sobre el emplazamiento..."
                    />
                ) : (
                    <div className="bg-amber-50 rounded-xl p-5 border border-amber-100 text-slate-700 italic">
                        "{site.notes}"
                    </div>
                )}
            </div>

            {/* AI Analysis Section - Hide during edit to keep UI clean */}
            {!isEditing && (
                <div className="pt-6 border-t border-slate-100">
                    <div className="flex items-center gap-2 mb-4">
                        <div className="p-1.5 bg-gradient-to-br from-indigo-500 to-purple-500 rounded text-white">
                            <Sparkles className="w-4 h-4" />
                        </div>
                        <h3 className="text-lg font-semibold text-slate-900">Análisis IA del Emplazamiento</h3>
                    </div>
                    
                    <div className="bg-slate-50 rounded-xl p-5 text-sm leading-relaxed text-slate-700 border border-slate-200 min-h-[100px]">
                        {isAnalyzing ? (
                            <div className="flex items-center gap-2 text-slate-500 animate-pulse">
                                <Zap className="w-4 h-4" />
                                Generando análisis del sitio...
                            </div>
                        ) : (
                            <div className="prose prose-sm prose-slate max-w-none">
                                <ReactMarkdown>{analysis || "No analysis available."}</ReactMarkdown>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};