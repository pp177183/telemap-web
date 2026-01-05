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

    const handleConnect = async () => {
        setError('');
        setIsConnecting(true);

        try {
            // Try to parse JSON
            let config;
            try {
                config = JSON.parse(configJson);
            } catch (e) {
                // If user pasted just keys or weird format, fail
                throw new Error("El formato no es JSON válido. Asegúrate de copiar todo el objeto de configuración.");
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
                throw new Error("No se pudo iniciar Firebase. Revisa la consola.");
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
                            <li>Ve a <a href="https://console.firebase.google.com/" target="_blank" className="underline font-semibold">Firebase Console</a> y crea un proyecto (Gratis).</li>
                            <li>En el menú lateral, elige <strong>Realtime Database</strong> y créala en "Modo de prueba".</li>
                            <li>Ve a Configuración del Proyecto (rueda dentada) &gt; General.</li>
                            <li>Baja hasta "Tus aplicaciones", selecciona Web (icono &lt;/&gt;).</li>
                            <li>Copia el objeto <code>firebaseConfig</code> (solo lo que está entre llaves <code>{`{...}`}</code>).</li>
                        </ol>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700">Configuración Firebase (JSON)</label>
                        <textarea
                            value={configJson}
                            onChange={(e) => setConfigJson(e.target.value)}
                            className="w-full h-32 p-3 rounded-lg border border-slate-300 font-mono text-xs focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                            placeholder='{ "apiKey": "AIza...", "authDomain": "...", "databaseURL": "...", ... }'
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