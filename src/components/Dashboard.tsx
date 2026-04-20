import React, { useState, useMemo } from 'react';
import * as d3 from 'd3';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Cell,
  Legend
} from 'recharts';
import { Village } from '../types';
import { 
  Filter, 
  TrendingUp, 
  BarChart3, 
  PieChart, 
  MapPin, 
  Activity, 
  ShoppingBag, 
  GraduationCap, 
  Zap,
  Info,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface DashboardProps {
  villages: Village[];
  year: '19' | '20' | '21' | '22';
}

type VDIStatus = 'Very Backward' | 'Backward' | 'Developing' | 'Developed' | 'Self-Sustained';

const getVDIStatus = (vdi: number): VDIStatus => {
  if (vdi <= 0.491) return 'Very Backward';
  if (vdi <= 0.593) return 'Backward';
  if (vdi <= 0.707) return 'Developing';
  if (vdi <= 0.815) return 'Developed';
  return 'Self-Sustained';
};

const STATUS_COLORS: Record<VDIStatus, string> = {
  'Very Backward': '#ef4444',
  'Backward': '#f97316',
  'Developing': '#eab308',
  'Developed': '#84cc16',
  'Self-Sustained': '#22c55e'
};

export const Dashboard: React.FC<DashboardProps> = ({ villages, year }) => {
  const [selectedSubDistrict, setSelectedSubDistrict] = useState<string>('Rambutan');
  const [selectedVillageId, setSelectedVillageId] = useState<number | null>(null);

  const subDistricts = useMemo(() => 
    Array.from(new Set(villages.map(v => v.sub_district))).sort()
  , [villages]);

  const filteredVillages = useMemo(() => 
    villages.filter(v => v.sub_district === selectedSubDistrict)
  , [villages, selectedSubDistrict]);

  const selectedVillage = useMemo(() => 
    villages.find(v => v.id === selectedVillageId) || null
  , [villages, selectedVillageId]);

  // Multi-year status distribution for selected sub-district
  const statusDistribution = useMemo(() => {
    const years = ['19', '20', '21', '22'] as const;
    const statuses: VDIStatus[] = ['Very Backward', 'Backward', 'Developing', 'Developed', 'Self-Sustained'];
    
    return years.map(y => {
      const counts: any = { year: `20${y}` };
      statuses.forEach(s => counts[s] = 0);
      
      filteredVillages.forEach(v => {
        const vdi = v[`idm${y}` as keyof Village] as number;
        const status = getVDIStatus(vdi);
        counts[status]++;
      });
      
      return counts;
    });
  }, [filteredVillages]);

  const villageRadarData = useMemo(() => {
    if (!selectedVillage) return [];
    
    const idmKey = `idm${year}` as keyof Village;
    const iksKey = `iks${year}` as keyof Village;
    const ikeKey = `ike${year}` as keyof Village;
    const iklKey = `ikl${year}` as keyof Village;

    return [
      { subject: 'Economic (IKE)', A: selectedVillage[ikeKey] as number, fullMark: 1 },
      { subject: 'Environmental (IKL)', A: selectedVillage[iklKey] as number, fullMark: 1 },
      { subject: 'Social (IKS)', A: selectedVillage[iksKey] as number, fullMark: 1 },
    ];
  }, [selectedVillage, year]);

  return (
    <div className="space-y-6">
      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <span className="text-sm font-medium text-slate-600">Sub-District Focus:</span>
        </div>
        
        <select 
          value={selectedSubDistrict}
          onChange={(e) => {
            setSelectedSubDistrict(e.target.value);
            setSelectedVillageId(null);
          }}
          className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-indigo-500 outline-none min-w-[200px]"
        >
          {subDistricts.map(sd => (
            <option key={sd} value={sd}>{sd}</option>
          ))}
        </select>

        <div className="ml-auto text-xs text-slate-400 font-medium">
          Showing {filteredVillages.length} villages in {selectedSubDistrict}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Status Distribution & Village List */}
        <div className="lg:col-span-4 space-y-6">
          {/* Status Distribution Chart */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2 uppercase tracking-wider">
              <TrendingUp className="w-4 h-4 text-indigo-500" />
              Development Progress
            </h3>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusDistribution} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                  <XAxis type="number" hide />
                  <YAxis dataKey="year" type="category" tick={{ fontSize: 10, fontWeight: 'bold' }} width={40} />
                  <Tooltip 
                    cursor={{ fill: '#f8fafc' }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />
                  <Bar dataKey="Very Backward" stackId="a" fill={STATUS_COLORS['Very Backward']} radius={[0, 0, 0, 0]} />
                  <Bar dataKey="Backward" stackId="a" fill={STATUS_COLORS['Backward']} />
                  <Bar dataKey="Developing" stackId="a" fill={STATUS_COLORS['Developing']} />
                  <Bar dataKey="Developed" stackId="a" fill={STATUS_COLORS['Developed']} />
                  <Bar dataKey="Self-Sustained" stackId="a" fill={STATUS_COLORS['Self-Sustained']} radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Village List */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                <MapPin className="w-4 h-4 text-indigo-500" />
                Villages
              </h3>
            </div>
            <div className="max-h-[400px] overflow-y-auto divide-y divide-slate-50">
              {filteredVillages.map(v => {
                const vdi = v[`idm${year}` as keyof Village] as number;
                const status = getVDIStatus(vdi);
                return (
                  <button
                    key={v.id}
                    onClick={() => setSelectedVillageId(v.id)}
                    className={cn(
                      "w-full text-left p-4 flex items-center justify-between transition-all hover:bg-slate-50",
                      selectedVillageId === v.id ? "bg-indigo-50/50 border-l-4 border-indigo-500" : "border-l-4 border-transparent"
                    )}
                  >
                    <div>
                      <div className="font-semibold text-slate-900 text-sm">{v.name}</div>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: STATUS_COLORS[status] }} />
                        <span className="text-[10px] font-bold text-slate-400 uppercase">{status}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="text-right">
                        <div className="text-xs font-bold text-slate-700">{vdi.toFixed(3)}</div>
                        <div className="text-[9px] text-slate-400 uppercase">VDI</div>
                      </div>
                      <ChevronRight className={cn("w-4 h-4 text-slate-300 transition-transform", selectedVillageId === v.id && "translate-x-1 text-indigo-400")} />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Resilience Profile & Infrastructure */}
        <div className="lg:col-span-8">
          <AnimatePresence mode="wait">
            {selectedVillage ? (
              <motion.div
                key={selectedVillage.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Resilience Radar */}
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                        <PieChart className="w-4 h-4 text-indigo-500" />
                        Resilience Profile
                      </h3>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-indigo-600">
                          {(selectedVillage[`idm${year}` as keyof Village] as number).toFixed(3)}
                        </div>
                        <div className="text-[10px] font-bold text-slate-400 uppercase">VDI Score</div>
                      </div>
                    </div>
                    <div className="h-[300px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={villageRadarData}>
                          <PolarGrid stroke="#e2e8f0" />
                          <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: '#64748b', fontWeight: 600 }} />
                          <PolarRadiusAxis angle={30} domain={[0, 1]} tick={false} axisLine={false} />
                          <Radar
                            name={selectedVillage.name}
                            dataKey="A"
                            stroke="#6366f1"
                            fill="#6366f1"
                            fillOpacity={0.5}
                          />
                          <Tooltip 
                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                          />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Infrastructure Details */}
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                    <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-6 flex items-center gap-2">
                      <Info className="w-4 h-4 text-indigo-500" />
                      Infrastructure & Services
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                      <InfoCard 
                        icon={<Activity className="w-4 h-4 text-rose-500" />} 
                        label="Clinics" 
                        value={selectedVillage.clinics} 
                        subLabel="Health Facilities"
                      />
                      <InfoCard 
                        icon={<ShoppingBag className="w-4 h-4 text-amber-500" />} 
                        label="Markets" 
                        value={selectedVillage.markets} 
                        subLabel="Economic Hubs"
                      />
                      <InfoCard 
                        icon={<GraduationCap className="w-4 h-4 text-indigo-500" />} 
                        label="Schools" 
                        value={selectedVillage.schools} 
                        subLabel="Educational Centers"
                      />
                      <InfoCard 
                        icon={<Zap className="w-4 h-4 text-yellow-500" />} 
                        label="Electricity" 
                        value={`${(selectedVillage.electricity_coverage * 100).toFixed(0)}%`} 
                        subLabel="Grid Coverage"
                      />
                    </div>

                    <div className="mt-8 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <div className="text-[10px] font-bold text-slate-400 uppercase mb-2 tracking-widest">Expert System Diagnosis</div>
                      <p className="text-sm text-slate-600 leading-relaxed italic">
                        "Village {selectedVillage.name} is classified in Cluster {selectedVillage.cluster}. 
                        {selectedVillage.clinics === 0 ? " Critical shortage of health facilities detected." : ""} 
                        {selectedVillage.electricity_coverage < 0.9 ? " Power grid expansion recommended." : " Basic infrastructure meets minimum standards."}"
                      </p>
                    </div>
                  </div>
                </div>

                {/* Village Comparison / Context */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                  <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4">VDI Status History</h3>
                  <div className="flex items-center justify-between gap-4">
                    {['19', '20', '21', '22'].map(y => {
                      const vdi = selectedVillage[`idm${y}` as keyof Village] as number;
                      const status = getVDIStatus(vdi);
                      return (
                        <div key={y} className="flex-1 text-center p-3 rounded-xl bg-slate-50 border border-slate-100">
                          <div className="text-[10px] font-bold text-slate-400 uppercase mb-1">20{y}</div>
                          <div className="text-sm font-bold text-slate-900 mb-1">{vdi.toFixed(3)}</div>
                          <div className="w-2 h-2 rounded-full mx-auto" style={{ backgroundColor: STATUS_COLORS[status] }} title={status} />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="h-full min-h-[400px] flex flex-col items-center justify-center bg-white rounded-2xl border border-dashed border-slate-300 text-slate-400 text-center p-8">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                  <MapPin className="w-8 h-8 opacity-20" />
                </div>
                <h3 className="text-lg font-semibold text-slate-600">No Village Selected</h3>
                <p className="max-w-xs mt-2">Select a village from the list on the left to view its detailed resilience profile and infrastructure data.</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

function InfoCard({ icon, label, value, subLabel }: { icon: React.ReactNode, label: string, value: string | number, subLabel: string }) {
  return (
    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 hover:bg-white hover:shadow-md transition-all cursor-default group">
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2 bg-white rounded-lg shadow-sm group-hover:scale-110 transition-transform">
          {icon}
        </div>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{label}</span>
      </div>
      <div className="text-2xl font-bold text-slate-900">{value}</div>
      <div className="text-[9px] text-slate-400 font-medium uppercase mt-1">{subLabel}</div>
    </div>
  );
}

