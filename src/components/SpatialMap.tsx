import React, { useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import { Village } from '../types';
import { cn } from '../lib/utils';
import { 
  Users, 
  Map as MapIcon, 
  Hospital, 
  ShoppingBag, 
  School, 
  Zap,
  Info,
  Maximize2,
  Minimize2,
  Briefcase,
  LayoutGrid,
  Store,
} from 'lucide-react';

interface MapProps {
  villages: Village[];
  year: '19' | '20' | '21' | '22';
  onSelectVillage: (village: Village | null) => void;
}

// Helper to get color based on Status
const getStatusColor = (status: string) => {
  const s = status?.toUpperCase() || '';
  if (s === 'MANDIRI' || s === 'SELF-SUSTAINED') return '#10b981'; // Green
  if (s === 'MAJU' || s === 'DEVELOPED') return '#3b82f6'; // Blue
  if (s === 'BERKEMBANG' || s === 'DEVELOPING') return '#f59e0b'; // Yellow
  if (s === 'TERTINGGAL' || s === 'BACKWARD') return '#f97316'; // Orange
  if (s === 'SANGAT TERTINGGAL' || s === 'VERY BACKWARD') return '#ef4444'; // Red
  return '#94a3b8'; // Grey
};

export const SpatialMap: React.FC<MapProps> = ({ villages, year, onSelectVillage }) => {
  const [selectedVillage, setSelectedVillage] = useState<Village | null>(null);
  const idmKey = `idm${year}` as keyof Village;
  const statusKey = `status${year}` as keyof Village;

  const handleVillageClick = (v: Village) => {
    setSelectedVillage(v);
    onSelectVillage(v);
  };

  return (
    <div className="w-full h-full flex flex-col lg:flex-row gap-4">
      {/* Map Section */}
      <div className="flex-1 bg-slate-900 rounded-2xl overflow-hidden relative border border-slate-800 shadow-xl min-h-[400px]">
        <MapContainer 
          center={[-3.0, 104.8]} 
          zoom={9} 
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {villages.map((v) => (
            <CircleMarker
              key={v.id}
              center={[v.lat, v.lng]}
              radius={8}
              pathOptions={{
                fillColor: getStatusColor(v[statusKey] as string),
                fillOpacity: 0.8,
                color: '#fff',
                weight: 2,
              }}
              eventHandlers={{
                click: () => handleVillageClick(v),
              }}
            >
              <Popup>
                <div className="p-1">
                  <h3 className="font-bold text-slate-900">{v.name}</h3>
                  <p className="text-xs text-slate-500">{v.sub_district}</p>
                  <div className="mt-2 pt-2 border-t border-slate-100">
                    <span className="text-[10px] font-bold uppercase text-slate-400">VDI Score</span>
                    <div className="text-sm font-bold text-indigo-600">
                      {((v[idmKey] as number) ?? 0).toFixed(3)}
                    </div>
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>

        {/* Legend Overlay */}
        <div className="absolute top-4 right-4 z-[1000] bg-white/90 backdrop-blur p-3 rounded-xl border border-slate-200 shadow-lg text-xs">
          <h4 className="font-bold mb-2 text-slate-800 uppercase tracking-wider text-[10px]">Indeks Desa Membangun (20{year})</h4>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#10b981]"></div>
              <span className="text-slate-600">MANDIRI</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#3b82f6]"></div>
              <span className="text-slate-600">MAJU</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#f59e0b]"></div>
              <span className="text-slate-600">BERKEMBANG</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#f97316]"></div>
              <span className="text-slate-600">TERTINGGAL</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#ef4444]"></div>
              <span className="text-slate-600">SANGAT TERTINGGAL</span>
            </div>
          </div>
        </div>
      </div>

      {/* Details Panel */}
      <div className="w-full lg:w-80 bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden flex flex-col">
        <div className="p-4 bg-slate-50 border-bottom border-slate-200">
          <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <Info className="w-4 h-4 text-indigo-600" />
            Village Details
          </h3>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {selectedVillage ? (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-slate-900">{selectedVillage.name}</h2>
                <p className="text-sm text-slate-500">{selectedVillage.sub_district} Sub-district</p>
                <div 
                  className="mt-2 inline-flex items-center px-2 py-1 rounded-md text-[10px] font-bold uppercase border"
                  style={{ 
                    backgroundColor: `${getStatusColor(selectedVillage[statusKey] as string)}15`,
                    color: getStatusColor(selectedVillage[statusKey] as string),
                    borderColor: `${getStatusColor(selectedVillage[statusKey] as string)}30`
                  }}
                >
                  {selectedVillage[statusKey] as string}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-2 text-slate-400 mb-1">
                    <MapIcon className="w-3 h-3" />
                    <span className="text-[10px] font-bold uppercase">Area</span>
                  </div>
                  <div className="text-sm font-bold text-slate-700">{selectedVillage.area?.toFixed(1) ?? '0.0'} km²</div>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-2 text-slate-400 mb-1">
                    <Users className="w-3 h-3" />
                    <span className="text-[10px] font-bold uppercase">Pop.</span>
                  </div>
                  <div className="text-sm font-bold text-slate-700">{selectedVillage.population?.toLocaleString() ?? '0'}</div>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Infrastructure & Services</h4>
                
                <div className="space-y-2">
                  <ServiceItem 
                    icon={<Briefcase className="w-3 h-3" />} 
                    label="IKM" 
                    value={selectedVillage.ikm} 
                    unit="units"
                  />
                  <ServiceItem 
                    icon={<LayoutGrid className="w-3 h-3" />} 
                    label="UKM" 
                    value={selectedVillage.ukm} 
                    unit="units"
                  />
                  <ServiceItem 
                    icon={<Store className="w-3 h-3" />} 
                    label="Pasar" 
                    value={selectedVillage.markets} 
                    unit="units"
                  />
                  <ServiceItem 
                    icon={<Users className="w-3 h-3" />} 
                    label="Koperasi" 
                    value={selectedVillage.koperasi} 
                    unit="units"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Coordinates</div>
                <div className="text-[10px] font-mono text-slate-500 bg-slate-50 p-2 rounded-lg border border-slate-100">
                  LAT: {selectedVillage.lat.toFixed(6)}<br />
                  LNG: {selectedVillage.lng.toFixed(6)}
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-4 text-slate-400">
              <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mb-3">
                <MapIcon className="w-6 h-6 opacity-20" />
              </div>
              <p className="text-sm">Select a village on the map to view detailed information</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const ServiceItem: React.FC<{ icon: React.ReactNode; label: string; value: string | number; unit: string }> = ({ icon, label, value, unit }) => (
  <div className="flex items-center justify-between p-2 bg-white border border-slate-100 rounded-lg shadow-sm">
    <div className="flex items-center gap-2">
      <div className="w-6 h-6 rounded-md bg-slate-50 flex items-center justify-center text-slate-500">
        {icon}
      </div>
      <span className="text-xs text-slate-600">{label}</span>
    </div>
    <div className="text-xs font-bold text-slate-800">
      {value} <span className="text-[10px] font-normal text-slate-400">{unit}</span>
    </div>
  </div>
);
