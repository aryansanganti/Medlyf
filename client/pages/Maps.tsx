import React, { useState, useMemo } from 'react';
import Map, { Source, Layer, Marker, Popup, NavigationControl, FullscreenControl, ScaleControl } from 'react-map-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Activity, Wind, MapPin, AlertTriangle } from 'lucide-react';
import { Layout } from '@/components/Layout';

// Mock Data for Mumbai Hospitals
const HOSPITALS = [
    {
        id: 1,
        name: "King Edward Memorial Hospital",
        latitude: 18.9894,
        longitude: 72.8317,
        icuOccupancy: 85,
        oxygenSupply: "Critical",
        status: "critical"
    },
    {
        id: 2,
        name: "Tata Memorial Hospital",
        latitude: 19.0060,
        longitude: 72.8777,
        icuOccupancy: 45,
        oxygenSupply: "Stable",
        status: "stable"
    },
    {
        id: 3,
        name: "JJ Hospital",
        latitude: 18.9510,
        longitude: 72.8314,
        icuOccupancy: 92,
        oxygenSupply: "Low",
        status: "warning"
    },
    {
        id: 4,
        name: "Hinduja Hospital",
        latitude: 19.0569,
        longitude: 72.8333,
        icuOccupancy: 30,
        oxygenSupply: "Good",
        status: "good"
    },
    {
        id: 5,
        name: "Sion Hospital",
        latitude: 19.0433,
        longitude: 72.8636,
        icuOccupancy: 78,
        oxygenSupply: "Stable",
        status: "stable"
    },
    {
        id: 6,
        name: "Breach Candy Hospital",
        latitude: 18.9715,
        longitude: 72.8123,
        icuOccupancy: 55,
        oxygenSupply: "Good",
        status: "good"
    },
    {
        id: 7,
        name: "Lilavati Hospital",
        latitude: 19.0544,
        longitude: 72.8311,
        icuOccupancy: 67,
        oxygenSupply: "Stable",
        status: "stable"
    }
];

// Heatmap Layer Configuration (pure JS object, no type annotation)
const heatmapLayer = {
    id: 'heatmap',
    maxzoom: 15,
    type: 'heatmap',
    paint: {
        'heatmap-weight': [
            'interpolate',
            ['linear'],
            ['get', 'mag'],
            0,
            0,
            100,
            1
        ],
        'heatmap-intensity': [
            'interpolate',
            ['linear'],
            ['zoom'],
            0,
            1,
            15,
            3
        ],
        'heatmap-color': [
            'interpolate',
            ['linear'],
            ['heatmap-density'],
            0,
            'rgba(33,102,172,0)',
            0.2,
            'rgb(103,169,207)',
            0.4,
            'rgb(209,229,240)',
            0.6,
            'rgb(253,219,199)',
            0.8,
            'rgb(239,138,98)',
            1,
            'rgb(178,24,43)'
        ],
        'heatmap-radius': [
            'interpolate',
            ['linear'],
            ['zoom'],
            0,
            2,
            9,
            20
        ],
        'heatmap-opacity': [
            'interpolate',
            ['linear'],
            ['zoom'],
            14,
            1,
            15,
            0
        ]
    }
};

