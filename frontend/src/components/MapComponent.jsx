
import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';

// Note: In a real app, use import.meta.env.VITE_MAPBOX_TOKEN
// For this demo, we can use a public token or placeholder behavior if token is missing.
const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN || 'pk.eyJ1Ijoic2FuamVldml1dGNoYXYiLCJhIjoiY2x6...' // Placeholder

mapboxgl.accessToken = MAPBOX_TOKEN;

const MapComponent = ({ lat, lon, zoom = 12, plots = [] }) => {
    const mapContainer = useRef(null);
    const map = useRef(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (map.current) return; // initialize map only once

        if (!MAPBOX_TOKEN || MAPBOX_TOKEN.startsWith('pk.ey...')) {
            // Handle missing token gracefully for demo
            console.warn("Mapbox Token missing. Map might not load correctly.");
        }

        try {
            map.current = new mapboxgl.Map({
                container: mapContainer.current,
                style: 'mapbox://styles/mapbox/satellite-v9', // Satellite style
                center: [lon, lat],
                zoom: zoom
            });

            // Add markers for plots
            plots.forEach(plot => {
                new mapboxgl.Marker({ color: plot.status === 'Healthy' ? '#2ECC71' : '#E74C3C' })
                    .setLngLat([plot.lon, plot.lat])
                    .setPopup(new mapboxgl.Popup().setHTML(`<h3>${plot.name}</h3><p>NDVI: ${plot.ndvi}</p>`))
                    .addTo(map.current);
            });

        } catch (e) {
            setError("Mapbox Error: Invalid Token or Config");
        }
    });

    return (
        <div className="relative w-full h-full min-h-[300px] bg-gray-200 rounded-xl overflow-hidden">
            {!MAPBOX_TOKEN && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-100 z-10 opacity-80">
                    <p className="text-gray-500 font-bold">Mapbox Token Required for Live Map</p>
                </div>
            )}
            <div ref={mapContainer} className="w-full h-full" />
        </div>
    );
};

export default MapComponent;
