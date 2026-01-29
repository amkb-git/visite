import React, { useState, useEffect } from 'react';
import { initializeApp, getApps } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  doc, 
  addDoc, 
  onSnapshot, 
  updateDoc, 
  deleteDoc,
  setDoc,
  query
} from 'firebase/firestore';
import { 
  getAuth, 
  signInAnonymously, 
  onAuthStateChanged,
  signInWithCustomToken
} from 'firebase/auth';
import { 
  Plus, Home, ChevronRight, 
  ArrowLeft, Settings, Check, Trash2, Search, 
  Loader2, Building, Edit2, History, PlayCircle, MapPin, Database, CloudOff
} from 'lucide-react';

// --- INITIALISATION ---
const firebaseConfig = JSON.parse(__firebase_config);
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'visite-terrain-pro';

const COLOR_CLASSES = {
  orange: 'bg-orange-100 text-orange-700 border-orange-200',
  blue: 'bg-blue-100 text-blue-700 border-blue-200',
  green: 'bg-green-100 text-green-700 border-green-200',
  red: 'bg-red-100 text-red-700 border-red-200',
  purple: 'bg-purple-100 text-purple-700 border-purple-200',
  slate: 'bg-slate-100 text-slate-700 border-slate-200'
};

export default function App() {
  const [user, setUser] = useState(null);
  const [dbStatus, setDbStatus] = useState('connecting');
  const [view, setView] = useState('start'); 
  const [isLoading, setIsLoading] = useState(true);
  
  // Données Firestore
  const [teamMembers, setTeamMembers] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [apartments, setApartments] = useState([]);
  const [visits, setVisits] = useState([]);
  const [quickResponses, setQuickResponses] = useState([]);
  const [activeSessions, setActiveSessions] = useState([]);
  
  // State UI
  const [selectedTeam, setSelectedTeam] = useState([]);
  const [selectedBuilding, setSelectedBuilding] = useState(null);
  const [selectedApartment, setSelectedApartment] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [newAptData, setNewAptData] = useState({ door: '', resident: '' });
  const [newMemberName, setNewMemberName] = useState("");
  const [newResponse, setNewResponse] = useState({ label: '', color: 'blue', type: 'present' });

  // 1. AUTHENTIFICATION PRIORITAIRE (Règle 3)
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        setDbStatus('error');
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (u) {
        setIsLoading(false);
        setDbStatus('connected');
      }
    });
    return () => unsubscribe();
  }, []);

  // 2. SYNCHRONISATION CLOUD (Règles 1 & 2)
  useEffect(() => {
    if (!user) return;
    
    // Règle 1: Chemins stricts /artifacts/{appId}/public/data/{collection}
    const getCol = (name) => collection(db, 'artifacts', appId, 'public', 'data', name);

    const unsubs = [
      onSnapshot(getCol('team'), (s) => setTeamMembers(s.docs.map(d => ({id: d.id, ...d.data()}))), (e) => setDbStatus('error')),
      onSnapshot(getCol('buildings'), (s) => setBuildings(s.docs.map(d => ({id: d.id, ...d.data()}))), (e) => setDbStatus('error')),
      onSnapshot(getCol('apartments'), (s) => setApartments(s.docs.map(d => ({id: d.id, ...d.data()}))), (e) => setDbStatus('error')),
      onSnapshot(getCol('visits'), (s) => setVisits(s.docs.map(d => ({id: d.id, ...d.data()}))), (e) => setDbStatus('error')),
      onSnapshot(getCol('responses'), (s) => setQuickResponses(s.docs.map(d => ({id: d.id, ...d.data()}))), (e) => setDbStatus('error')),
      onSnapshot(getCol('sessions'), (s) => setActiveSessions(s.docs.map(d => ({id: d.id, ...d.data()}))), (e) => setDbStatus('error'))
    ];
    
    return () => unsubs.forEach(u => u());
  }, [user]);

  // --- ACTIONS PERSISTANTES ---
  const handleAddBuilding = async () => {
    if (!searchTerm.trim() || !user) return;
    try {
      const docRef = await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'buildings'), { 
        address: searchTerm, 
        createdAt: Date.now()
      });
      startSession({ id: docRef.id, address: searchTerm });
    } catch (e) { console.error(e); }
  };

  const startSession = async (building) => {
    if (!user || selectedTeam.length === 0) return;
    const sessionRef = doc(db, 'artifacts', appId, 'public', 'data', 'sessions', building.id);
    await setDoc(sessionRef, {
      buildingId: building.id,
      address: building.address,
      team: selectedTeam,
      startedAt: Date.now()
    });
    setSelectedBuilding(building);
    setView('apartments');
  };

  const submitVisit = async (status, comment = "", responseColor = "slate") => {
    if (!selectedApartment || !user || !selectedBuilding) return;
    const now = Date.now();
    const commentValue = comment || document.getElementById('free-comment')?.value || "";
    
    try {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'visits'), {
        apartmentId: selectedApartment.id,
        buildingId: selectedBuilding.id,
        buildingAddress: selectedBuilding.address,
        door: selectedApartment.door,
        resident: selectedApartment.resident,
        status,
        comment: commentValue,
        color: responseColor,
        team: selectedTeam,
        timestamp: now
      });

      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'apartments', selectedApartment.id), {
        lastVisit: now,
        lastStatus: status,
        lastComment: commentValue,
        lastColor: responseColor
      });

      setView('apartments');
      setSelectedApartment(null);
    } catch (e) { console.error(e); }
  };

  const closeSession = async () => {
    if (selectedBuilding) {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'sessions', selectedBuilding.id));
    }
    setSelectedBuilding(null);
    setView('start');
  };

  if (isLoading) return <div className="flex flex-col h-screen items-center justify-center bg-slate-50"><Loader2 className="animate-spin text-indigo-600 mb-2" /><p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Initialisation Cloud...</p></div>;

  return (
    <div className="max-w-md mx-auto min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900 border-x relative">
      
      {/* HEADER */}
      <header className="bg-white border-b px-5 py-4 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-3 overflow-hidden">
          {view !== 'start' && (
            <button onClick={() => {
              if (view === 'visit_details') setView('apartments');
              else if (view === 'apartments' || view === 'search') setView('start');
              else setView('start');
            }} className="p-1 hover:bg-slate-100 rounded-full shrink-0">
              <ArrowLeft size={20} />
            </button>
          )}
          <h1 className="font-black text-sm uppercase tracking-tight truncate flex items-center gap-2">
            {view === 'start' ? 'Visites Pro' : (selectedBuilding?.address || 'Menu')}
            <div className={`w-1.5 h-1.5 rounded-full ${dbStatus === 'connected' ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} />
          </h1>
        </div>
        <button onClick={() => setView('settings')} className={`shrink-0 ${view === 'settings' ? 'text-indigo-600' : 'text-slate-300'}`}>
          <Settings size={20} />
        </button>
      </header>

      <main className="flex-1 p-5 pb-32">
        {/* VIEW: START */}
        {view === 'start' && (
          <div className="space-y-6">
            <div className="bg-indigo-600 p-8 rounded-[2.5rem] text-white shadow-lg relative overflow-hidden">
              <h2 className="text-3xl font-black">Tournée,</h2>
              <p className="opacity-80 text-sm mt-1">Données synchronisées en temps réel.</p>
              <Database className="absolute -right-4 -bottom-4 opacity-10 w-32 h-32" />
            </div>

            {activeSessions.length > 0 && (
              <div className="space-y-3">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Sessions Cloud Actives</p>
                {activeSessions.map(s => (
                  <button key={s.id} onClick={() => { setSelectedTeam(s.team); setSelectedBuilding({ id: s.buildingId, address: s.address }); setView('apartments'); }} className="w-full bg-emerald-50 border-2 border-emerald-100 p-4 rounded-2xl flex items-center gap-4">
                    <div className="bg-emerald-500 text-white p-2 rounded-xl"><PlayCircle size={24} /></div>
                    <div className="text-left flex-1 overflow-hidden">
                      <p className="text-emerald-800 font-black text-[10px] uppercase tracking-tighter">En cours</p>
                      <p className="text-emerald-600 text-sm font-bold truncate">{s.address}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}

            <div className="space-y-3">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Choisir l'équipe</p>
              <div className="flex flex-wrap gap-2">
                {teamMembers.map(m => (
                  <button 
                    key={m.id}
                    onClick={() => setSelectedTeam(prev => prev.includes(m.name) ? prev.filter(n => n !== m.name) : [...prev, m.name])}
                    className={`px-4 py-2 rounded-full border-2 font-bold text-sm transition-all ${selectedTeam.includes(m.name) ? 'bg-indigo-600 border-indigo-600 text-white shadow-md' : 'bg-white border-slate-100 text-slate-400'}`}
                  >
                    {m.name}
                  </button>
                ))}
                <button onClick={() => setView('settings')} className="px-4 py-2 rounded-full border-2 border-dashed border-slate-200 text-slate-400"><Plus size={16}/></button>
              </div>
            </div>

            {selectedTeam.length > 0 && (
              <button onClick={() => setView('search')} className="w-full bg-slate-900 text-white p-5 rounded-3xl font-black shadow-xl flex items-center justify-center gap-3 active:scale-95 transition-transform">
                COMMENCER <ChevronRight size={20} />
              </button>
            )}
          </div>
        )}

        {/* VIEW: SEARCH */}
        {view === 'search' && (
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-4 top-4 text-slate-300" size={20} />
              <input 
                autoFocus value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Rechercher une adresse..."
                className="w-full p-4 pl-12 bg-white rounded-2xl shadow-sm font-bold border-none outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className="space-y-2">
              {buildings.filter(b => b.address.toLowerCase().includes(searchTerm.toLowerCase())).map(b => (
                <div key={b.id} onClick={() => startSession(b)} className="w-full bg-white p-5 rounded-2xl shadow-sm flex items-center justify-between border cursor-pointer hover:border-indigo-200">
                  <div className="flex items-center gap-3 font-bold">
                    <Building className="text-indigo-400" size={18} />
                    <span>{b.address}</span>
                  </div>
                  <ChevronRight size={18} className="text-slate-300" />
                </div>
              ))}
              {searchTerm.length > 2 && (
                <button onClick={handleAddBuilding} className="w-full p-5 border-2 border-dashed border-indigo-100 bg-white rounded-2xl text-indigo-600 font-bold">
                  + Créer "{searchTerm}"
                </button>
              )}
            </div>
          </div>
        )}

        {/* VIEW: APARTMENTS */}
        {view === 'apartments' && (
          <div className="space-y-5">
            <div className="bg-white p-5 rounded-3xl shadow-sm border space-y-3">
              <form onSubmit={async (e) => {
                e.preventDefault();
                if (!newAptData.door || !user) return;
                await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'apartments'), {
                  buildingId: selectedBuilding.id, door: newAptData.door, resident: newAptData.resident || "Inconnu", lastVisit: null
                });
                setNewAptData({ door: '', resident: '' });
              }} className="flex gap-2">
                <input placeholder="N°" className="w-16 p-3 bg-slate-50 rounded-xl font-bold text-sm outline-none" value={newAptData.door} onChange={e => setNewAptData({...newAptData, door: e.target.value})} />
                <input placeholder="Nom du résident" className="flex-1 p-3 bg-slate-50 rounded-xl font-bold text-sm outline-none" value={newAptData.resident} onChange={e => setNewAptData({...newAptData, resident: e.target.value})} />
                <button type="submit" className="p-3 bg-indigo-600 text-white rounded-xl"><Plus size={20} /></button>
              </form>
            </div>

            <div className="space-y-3">
              {apartments.filter(a => a.buildingId === selectedBuilding.id)
                .sort((a,b) => a.door.localeCompare(b.door, undefined, {numeric: true}))
                .map(a => {
                  const isToday = a.lastVisit && new Date(a.lastVisit).toDateString() === new Date().toDateString();
                  return (
                    <div key={a.id} className={`p-4 rounded-3xl border shadow-sm transition-all ${isToday ? 'bg-slate-50' : 'bg-white'}`}>
                      <div className="flex justify-between items-center mb-3">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-xs ${isToday ? 'bg-slate-200' : 'bg-indigo-50 text-indigo-600'}`}>{a.door}</div>
                          <div>
                            <h3 className="font-bold text-sm">{a.resident}</h3>
                            <p className="text-[10px] text-slate-400 uppercase font-black">Logement</p>
                          </div>
                        </div>
                        {isToday && (
                          <span className={`px-2.5 py-1 rounded-full text-[8px] font-black uppercase border ${COLOR_CLASSES[a.lastColor] || COLOR_CLASSES.slate}`}>
                            {a.lastComment || (a.lastStatus === 'present' ? 'Visité' : 'Absent')}
                          </span>
                        )}
                      </div>
                      {!isToday && (
                        <div className="flex gap-2">
                          <button onClick={() => { setSelectedApartment(a); submitVisit('absent', 'Absent (Rapide)', 'orange'); }} className="flex-1 p-2 bg-orange-50 text-orange-600 rounded-xl font-bold text-[10px] border border-orange-100 uppercase tracking-tighter">Absent</button>
                          <button onClick={() => { setSelectedApartment(a); setView('visit_details'); }} className="flex-1 p-2 bg-indigo-600 text-white rounded-xl font-bold text-[10px] shadow-md uppercase tracking-tighter">Visiter</button>
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
            <button onClick={closeSession} className="w-full p-4 text-slate-300 text-[10px] font-black uppercase tracking-widest text-center">Clôturer la mission</button>
          </div>
        )}

        {/* VIEW: VISIT DETAILS */}
        {view === 'visit_details' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-[2rem] shadow-sm text-center border">
              <h2 className="text-xl font-black">{selectedApartment?.resident}</h2>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Porte {selectedApartment?.door}</p>
            </div>

            <div className="space-y-3">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Réponses Rapides</p>
              <div className="grid grid-cols-2 gap-2">
                {quickResponses.length > 0 ? quickResponses.map(qr => (
                  <button 
                    key={qr.id} 
                    onClick={() => submitVisit(qr.type, qr.label, qr.color)}
                    className={`p-4 rounded-2xl border-2 font-black text-xs uppercase text-center transition-all active:scale-95 ${COLOR_CLASSES[qr.color] || COLOR_CLASSES.slate}`}
                  >
                    {qr.label}
                  </button>
                )) : (
                  <p className="col-span-2 text-center text-xs text-slate-300 italic py-4">Aucune réponse rapide configurée</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Observation libre</p>
              <textarea 
                id="free-comment"
                placeholder="Rédiger une observation..."
                className="w-full p-5 h-32 rounded-3xl bg-white border-none shadow-sm outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              />
              <button 
                onClick={() => submitVisit('present', null, 'blue')}
                className="w-full bg-slate-900 text-white p-5 rounded-3xl font-black shadow-lg active:scale-95 transition-transform"
              >
                ENREGISTRER LA VISITE
              </button>
            </div>
          </div>
        )}

        {/* VIEW: SETTINGS */}
        {view === 'settings' && (
          <div className="space-y-8 animate-in slide-in-from-right duration-300">
            <section className="space-y-3">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Équipe</p>
              <div className="bg-white p-5 rounded-[2rem] border shadow-sm space-y-3">
                <div className="flex gap-2">
                  <input value={newMemberName} onChange={e => setNewMemberName(e.target.value)} placeholder="Nom..." className="flex-1 bg-slate-50 p-3 rounded-xl text-sm font-bold outline-none" />
                  <button onClick={async () => { if(newMemberName) { await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'team'), {name: newMemberName}); setNewMemberName(""); }}} className="p-3 bg-indigo-600 text-white rounded-xl"><Plus size={20}/></button>
                </div>
                <div className="space-y-1">
                  {teamMembers.map(m => (
                    <div key={m.id} className="flex justify-between items-center p-2 bg-slate-50 rounded-lg">
                      <span className="text-sm font-bold">{m.name}</span>
                      <button onClick={async () => await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'team', m.id))} className="text-slate-300"><Trash2 size={14}/></button>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className="space-y-3">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Réponses Rapides</p>
              <div className="bg-white p-5 rounded-[2rem] border shadow-sm space-y-3">
                <div className="space-y-2">
                  <input value={newResponse.label} onChange={e => setNewResponse({...newResponse, label: e.target.value})} placeholder="Label (ex: Refusé)" className="w-full bg-slate-50 p-3 rounded-xl text-sm font-bold outline-none" />
                  <div className="flex gap-1">
                    {Object.keys(COLOR_CLASSES).map(c => (
                      <button key={c} onClick={() => setNewResponse({...newResponse, color: c})} className={`w-8 h-8 rounded-full border-2 ${newResponse.color === c ? 'border-slate-900' : 'border-transparent'} ${COLOR_CLASSES[c].split(' ')[0]}`}></button>
                    ))}
                  </div>
                  <button onClick={async () => { if(newResponse.label) { await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'responses'), newResponse); setNewResponse({label: '', color: 'blue', type: 'present'}); }}} className="w-full p-3 bg-emerald-600 text-white rounded-xl font-bold text-xs uppercase">Ajouter la réponse</button>
                </div>
                <div className="flex flex-wrap gap-2 pt-2">
                  {quickResponses.map(r => (
                    <div key={r.id} className={`flex items-center gap-2 px-3 py-1 rounded-full border ${COLOR_CLASSES[r.color]}`}>
                      <span className="text-[10px] font-black uppercase">{r.label}</span>
                      <button onClick={async () => await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'responses', r.id))}><Trash2 size={10}/></button>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        )}
      </main>

      {/* NAV BAR */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t p-4 pb-8 flex justify-around items-center max-w-md mx-auto rounded-t-[2.5rem] shadow-2xl z-40">
        <button onClick={() => setView('start')} className={`flex flex-col items-center gap-1 ${view === 'start' ? 'text-indigo-600 scale-110' : 'text-slate-300'}`}>
          <Home size={22} strokeWidth={view === 'start' ? 2.5 : 2} />
          <span className="text-[9px] font-black uppercase tracking-tighter">Accueil</span>
        </button>
        <button onClick={() => setView('start')} className="w-14 h-14 bg-slate-900 text-white rounded-2xl flex items-center justify-center -mt-10 shadow-xl active:scale-90 transition-transform">
          <Plus size={28} />
        </button>
        <button onClick={() => setView('settings')} className={`flex flex-col items-center gap-1 ${view === 'settings' ? 'text-indigo-600 scale-110' : 'text-slate-300'}`}>
          <Settings size={22} strokeWidth={view === 'settings' ? 2.5 : 2} />
          <span className="text-[9px] font-black uppercase tracking-tighter">Paramètres</span>
        </button>
      </nav>
    </div>
  );
}