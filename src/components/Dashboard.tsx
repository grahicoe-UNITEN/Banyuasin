import React, { useState, useMemo, useEffect } from 'react';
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
  ChevronRight,
  Store,
  Users,
  Briefcase,
  LayoutGrid
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface DashboardProps {
  villages: Village[];
  year: '19' | '20' | '21' | '22';
}

type VDIStatus = 'Very Backward' | 'Backward' | 'Developing' | 'Developed' | 'Self-Sustained' | 'SANGAT TERTINGGAL' | 'TERTINGGAL' | 'BERKEMBANG' | 'MAJU' | 'MANDIRI';

const STATUS_COLORS: Record<string, string> = {
  'Very Backward': '#ef4444',
  'Backward': '#f97316',
  'Developing': '#eab308',
  'Developed': '#84cc16',
  'Self-Sustained': '#22c55e',
  'SANGAT TERTINGGAL': '#ef4444',
  'TERTINGGAL': '#f97316',
  'BERKEMBANG': '#eab308',
  'MAJU': '#84cc16',
  'MANDIRI': '#22c55e'
};

const getStatusColor = (status: string) => STATUS_COLORS[status.toUpperCase()] || '#cbd5e1';

export const Dashboard: React.FC<DashboardProps> = ({ villages, year }) => {
  const subDistricts = useMemo(() => 
    ['All', ...Array.from(new Set(villages.map(v => v.sub_district))).sort()]
  , [villages]);

  const [selectedSubDistrict, setSelectedSubDistrict] = useState<string>('All');

  const [selectedVillageId, setSelectedVillageId] = useState<number | null>(null);

  const filteredVillages = useMemo(() => 
    selectedSubDistrict === 'All' 
      ? villages 
      : villages.filter(v => v.sub_district === selectedSubDistrict)
  , [villages, selectedSubDistrict]);

  const selectedVillage = useMemo(() => 
    villages.find(v => v.id === selectedVillageId) || null
  , [villages, selectedVillageId]);

  // Multi-year status distribution for selected sub-district
  const statusDistribution = useMemo(() => {
    const years = ['19', '20', '21', '22'] as const;
    const statuses = ['SANGAT TERTINGGAL', 'TERTINGGAL', 'BERKEMBANG', 'MAJU', 'MANDIRI'];
    
    return years.map(y => {
      const counts: any = { year: `20${y}` };
      statuses.forEach(s => counts[s] = 0);
      
      filteredVillages.forEach(v => {
        const status = (v[`status${y}` as keyof Village] as string || '').toUpperCase();
        if (statuses.includes(status)) {
          counts[status]++;
        } else if (status === 'VERY BACKWARD') counts['SANGAT TERTINGGAL']++;
        else if (status === 'BACKWARD') counts['TERTINGGAL']++;
        else if (status === 'DEVELOPING') counts['BERKEMBANG']++;
        else if (status === 'DEVELOPED') counts['MAJU']++;
        else if (status === 'SELF-SUSTAINED') counts['MANDIRI']++;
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

  const clusterDiagnosis = useMemo(() => {
    if (!selectedVillage) return null;
    
    const peerVillages = villages.filter(v => v.kmeans_cluster === selectedVillage.kmeans_cluster);
    if (peerVillages.length <= 1) return "Insufficient cluster data for comparative diagnosis.";

    const avgVdi = peerVillages.reduce((sum, v) => sum + v.idm22, 0) / peerVillages.length;
    const avgIkm = peerVillages.reduce((sum, v) => sum + v.ikm, 0) / peerVillages.length;
    const avgUkm = peerVillages.reduce((sum, v) => sum + v.ukm, 0) / peerVillages.length;

    const diff = selectedVillage.idm22 - avgVdi;
    const status = diff >= 0 ? "outperforming" : "underperforming";
    
    let advice = "";
    if (selectedVillage.ikm < avgIkm) advice += " Potential to expand Industrial SMEs (IKM).";
    if (selectedVillage.markets === 0) advice += " Establishing local markets could boost economic resilience.";

    return `By K-means Clustering (K=${selectedVillage.kmeans_cluster}), this village is ${status} its peers by ${(Math.abs(diff) * 100).toFixed(1)}% in VDI.${advice}`;
  }, [selectedVillage, villages]);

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
                  <Bar dataKey="SANGAT TERTINGGAL" stackId="a" fill={STATUS_COLORS['SANGAT TERTINGGAL']} radius={[0, 0, 0, 0]} />
                  <Bar dataKey="TERTINGGAL" stackId="a" fill={STATUS_COLORS['TERTINGGAL']} />
                  <Bar dataKey="BERKEMBANG" stackId="a" fill={STATUS_COLORS['BERKEMBANG']} />
                  <Bar dataKey="MAJU" stackId="a" fill={STATUS_COLORS['MAJU']} />
                  <Bar dataKey="MANDIRI" stackId="a" fill={STATUS_COLORS['MANDIRI']} radius={[0, 4, 4, 0]} />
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
                const status = (v[`status${year}` as keyof Village] as string) || 'UNKNOWN';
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
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: getStatusColor(status) }} />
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
                        icon={<Briefcase className="w-4 h-4 text-indigo-500" />} 
                        label="IKM" 
                        value={selectedVillage.ikm} 
                        subLabel="Industrial SMEs"
                      />
                      <InfoCard 
                        icon={<LayoutGrid className="w-4 h-4 text-emerald-500" />} 
                        label="UKM" 
                        value={selectedVillage.ukm} 
                        subLabel="Commercial SMEs"
                      />
                      <InfoCard 
                        icon={<Store className="w-4 h-4 text-amber-500" />} 
                        label="Pasar" 
                        value={selectedVillage.markets} 
                        subLabel="Public Markets"
                      />
                      <InfoCard 
                        icon={<Users className="w-4 h-4 text-blue-500" />} 
                        label="Koperasi" 
                        value={selectedVillage.koperasi} 
                        subLabel="Cooperatives"
                      />
                    </div>

                    <div className="mt-8 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <div className="flex items-center justify-between mb-2">
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Similarity Logic Diagnosis</div>
                        <div className="flex gap-2 text-[8px] font-bold">
                          <span className="px-2 py-0.5 bg-indigo-100 text-indigo-600 rounded-full">K-Means: {selectedVillage.kmeans_cluster}</span>
                          <span className="px-2 py-0.5 bg-emerald-100 text-emerald-600 rounded-full">K-Median: {selectedVillage.kmedian_cluster}</span>
                        </div>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed italic">
                        "{clusterDiagnosis}"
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
                      const status = (selectedVillage[`status${y}` as keyof Village] as string) || 'UNKNOWN';
                      return (
                        <div key={y} className="flex-1 text-center p-3 rounded-xl bg-slate-50 border border-slate-100">
                          <div className="text-[10px] font-bold text-slate-400 uppercase mb-1">20{y}</div>
                          <div className="text-sm font-bold text-slate-900 mb-1">{vdi.toFixed(3)}</div>
                          <div className="w-2 h-2 rounded-full mx-auto" style={{ backgroundColor: getStatusColor(status) }} title={status} />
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

