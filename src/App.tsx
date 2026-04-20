import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  LayoutDashboard, 
  Map as MapIcon, 
  Settings, 
  Database, 
  TrendingUp, 
  ShieldCheck,
  ChevronRight,
  Info
} from 'lucide-react';
import { Village } from './types';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from './lib/firebase';
import { seedVillages, testConnection } from './lib/seed';
import { Dashboard } from './components/Dashboard';
import { SpatialMap } from './components/SpatialMap';
import { PrioritizationEngine } from './components/PrioritizationEngine';
import { AuthButton } from './components/AuthButton';
import { cn } from './lib/utils';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './lib/firebase';

export default function App() {
  const [villages, setVillages] = useState<Village[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'map' | 'engine'>('dashboard');
  const [selectedVillage, setSelectedVillage] = useState<Village | null>(null);
  const [selectedYear, setSelectedYear] = useState<'19' | '20' | '21' | '22'>('22');
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [syncStatus, setSyncStatus] = useState<{ count: number; total: number; active: boolean } | null>(null);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      setIsAuthReady(true);
      if (user && user.email === 'gra.hicoe3@gmail.com') {
        console.log("Admin detected.");
      }
    });

    const q = query(collection(db, 'villages'), orderBy('name', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => doc.data() as Village);
      setVillages(data);
    }, (error) => {
      if (!error.message?.includes('permissions')) {
        console.error("Firestore error:", error);
      }
    });

    return () => {
      unsubAuth();
      unsubscribe();
    };
  }, []);

  const handleSync = async () => {
    if (!auth.currentUser || auth.currentUser.email !== 'gra.hicoe3@gmail.com') return;
    
    setSyncStatus({ count: 0, total: 0, active: true });
    try {
      await seedVillages();
      alert("Synchronization complete!");
    } catch (err) {
      console.error(err);
      alert("Sync failed: Check console for details.");
    } finally {
      setSyncStatus(null);
    }
  };

  const idmKey = `idm${selectedYear}` as keyof Village;
  const iksKey = `iks${selectedYear}` as keyof Village;
  const ikeKey = `ike${selectedYear}` as keyof Village;
  const iklKey = `ikl${selectedYear}` as keyof Village;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-display font-bold text-xl text-slate-900 tracking-tight">Banyuasin Expert System</h1>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Rural Inequality Mitigation Framework</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {villages.length > 0 && (
              <div className="flex flex-col items-end mr-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Database</span>
                <span className="text-sm font-bold text-slate-600">{villages.length} Villages</span>
              </div>
            )}

            {auth.currentUser?.email === 'gra.hicoe3@gmail.com' && (
              <button
                onClick={handleSync}
                disabled={syncStatus?.active}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all border",
                  syncStatus?.active
                    ? "bg-slate-50 text-slate-400 border-slate-200"
                    : "bg-indigo-50 text-indigo-600 border-indigo-100 hover:bg-indigo-100"
                )}
              >
                <Database className={cn("w-4 h-4", syncStatus?.active && "animate-spin")} />
                {syncStatus?.active ? "Syncing..." : "Sync Database"}
              </button>
            )}

            <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl border border-slate-200">
              {(['19', '20', '21', '22'] as const).map((y) => (
                <button
                  key={y}
                  onClick={() => setSelectedYear(y)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-bold transition-all",
                    selectedYear === y 
                      ? "bg-white text-indigo-600 shadow-sm" 
                      : "text-slate-400 hover:text-slate-600"
                  )}
                >
                  20{y}
                </button>
              ))}
            </div>

            <nav className="hidden md:flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
              <TabButton 
                active={activeTab === 'dashboard'} 
                onClick={() => setActiveTab('dashboard')}
                icon={<LayoutDashboard className="w-4 h-4" />}
                label="Dashboard"
              />
              <TabButton 
                active={activeTab === 'map'} 
                onClick={() => setActiveTab('map')}
                icon={<MapIcon className="w-4 h-4" />}
                label="Spatial Analysis"
              />
              <TabButton 
                active={activeTab === 'engine'} 
                onClick={() => setActiveTab('engine')}
                icon={<TrendingUp className="w-4 h-4" />}
                label="Prioritization Engine"
              />
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <AuthButton />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-6 lg:p-8">
        <div className="mb-8">
          <div className="flex items-center gap-2 text-indigo-600 mb-2">
            <Database className="w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-widest">Data Integration Module</span>
          </div>
          <h2 className="text-3xl font-display font-bold text-slate-900">
            {activeTab === 'dashboard' && "Regional Development Overview"}
            {activeTab === 'map' && "Geospatial VDI Distribution"}
            {activeTab === 'engine' && "VFA Mitigation Strategy"}
          </h2>
          <p className="text-slate-500 mt-1 max-w-2xl">
            {activeTab === 'dashboard' && `Diagnostic outputs of Objectives 1–3 aggregated from annual VDI and sub-index scores for 20${selectedYear}.`}
            {activeTab === 'map' && `Visualizing spatial inequality patterns across 21 sub-districts administrative boundaries for 20${selectedYear}.`}
            {activeTab === 'engine' && `Multi-criteria prioritization engine applying domain-specific IF-THEN rules for budget allocation based on 20${selectedYear} data.`}
          </p>
        </div>

        <motion.div
          key={`${activeTab}-${selectedYear}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'dashboard' && <Dashboard villages={villages} year={selectedYear} />}
          {activeTab === 'map' && (
            <div className="h-[700px]">
              <SpatialMap villages={villages} year={selectedYear} onSelectVillage={setSelectedVillage} />
            </div>
          )}
          {activeTab === 'engine' && <PrioritizationEngine villages={villages} year={selectedYear} selectedVillage={selectedVillage} />}
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-sm text-slate-500">
            &copy; 2026 Banyuasin Regency Rural Development Framework. Based on Thesis by Erwin Ibrahim.
          </div>
          <div className="flex items-center gap-6">
            <a href="#" className="text-xs font-bold text-slate-400 hover:text-indigo-600 uppercase tracking-widest transition-colors">Documentation</a>
            <a href="#" className="text-xs font-bold text-slate-400 hover:text-indigo-600 uppercase tracking-widest transition-colors">VDI Methodology</a>
            <a href="#" className="text-xs font-bold text-slate-400 hover:text-indigo-600 uppercase tracking-widest transition-colors">SDGs Roadmap</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function TabButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
        active 
          ? "bg-white text-indigo-600 shadow-sm" 
          : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"
      )}
    >
      {icon}
      {label}
    </button>
  );
}

function StatCard({ label, value, color }: { label: string, value: string, color: string }) {
  return (
    <div className={cn("p-4 rounded-2xl border", color === 'indigo' ? "bg-indigo-50 border-indigo-100" : "bg-slate-50 border-slate-100")}>
      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">{label}</div>
      <div className={cn("text-xl font-bold", color === 'indigo' ? "text-indigo-700" : "text-slate-700")}>{value}</div>
    </div>
  );
}

function ResilienceBar({ label, value, color }: { label: string, value: number, color: string }) {
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="text-slate-500">{label}</span>
        <span className="font-mono font-bold text-slate-700">{(value ?? 0).toFixed(2)}</span>
      </div>
      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${value * 100}%` }}
          className={cn("h-full rounded-full", color)} 
        />
      </div>
    </div>
  );
}
