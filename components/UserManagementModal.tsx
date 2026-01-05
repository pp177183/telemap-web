import React, { useState, useEffect, useRef } from 'react';
import { X, UserPlus, Trash2, Shield, AlertTriangle, User, Download, Upload, Cloud } from 'lucide-react';
import { cloudService } from '../services/cloud';

interface UserData {
    u: string; // username
    p: string; // password
}

interface UserManagementModalProps {
    onClose: () => void;
}

export const UserManagementModal: React.FC<UserManagementModalProps> = ({ onClose }) => {
    const [users, setUsers] = useState<UserData[]>([]);
    const [newUser, setNewUser] = useState('');
    const [newPass, setNewPass] = useState('');
    const [isCloud, setIsCloud] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const cloudConnected = cloudService.isConnected();
        setIsCloud(cloudConnected);

        if (cloudConnected) {
            // Subscribe to cloud
            cloudService.subscribeToUsers((cloudUsers) => {
                if (cloudUsers && cloudUsers.length > 0) {
                    setUsers(cloudUsers);
                } else {
                    // Initial load empty, maybe fallback to local or default
                    setUsers([{ u: 'admin', p: 'admin' }]);
                }
            });
        } else {
            // Load local
            const stored = localStorage.getItem('tm_users');
            if (stored) {
                try {
                    setUsers(JSON.parse(stored));
                } catch (e) {
                    setUsers([{ u: 'admin', p: 'admin' }]);
                }
            } else {
                setUsers([{ u: 'admin', p: 'admin' }]);
            }
        }
    }, []);

    const saveUsers = (newUsersList: UserData[]) => {
        setUsers(newUsersList);
        if (isCloud) {
            cloudService.saveUsers(newUsersList);
        } else {
            localStorage.setItem('tm_users', JSON.stringify(newUsersList));
        }
    };

    const handleAddUser = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newUser.trim() || !newPass.trim()) return;
        
        if (users.some(user => user.u.toLowerCase() === newUser.toLowerCase())) {
            alert('El nombre de usuario ya existe.');
            return;
        }

        const updated = [...users, { u: newUser.trim(), p: newPass.trim() }];
        saveUsers(updated);
        setNewUser('');
        setNewPass('');
    };

    const handleDeleteUser = (username: string) => {
        if (users.length <= 1) {
            alert('No puedes borrar el último usuario. Debes tener al menos uno para poder entrar.');
            return;
        }
        if (confirm(`¿Seguro que quieres borrar al usuario "${username}"?`)) {
            const updated = users.filter(user => user.u !== username);
            saveUsers(updated);
        }
    };

    const handleExportUsers = () => {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(users));
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href", dataStr);
        downloadAnchorNode.setAttribute("download", "telemap_users.json");
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
    };

    const handleImportTrigger = () => {
        fileInputRef.current?.click();
    };

    const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (evt) => {
            try {
                const parsed = JSON.parse(evt.target?.result as string);
                if (Array.isArray(parsed) && parsed.every(u => u.u && u.p)) {
                    if (confirm(`Se han encontrado ${parsed.length} usuarios. ¿Quieres reemplazar la lista actual?`)) {
                        saveUsers(parsed);
                        alert('Usuarios importados correctamente.');
                    }
                } else {
                    alert('Formato de archivo inválido.');
                }
            } catch (err) {
                alert('Error al leer el archivo JSON.');
            }
        };
        reader.readAsText(file);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
                <div className={`p-6 border-b border-slate-100 flex justify-between items-center ${isCloud ? 'bg-indigo-900' : 'bg-indigo-600'} text-white`}>
                    <div className="flex items-center gap-2">
                        <Shield className="w-5 h-5" />
                        <h2 className="text-lg font-bold">Gestión de Usuarios</h2>
                    </div>
                    <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-full transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    {/* List of Users */}
                    <div className="space-y-3">
                        <div className="flex justify-between items-center">
                            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide flex items-center gap-2">
                                {isCloud ? <Cloud className="w-4 h-4 text-indigo-600" /> : <User className="w-4 h-4" />}
                                Usuarios {isCloud ? '(Nube)' : '(Local)'}
                            </h3>
                            <div className="flex gap-2">
                                <input 
                                    type="file" 
                                    ref={fileInputRef} 
                                    className="hidden" 
                                    accept=".json" 
                                    onChange={handleImportFile}
                                />
                                <button 
                                    onClick={handleImportTrigger}
                                    className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-colors"
                                    title="Importar Usuarios (JSON)"
                                >
                                    <Upload className="w-4 h-4" />
                                </button>
                                <button 
                                    onClick={handleExportUsers}
                                    className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-colors"
                                    title="Exportar Usuarios (JSON)"
                                >
                                    <Download className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                        <div className="bg-slate-50 rounded-xl border border-slate-200 divide-y divide-slate-100 max-h-48 overflow-y-auto">
                            {users.map((user, idx) => (
                                <div key={idx} className="p-3 flex justify-between items-center">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-8 h-8 rounded-full ${isCloud ? 'bg-indigo-200 text-indigo-800' : 'bg-indigo-100 text-indigo-600'} flex items-center justify-center`}>
                                            <User className="w-4 h-4" />
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="font-medium text-slate-900">{user.u}</span>
                                            <span className="text-xs text-slate-400">********</span>
                                        </div>
                                    </div>
                                    <button 
                                        onClick={() => handleDeleteUser(user.u)}
                                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                        title="Eliminar usuario"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Add New User Form */}
                    <div className="pt-4 border-t border-slate-100">
                        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3 flex items-center gap-2">
                            <UserPlus className="w-4 h-4" />
                            Añadir Nuevo Usuario
                        </h3>
                        <form onSubmit={handleAddUser} className="space-y-3">
                            <div>
                                <input
                                    type="text"
                                    value={newUser}
                                    onChange={(e) => setNewUser(e.target.value)}
                                    placeholder="Nombre de usuario"
                                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                                />
                            </div>
                            <div>
                                <input
                                    type="text" // Visible text so they know what password they set
                                    value={newPass}
                                    onChange={(e) => setNewPass(e.target.value)}
                                    placeholder="Contraseña"
                                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                                />
                                <p className="text-xs text-slate-400 mt-1 pl-1">La contraseña es visible aquí para que no te equivoques.</p>
                            </div>
                            <button
                                type="submit"
                                disabled={!newUser || !newPass}
                                className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors text-sm"
                            >
                                Crear Usuario
                            </button>
                        </form>
                    </div>
                </div>

                <div className="bg-amber-50 p-4 text-xs text-amber-800 flex items-start gap-2 border-t border-amber-100">
                    <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                    <p>
                        {isCloud 
                            ? <><strong>Modo Nube Activo:</strong> Cualquier cambio en los usuarios se reflejará instantáneamente en todos los dispositivos conectados.</>
                            : <><strong>Modo Local:</strong> Los usuarios solo se guardan en este dispositivo.</>
                        }
                    </p>
                </div>
            </div>
        </div>
    );
};