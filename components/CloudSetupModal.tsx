import React, { useState } from 'react';
import { Cloud, X, Check, AlertCircle, HelpCircle } from 'lucide-react';
import { cloudService } from '../services/cloud';

interface CloudSetupModalProps {
    onClose: () => void;
    onConnected: () => void;
}

export const CloudSetupModal: React.FC<CloudSetupModalProps> = ({ onClose, onConnected }) => {
    const [configJson, setConfigJson] = useState('');
    const [error, setError] = useState('');
    const [isConnecting, setIsConnecting] = useState(false);

    const relaxedJsonParse = (str: string) => {
        try {
            // First try standard parse
            return JSON.parse(str);
        } catch (e) {
            // Attempt to fix common JS Object syntax (keys without quotes)
            try {
                let fixed = str;
                // 1. Quote keys that are unquoted (e.g. apiKey: -> "apiKey":)
                fixed = fixed.replace(/([{,]\s*)([a-zA-Z0-9_]+)\s*:/g, '$1"$2":');
                // 2. Remove trailing commas (e.g. "val", } -> "val" })
                fixed = fixed.replace(/,(\s*})/g, '$1');
                // 3. Convert single quoted values to double quotes
                fixed = fixed.replace(/:\s*'([^']+)'/g, ': "$1"');
                
                return JSON.parse(fixed);
            } catch (e2) {
                // If it fails, throw original or new error
                throw new Error("Formato inválido. Asegúrate de copiar todo el bloque {...}");
            }
        }
    };

    const handleConnect = async () => {
        setError('');
        setIsConnecting(true);

        try {
            if (!configJson.trim()) {
                throw new Error("El campo está vacío.");
            }

            let config;
            try {
                config = relaxedJsonParse(configJson);
            } catch (e) {
                console.error(e);
                throw new Error("No se pudo leer la configuración. Asegúrate de copiar el objeto completo (incluyendo llaves { }).");
            }

            if (!config.apiKey || !config.databaseURL) {
                throw new Error("Faltan campos obligatorios (apiKey o databaseURL).");
            }

            // Attempt initialize
            const success = cloudService.initialize(config);
            
            if (success) {
                localStorage.setItem('telemap_firebase_config', JSON.stringify(config));
                onConnected();
                onClose();
            } else {
                throw new Error("No se pudo iniciar Firebase. Revisa la consola (F12).");
            }
        } catch (err: any) {
            setError(err.message || "Error de conexión");
        } finally {
            setIsConnecting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-indigo-900 text-white">
                    <div className="flex items-center gap-2">
                        <Cloud className="w-5 h-5" />
                        <h2 className="text-lg font-bold">Modo Equipo (Nube)</h2>
                    </div>
                    <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-full transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-6 overflow-y-auto space-y-6">
                    <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 text-sm text-blue-800">
                        <h3 className="font-bold flex items-center gap-2 mb-2">
                            <HelpCircle className="w-4 h-4" />
                            ¿Cómo configurar la nube?
                        </h3>
                        <ol className="list-decimal pl-4 space-y-1.5 opacity-90">
                            <li>Ve a <a href="https://console.firebase.google.com/" target="_blank" className="underline font-semibold">Firebase Console</a> y crea un proyecto.</li>
                            <li>Crea una <strong>Realtime Database</strong> en modo prueba.</li>
                            <li>Ve a Configuración del Proyecto {'>'} General {'>'} Tus aplicaciones (Web).</li>
                            <li>Copia el código de <code>const firebaseConfig = {'{...}'};</code></li>
                            <li>Pega aquí <strong>solo lo que está dentro de las llaves</strong>.</li>
                        </ol>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700">Configuración Firebase</label>
                        <textarea
                            value={configJson}
                            onChange={(e) => setConfigJson(e.target.value)}
                            className="w-full h-40 p-3 rounded-lg border border-slate-300 font-mono text-xs focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                            placeholder={`{
  apiKey: "AIza...",
  authDomain: "...",
  databaseURL: "..."
}`}
                        />
                    </div>

                    {error && (
                        <div className="p-3 bg-red-50 border border-red-100 rounded-lg flex items-center gap-2 text-sm text-red-600">
                            <AlertCircle className="w-4 h-4" />
                            {error}
                        </div>
                    )}

                    <button
                        onClick={handleConnect}
                        disabled={isConnecting || !configJson}
                        className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all shadow-lg shadow-indigo-200 flex items-center justify-center gap-2"
                    >
                        {isConnecting ? 'Conectando...' : (
                            <>
                                <Cloud className="w-5 h-5" />
                                Conectar y Sincronizar
                            </>
                        )}
                    </button>
                    
                    <p className="text-xs text-center text-slate-400">
                        Al conectar, los datos locales se fusionarán con la nube.
                    </p>
                </div>
            </div>
        </div>
    );
};