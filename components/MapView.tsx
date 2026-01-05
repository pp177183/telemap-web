import React, { useEffect, useRef } from 'react';
import { TelecomSite, SiteStatus } from '../types';

// Assuming L is available globally via the script tag in index.html
declare const L: any;

interface MapViewProps {
  sites: TelecomSite[];
}

export const MapView: React.FC<MapViewProps> = ({ sites }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);

  // Initialize Map
  useEffect(() => {
    if (mapContainerRef.current && !mapInstanceRef.current) {
      // Default view centered on Spain
      const map = L.map(mapContainerRef.current).setView([40.4637, -3.7492], 6);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(map);

      mapInstanceRef.current = map;
    }

    return () => {
      // Cleanup happens via refs, we generally keep the map instance alive until unmount
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update Markers when sites change
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    const map = mapInstanceRef.current;

    // Clear existing markers
    markersRef.current.forEach(marker => marker.remove());
    markersRef.current = [];

    const bounds = L.latLngBounds([]);
    let hasValidCoordinates = false;

    sites.forEach(site => {
      if (site.coordinates && site.coordinates.length === 2) {
        hasValidCoordinates = true;
        
        // Determine marker color based on status (Leaflet default is blue, using Hue filter for simple variation or custom divIcon)
        // For simplicity in this environment, we use default markers but add status to popup
        
        const marker = L.marker(site.coordinates)
          .addTo(map)
          .bindPopup(`
            <div style="font-family: 'Inter', sans-serif; padding: 4px;">
              <h3 style="font-weight: 600; margin-bottom: 4px; color: #1e293b;">${site.name}</h3>
              <div style="font-size: 12px; color: #64748b; margin-bottom: 8px;">${site.id}</div>
              <div style="font-size: 13px; margin-bottom: 4px;">${site.address}</div>
              <div style="font-size: 12px; margin-top: 8px;">
                Status: <span style="color: ${site.status === SiteStatus.ACTIVE ? '#10b981' : '#ef4444'}; font-weight: 600;">${site.status}</span>
              </div>
            </div>
          `);
        
        markersRef.current.push(marker);
        bounds.extend(site.coordinates);
      }
    });

    // Fit bounds if we have markers
    if (hasValidCoordinates) {
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
    }
  }, [sites]);

  return (
    <div className="w-full h-full rounded-xl overflow-hidden border border-slate-200 shadow-sm bg-slate-100 relative z-0">
      <div ref={mapContainerRef} className="w-full h-[600px] z-0" />
    </div>
  );
};