const Maps = () => {
    const [popupInfo, setPopupInfo] = useState(null);
    const [viewState, setViewState] = useState({
        longitude: 72.8777,
        latitude: 19.0760,
        zoom: 11
    });

    const token = import.meta.env.VITE_MAPBOX_TOKEN;

    const heatmapData = useMemo(() => {
        return {
            type: 'FeatureCollection',
            features: HOSPITALS.map((h) => ({
                type: 'Feature',
                properties: { mag: h.icuOccupancy },
                geometry: { type: 'Point', coordinates: [h.longitude, h.latitude] }
            }))
        };
    }, []);

    const getStatusColor = (status) => {
        switch (status) {
            case 'critical': return 'text-red-500';
            case 'warning': return 'text-orange-500';
            case 'stable': return 'text-blue-500';
            case 'good': return 'text-green-500';
            default: return 'text-gray-500';
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'critical':
                return <Badge variant="destructive">Critical</Badge>;
            case 'warning':
                return (
                    <Badge variant="secondary" className="bg-orange-100 text-orange-800 hover:bg-orange-100">
                        Warning
                    </Badge>
                );
            case 'stable':
                return (
                    <Badge variant="secondary" className="bg-blue-100 text-blue-800 hover:bg-blue-100">
                        Stable
                    </Badge>
                );
            case 'good':
                return (
                    <Badge variant="secondary" className="bg-green-100 text-green-800 hover:bg-green-100">
                        Good
                    </Badge>
                );
            default:
                return <Badge variant="outline">Unknown</Badge>;
        }
    };

    if (!token) {
        return (
            <div className="flex items-center justify-center h-screen bg-background">
                <Card className="w-[400px]">
                    <CardHeader>
                        <CardTitle className="text-red-500 flex items-center gap-2">
                            <AlertTriangle />
                            Configuration Missing
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>
                            Please set the <code>VITE_MAPBOX_TOKEN</code> environment variable to view the map.
                        </p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <Layout authenticated={true}>
            <div className="relative w-full h-[calc(100vh-80px)] md:h-screen">
                <Map
                    {...viewState}
                    onMove={(evt) => setViewState(evt.viewState)}
                    style={{ width: '100%', height: '100%' }}
                    mapStyle="mapbox://styles/mapbox/dark-v11"
                    mapboxAccessToken={token}
                >
                    <NavigationControl position="bottom-right" />
                    <FullscreenControl position="bottom-right" />
                    <ScaleControl position="bottom-left" />

                    <Source type="geojson" data={heatmapData}>
                        <Layer {...heatmapLayer} />
                    </Source>

                    {HOSPITALS.map((hospital) => (
                        <Marker
                            key={hospital.id}
                            longitude={hospital.longitude}
                            latitude={hospital.latitude}
                            anchor="bottom"
                            onClick={(e) => {
                                e.originalEvent.stopPropagation();
                                setPopupInfo(hospital);
                            }}
                        >
                            <MapPin
                                className={`w-6 h-6 md:w-8 md:h-8 ${getStatusColor(hospital.status)} cursor-pointer hover:scale-110 transition-transform drop-shadow-lg`}
                                fill="currentColor"
                            />
                        </Marker>
                    ))}

                    {popupInfo && (
                        <Popup
                            anchor="top"
                            longitude={popupInfo.longitude}
                            latitude={popupInfo.latitude}
                            onClose={() => setPopupInfo(null)}
                            className="text-black"
                        >
                            <div className="p-2 min-w-[200px]">
                                <h3 className="font-bold text-lg mb-2">{popupInfo.name}</h3>
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between items-center">
                                        <span className="text-muted-foreground">Status:</span>
                                        {getStatusBadge(popupInfo.status)}
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-muted-foreground">ICU Occupancy:</span>
                                        <span
                                            className={`font-semibold ${popupInfo.icuOccupancy > 80 ? 'text-red-600' : 'text-green-600'
                                                }`}
                                        >
                                            {popupInfo.icuOccupancy}%
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-muted-foreground">Oxygen Supply:</span>
                                        <span className="font-medium">{popupInfo.oxygenSupply}</span>
                                    </div>
                                </div>
                            </div>
                        </Popup>
                    )}
                </Map>

                <div className="absolute top-2 left-2 right-2 md:top-4 md:left-4 md:right-auto z-10 w-auto md:w-80">
                    <Card className="bg-background/95 backdrop-blur shadow-xl border-border/50">
                        <CardHeader className="pb-3 md:pb-6">
                            <CardTitle className="flex items-center gap-2 text-base md:text-lg">
                                <Activity className="w-4 h-4 md:w-5 md:h-5 text-primary" />
                                Mumbai Overview
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3 md:space-y-4 pt-0">
                            <div className="grid grid-cols-2 gap-2 md:gap-4">
                                <div className="bg-muted/50 p-2 md:p-3 rounded-lg">
                                    <p className="text-[10px] md:text-xs text-muted-foreground mb-1">Avg ICU Occupancy</p>
                                    <p className="text-lg md:text-2xl font-bold text-orange-500">66%</p>
                                </div>
                                <div className="bg-muted/50 p-2 md:p-3 rounded-lg">
                                    <p className="text-[10px] md:text-xs text-muted-foreground mb-1">Critical Hospitals</p>
                                    <p className="text-lg md:text-2xl font-bold text-red-500">1</p>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <h4 className="text-xs md:text-sm font-semibold flex items-center gap-2">
                                    <Wind className="w-3 h-3 md:w-4 md:h-4" /> Oxygen Supply Status
                                </h4>
                                <div className="flex items-center justify-between text-xs md:text-sm">
                                    <span>Stable</span>
                                    <div className="w-24 md:w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                                        <div className="h-full w-[70%] bg-green-500" />
                                    </div>
                                    <span className="text-[10px] md:text-xs text-muted-foreground">70%</span>
                                </div>
                                <div className="flex items-center justify-between text-xs md:text-sm">
                                    <span>Critical</span>
                                    <div className="w-24 md:w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                                        <div className="h-full w-[15%] bg-red-500" />
                                    </div>
                                    <span className="text-[10px] md:text-xs text-muted-foreground">15%</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </Layout>
    );
};

export default Maps;
