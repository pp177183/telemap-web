import { initializeApp } from 'firebase/app';
import { getDatabase, ref, set, onValue, off, update, remove } from 'firebase/database';
import { TelecomSite } from '../types';

let app: any = null;
let db: any = null;

export const cloudService = {
    initialize: (config: any) => {
        try {
            // Prevent re-initialization if same config
            if (!app) {
                app = initializeApp(config);
                db = getDatabase(app);
                return true;
            }
            return true;
        } catch (error) {
            console.error("Firebase init error:", error);
            return false;
        }
    },

    disconnect: () => {
        if (db) {
            // In a real app we might want to goOffline() but for this we just clear refs
            off(ref(db)); 
            app = null;
            db = null;
        }
    },

    isConnected: () => !!db,

    // --- SITES ---
    subscribeToSites: (callback: (sites: TelecomSite[]) => void) => {
        if (!db) return;
        const sitesRef = ref(db, 'sites');
        onValue(sitesRef, (snapshot) => {
            const data = snapshot.val();
            const sitesList = data ? Object.values(data) as TelecomSite[] : [];
            callback(sitesList);
        });
    },

    saveSite: (site: TelecomSite) => {
        if (!db) return;
        // Use site.id as key, but sanitize it for firebase paths if needed
        const safeKey = site.id.replace(/[.#$/[\]]/g, '_'); 
        set(ref(db, 'sites/' + safeKey), site);
    },

    deleteSite: (siteId: string) => {
        if (!db) return;
        const safeKey = siteId.replace(/[.#$/[\]]/g, '_');
        remove(ref(db, 'sites/' + safeKey));
    },

    overrideSites: (sites: TelecomSite[]) => {
        if (!db) return;
        const sitesMap = sites.reduce((acc: any, site) => {
             const safeKey = site.id.replace(/[.#$/[\]]/g, '_');
             acc[safeKey] = site;
             return acc;
        }, {});
        set(ref(db, 'sites'), sitesMap);
    },

    // --- SECONDARY SITES ---
    subscribeToSecondarySites: (callback: (sites: TelecomSite[]) => void) => {
        if (!db) return;
        const sitesRef = ref(db, 'secondary_sites');
        onValue(sitesRef, (snapshot) => {
            const data = snapshot.val();
            const sitesList = data ? Object.values(data) as TelecomSite[] : [];
            callback(sitesList);
        });
    },

    saveSecondarySite: (site: TelecomSite) => {
        if (!db) return;
        const safeKey = site.id.replace(/[.#$/[\]]/g, '_');
        set(ref(db, 'secondary_sites/' + safeKey), site);
    },

    deleteSecondarySite: (siteId: string) => {
        if (!db) return;
        const safeKey = siteId.replace(/[.#$/[\]]/g, '_');
        remove(ref(db, 'secondary_sites/' + safeKey));
    },

    overrideSecondarySites: (sites: TelecomSite[]) => {
        if (!db) return;
        const sitesMap = sites.reduce((acc: any, site) => {
             const safeKey = site.id.replace(/[.#$/[\]]/g, '_');
             acc[safeKey] = site;
             return acc;
        }, {});
        set(ref(db, 'secondary_sites'), sitesMap);
    },

    // --- USERS ---
    subscribeToUsers: (callback: (users: any[]) => void) => {
        if (!db) return;
        onValue(ref(db, 'users'), (snapshot) => {
            const data = snapshot.val();
            const list = data ? Object.values(data) : [];
            // If empty in cloud, we might want to return nothing so the UI handles it
            callback(list);
        });
    },

    saveUsers: (users: any[]) => {
        if (!db) return;
        // Storing as array-like object with username keys for better merging
        const usersMap = users.reduce((acc: any, u) => {
            acc[u.u] = u;
            return acc;
        }, {});
        set(ref(db, 'users'), usersMap);
    }
};