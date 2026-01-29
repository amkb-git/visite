import React, { useState, useEffect, useMemo } from 'react';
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
  query,
  where,
  getDocs
} from 'firebase/firestore';
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  signInWithCustomToken,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth';
import {
  Plus, Home, ChevronRight,
  ArrowLeft, Settings, Check, Trash2, Search,
  Loader2, Building, PlayCircle, Database, MapPin,
  Clock, Calendar, History as HistoryIcon, X, User,
  FileText, List, Layers, ChevronDown, ChevronUp,
  LogOut, Lock, Mail, Chrome, ShieldAlert, BadgeCheck, Eye
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// --- CONFIGURATION ---
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
};


const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

const appId = (typeof window !== 'undefined' && window.__app_id) || 'visite-terrain-pro';

const COLORS = {
  orange: { bg: 'bg-orange-50', text: 'text-orange-600', border: 'border-orange-100', ring: 'focus:ring-orange-500', preview: 'bg-orange-500' },
  blue: { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-100', ring: 'focus:ring-blue-500', preview: 'bg-blue-500' },
  green: { bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-100', ring: 'focus:ring-emerald-500', preview: 'bg-emerald-500' },
  red: { bg: 'bg-red-50', text: 'text-red-600', border: 'border-red-100', ring: 'focus:ring-red-500', preview: 'bg-red-500' },
  purple: { bg: 'bg-purple-50', text: 'text-purple-600', border: 'border-purple-100', ring: 'focus:ring-purple-500', preview: 'bg-purple-500' },
  slate: { bg: 'bg-slate-50', text: 'text-slate-600', border: 'border-slate-100', ring: 'focus:ring-slate-500', preview: 'bg-slate-500' }
};

// --- LOGIN COMPONENT ---
function LoginScreen() {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (isRegistering) {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (err) {
      console.error(err);
      if (err.code === 'auth/invalid-credential') setError("Email ou mot de passe incorrect.");
      else if (err.code === 'auth/email-already-in-use') setError("Cet email est déjà utilisé.");
      else if (err.code === 'auth/weak-password') setError("Le mot de passe doit faire au moins 6 caractères.");
      else setError("Une erreur est survenue. Réessayez.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error("Google Auth Error", err);
      setError("Erreur de connexion Google. Vérifiez la configuration.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-slate-900">
      <div className="w-full max-w-sm space-y-8">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-[2rem] bg-gradient-to-br from-primary-600 to-indigo-600 text-white shadow-glow mb-6">
            <Lock size={32} />
          </div>
          <h1 className="text-3xl font-display font-black text-slate-900 tracking-tight">
            {isRegistering ? "Créer un compte" : "Bon retour"}
          </h1>
          <p className="mt-2 text-slate-500">
            {isRegistering ? "Rejoignez votre équipe sur le terrain" : "Connectez-vous pour accéder aux visites"}
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="bg-white p-8 rounded-[2rem] shadow-xl shadow-slate-200/50 border border-slate-100"
        >
          <div className="space-y-4 mb-6">
            <button
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full py-4 bg-white border border-slate-200 text-slate-700 rounded-2xl font-bold text-sm shadow-sm active:scale-95 transition-all hover:bg-slate-50 flex justify-center items-center gap-3"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : (
                <>
                  <Chrome size={20} className="text-blue-500" />
                  Continuer avec Google
                </>
              )}
            </button>
            <div className="relative flex items-center py-2">
              <div className="flex-grow border-t border-slate-100"></div>
              <span className="flex-shrink-0 mx-4 text-xs font-bold text-slate-300 uppercase">Ou par email</span>
              <div className="flex-grow border-t border-slate-100"></div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase text-slate-400 ml-4">Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 rounded-2xl font-medium outline-none focus:ring-4 focus:ring-primary-50 transition-all border border-transparent focus:border-primary-200"
                  placeholder="nom@exemple.com"
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase text-slate-400 ml-4">Mot de passe</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 rounded-2xl font-medium outline-none focus:ring-4 focus:ring-primary-50 transition-all border border-transparent focus:border-primary-200"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            {error && (
              <div className="p-4 bg-red-50 text-red-600 text-sm font-medium rounded-xl flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold text-sm shadow-lg shadow-slate-900/20 active:scale-95 transition-all hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
            >
              {loading ? <Loader2 className="animate-spin" /> : (isRegistering ? "S'inscrire" : "Se connecter")}
            </button>
          </form>
        </motion.div>

        <p className="text-center text-sm font-medium text-slate-500">
          {isRegistering ? "Déjà un compte ?" : "Pas encore de compte ?"}
          <button
            onClick={() => setIsRegistering(!isRegistering)}
            className="ml-2 text-primary-600 hover:text-primary-700 font-bold underline decoration-2 decoration-primary-200 underline-offset-2"
          >
            {isRegistering ? "Se connecter" : "S'inscrire"}
          </button>
        </p>
      </div>
    </div>
  );
}

// --- UNAUTHORIZED COMPONENT ---
function UnauthorizedScreen({ email, onLogout }) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-slate-900 text-center">
      <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center text-red-500 mb-6">
        <ShieldAlert size={40} />
      </div>
      <h1 className="text-2xl font-black font-display mb-2">Accès Restreint</h1>
      <p className="text-slate-500 max-w-xs mb-8">
        L'utilisateur <strong>{email}</strong> n'a pas l'autorisation d'accéder à cette application. Contactez un administrateur pour être invité.
      </p>
      <button
        onClick={onLogout}
        className="px-6 py-3 bg-slate-200 text-slate-700 rounded-xl font-bold text-sm hover:bg-slate-300 transition-colors"
      >
        Se déconnecter
      </button>
    </div>
  );
}

// --- MAIN APP ---
export default function App() {
  const [user, setUser] = useState(null);
  const [dbStatus, setDbStatus] = useState('connecting');
  const [view, setView] = useState('start');
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [userRole, setUserRole] = useState('viewer'); // 'admin', 'editor', 'viewer'

  // Data State
  const [teamMembers, setTeamMembers] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [apartments, setApartments] = useState([]);
  const [visits, setVisits] = useState([]);
  const [quickResponses, setQuickResponses] = useState([]);
  const [activeSessions, setActiveSessions] = useState([]);

  // UI State
  const [selectedTeam, setSelectedTeam] = useState([]);
  const [selectedBuilding, setSelectedBuilding] = useState(null);
  const [selectedApartment, setSelectedApartment] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [newAptData, setNewAptData] = useState({ door: '', resident: '' });
  const [newMember, setNewMember] = useState({ name: '', email: '', role: 'viewer' });
  const [newResponse, setNewResponse] = useState({ label: '', color: 'blue', type: 'present' });
  const [showQuickMenu, setShowQuickMenu] = useState(false);
  const [currentComment, setCurrentComment] = useState("");
  const [historyMode, setHistoryMode] = useState('timeline');

  // Auth
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setIsLoading(false);
      if (u) setDbStatus('connected');
      else setDbStatus('disconnected');
    });
    return () => unsubscribe();
  }, []);

  // Sync & Access Control
  useEffect(() => {
    if (!user) return;
    const getCol = (name) => collection(db, 'artifacts', appId, 'public', 'data', name);

    const unsubs = [
      onSnapshot(getCol('team'), (s) => {
        const members = s.docs.map(d => ({ id: d.id, ...d.data() }));
        setTeamMembers(members);

        // ACCESS CONTROL & ROLE CHECK
        if (members.length === 0) {
          setIsAuthorized(true);
          setUserRole('admin'); // First user is admin
        } else {
          const member = members.find(m => m.email?.toLowerCase() === user.email?.toLowerCase());
          if (member) {
            setIsAuthorized(true);
            setUserRole(member.role || 'viewer');
          } else {
            setIsAuthorized(false);
            setUserRole('viewer');
          }
        }
      }, (e) => setDbStatus('error')),
      onSnapshot(getCol('buildings'), (s) => setBuildings(s.docs.map(d => ({ id: d.id, ...d.data() }))), (e) => setDbStatus('error')),
      onSnapshot(getCol('apartments'), (s) => setApartments(s.docs.map(d => ({ id: d.id, ...d.data() }))), (e) => setDbStatus('error')),
      onSnapshot(getCol('visits'), (s) => setVisits(s.docs.map(d => ({ id: d.id, ...d.data() }))), (e) => setDbStatus('error')),
      onSnapshot(getCol('responses'), (s) => setQuickResponses(s.docs.map(d => ({ id: d.id, ...d.data() }))), (e) => setDbStatus('error')),
      onSnapshot(getCol('sessions'), (s) => setActiveSessions(s.docs.map(d => ({ id: d.id, ...d.data() }))), (e) => setDbStatus('error'))
    ];
    return () => unsubs.forEach(u => u());
  }, [user]);

  // Derived State (History Timeline)
  const historyTimeline = useMemo(() => {
    const groups = {};
    visits.forEach(v => {
      const date = new Date(v.timestamp).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
      const key = `${date}|${v.buildingAddress}`;
      if (!groups[key]) groups[key] = { date, address: v.buildingAddress, visits: [], timestamp: v.timestamp, teams: new Set() };
      groups[key].visits.push(v);
      if (v.team && Array.isArray(v.team)) {
        v.team.forEach(t => groups[key].teams.add(t));
      }
    });
    return Object.values(groups).sort((a, b) => b.timestamp - a.timestamp);
  }, [visits]);

  // Derived State (History by Address)
  const historyByAddress = useMemo(() => {
    const groups = {};
    visits.forEach(v => {
      const addr = v.buildingAddress || "Adresse inconnue";
      if (!groups[addr]) groups[addr] = { address: addr, apartments: {} };

      const aptKey = `${v.door}-${v.resident}`;
      if (!groups[addr].apartments[aptKey]) groups[addr].apartments[aptKey] = { door: v.door, resident: v.resident, visits: [] };
      groups[addr].apartments[aptKey].visits.push(v);
    });

    Object.values(groups).forEach(b => {
      Object.values(b.apartments).forEach(a => {
        a.visits.sort((x, y) => y.timestamp - x.timestamp);
      });
    });

    return Object.values(groups).sort((a, b) => a.address.localeCompare(b.address));
  }, [visits]);

  // Actions
  const handleAddBuilding = async () => {
    if (!searchTerm.trim() || !user) return;
    try {
      const docRef = await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'buildings'), {
        address: searchTerm, createdAt: Date.now()
      });
      startSession({ id: docRef.id, address: searchTerm });
    } catch (e) { console.error(e); }
  };

  const handleAddMember = async () => {
    if (!newMember.name.trim() || !newMember.email.trim()) return;
    await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'team'), {
      name: newMember.name,
      email: newMember.email,
      role: newMember.role,
      addedBy: user.email,
      addedAt: Date.now()
    });
    setNewMember({ name: '', email: '', role: 'viewer' });
  };

  const startSession = async (building) => {
    if (!user) return;
    const team = selectedTeam.length > 0 ? selectedTeam : (teamMembers.length > 0 ? [teamMembers[0].name] : ['Moi']);

    const sessionRef = doc(db, 'artifacts', appId, 'public', 'data', 'sessions', building.id);
    await setDoc(sessionRef, {
      buildingId: building.id, address: building.address, team, startedAt: Date.now()
    });
    setSelectedTeam(team);
    setSelectedBuilding(building);
    setView('apartments');
    setShowQuickMenu(false);
  };

  const submitVisit = async (status, comment = "", responseColor = "slate") => {
    if (!selectedApartment || !user || !selectedBuilding) return;
    const now = Date.now();
    const commentValue = comment || currentComment;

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
        lastVisit: now, lastStatus: status, lastComment: commentValue, lastColor: responseColor
      });

      setCurrentComment("");
      setView('apartments');
      setSelectedApartment(null);
    } catch (e) { console.error(e); }
  };

  const handleQuickResponse = (text) => {
    setCurrentComment(prev => prev ? `${prev} ${text}` : text);
  };

  const closeSession = async () => {
    if (selectedBuilding) await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'sessions', selectedBuilding.id));
    setSelectedBuilding(null);
    setView('start');
  };

  const navigateTo = (newView) => {
    setView(newView);
    setShowQuickMenu(false);
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (e) { console.error("Logout failed", e); }
  };

  const isAdmin = userRole === 'admin';
  const canEdit = ['admin', 'editor'].includes(userRole);

  if (isLoading) return (
    <div className="flex flex-col h-screen items-center justify-center bg-slate-50">
      <Loader2 className="animate-spin text-primary-600 mb-4 w-12 h-12" />
      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest font-display">Chargement...</p>
    </div>
  );

  // AUTH CHECK
  if (!user) return <LoginScreen />;

  // ACCESS CONTROL CHECK
  if (!isAuthorized) return <UnauthorizedScreen email={user.email} onLogout={handleLogout} />;

  return (
    <div className="max-w-md mx-auto min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900 border-x border-slate-200 relative shadow-2xl overflow-hidden">

      {/* HEADER */}
      <header className="glass sticky top-0 z-50 px-6 py-4 flex justify-between items-center transition-all bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="flex items-center gap-4 overflow-hidden">
          <AnimatePresence mode="wait">
            {view !== 'start' && view !== 'history' && (
              <motion.button
                initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}
                onClick={() => {
                  if (view === 'visit_details') {
                    setView('apartments');
                    setCurrentComment("");
                  }
                  else setView('start');
                }}
                className="p-2 hover:bg-slate-100 rounded-full shrink-0 transition-colors"
              >
                <ArrowLeft size={22} className="text-slate-700" />
              </motion.button>
            )}
          </AnimatePresence>
          <div className="flex flex-col">
            <h1 className="font-display font-bold text-lg leading-tight truncate flex items-center gap-2 text-slate-800">
              {view === 'start' ? 'Accueil' : view === 'history' ? 'Historique' : view === 'search' ? 'Recherche' : (selectedBuilding?.address || 'Menu')}
            </h1>
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${dbStatus === 'connected' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-red-500'}`} />
              <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">{dbStatus === 'connected' ? 'En ligne' : 'Déconnecté'}</span>
              <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-full uppercase ml-1 relative -top-px">{userRole === 'admin' ? 'Admin' : userRole === 'editor' ? 'Éditeur' : 'Lecteur'}</span>
            </div>
          </div>
        </div>
        <button onClick={() => setView('settings')} className={`shrink-0 p-2 rounded-full transition-colors ${view === 'settings' ? 'bg-primary-50 text-primary-600' : 'text-slate-400 hover:bg-slate-100'}`}>
          <Settings size={22} />
        </button>
      </header>

      <main className="flex-1 p-6 pb-32 overflow-y-auto no-scrollbar scroll-smooth">
        <AnimatePresence mode="wait">

          {/* VIEW: START */}
          {view === 'start' && (
            <motion.div
              key="start"
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              {activeSessions.length > 0 ? (
                <div className="space-y-4">
                  <div className="bg-gradient-to-br from-indigo-500 to-indigo-700 p-8 rounded-[2rem] text-white shadow-glow relative overflow-hidden">
                    <div className="relative z-10">
                      <h2 className="font-display font-black text-2xl tracking-tight mb-1">Reprendre</h2>
                      <p className="opacity-90 text-sm font-medium text-indigo-100">{activeSessions.length} session(s) active(s)</p>
                    </div>
                    <PlayCircle className="absolute -right-4 -bottom-4 opacity-20 w-32 h-32" />
                  </div>

                  {activeSessions.map(s => (
                    <motion.button
                      layoutId={s.id}
                      key={s.id}
                      onClick={() => { setSelectedTeam(s.team); setSelectedBuilding({ id: s.buildingId, address: s.address }); setView('apartments'); }}
                      className="w-full bg-white border border-emerald-100 p-5 rounded-[1.5rem] flex items-center gap-4 shadow-soft active:scale-[0.98] transition-all group"
                    >
                      <div className="bg-emerald-50 text-emerald-600 p-3 rounded-2xl group-hover:bg-emerald-500 group-hover:text-white transition-colors duration-300 shadow-sm">
                        <PlayCircle size={24} />
                      </div>
                      <div className="text-left flex-1 overflow-hidden">
                        <p className="text-emerald-600 font-bold text-[10px] uppercase tracking-wider mb-0.5">En cours</p>
                        <p className="text-slate-800 text-base font-bold truncate group-hover:text-emerald-700 transition-colors">{s.address}</p>
                      </div>
                    </motion.button>
                  ))}
                </div>
              ) : (
                <div className="bg-gradient-to-br from-primary-600 to-indigo-700 p-8 rounded-[2rem] text-white shadow-glow relative overflow-hidden group hover:scale-[1.02] transition-transform duration-500">
                  <div className="relative z-10">
                    <h2 className="font-display font-black text-3xl tracking-tight mb-2">Bonjour,</h2>
                    <p className="opacity-90 text-sm font-medium text-indigo-100 mb-6 font-display">Prêt pour une visite ?</p>
                    {canEdit ? (
                      <button
                        onClick={() => setView('search')}
                        className="w-full bg-white/10 backdrop-blur-md border border-white/20 text-white px-6 py-4 rounded-[1.5rem] font-bold text-sm shadow-xl active:scale-95 transition-all flex items-center justify-center gap-3 hover:bg-white/20"
                      >
                        Commencer une visite <ChevronRight size={18} />
                      </button>
                    ) : (
                      <p className="text-white/70 italic text-sm mt-4">Vous êtes en mode lecture seule.</p>
                    )}
                  </div>
                  <Database className="absolute -right-6 -bottom-6 opacity-10 w-40 h-40 transform group-hover:rotate-12 transition-transform duration-700" />
                </div>
              )}

              {/* TEAM SELECT (View Only for Viewer) */}
              <div className="space-y-4">
                <SectionTitle>Équipe sur le terrain</SectionTitle>
                <div className="flex flex-wrap gap-3">
                  {teamMembers.map(m => (
                    <button
                      key={m.id}
                      disabled={!canEdit}
                      onClick={() => canEdit && setSelectedTeam(prev => prev.includes(m.name) ? prev.filter(n => n !== m.name) : [...prev, m.name])}
                      className={cn(
                        "px-5 py-2.5 rounded-full font-bold text-sm transition-all duration-300 shadow-sm border",
                        selectedTeam.includes(m.name)
                          ? "bg-slate-900 border-slate-900 text-white shadow-lg transform scale-105"
                          : "bg-white border-slate-200 text-slate-500 hover:border-slate-300 hover:bg-slate-50",
                        !canEdit && "opacity-75 cursor-default"
                      )}
                    >
                      {m.name}
                    </button>
                  ))}
                  {isAdmin && (
                    <button onClick={() => setView('settings')} className="w-10 h-10 flex items-center justify-center rounded-full border-2 border-dashed border-slate-200 text-slate-400 hover:border-primary-300 hover:text-primary-500 transition-colors">
                      <Plus size={18} />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* VIEW: HISTORY */}
          {view === 'history' && (
            <motion.div
              key="history"
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              {/* TOGGLER */}
              <div className="flex p-1 bg-slate-100 rounded-xl">
                <button
                  onClick={() => setHistoryMode('timeline')}
                  className={cn("flex-1 py-2 rounded-lg text-xs font-bold uppercase transition-all", historyMode === 'timeline' ? "bg-white shadow-sm text-slate-800" : "text-slate-400 hover:text-slate-600")}
                >
                  Timeline
                </button>
                <button
                  onClick={() => setHistoryMode('address')}
                  className={cn("flex-1 py-2 rounded-lg text-xs font-bold uppercase transition-all", historyMode === 'address' ? "bg-white shadow-sm text-slate-800" : "text-slate-400 hover:text-slate-600")}
                >
                  Par Adresse
                </button>
              </div>

              {/* TIMELINE MODE */}
              {historyMode === 'timeline' && (
                historyTimeline.length > 0 ? historyTimeline.map((group, idx) => (
                  <div key={idx} className="space-y-3">
                    <div className="flex items-center gap-2 ml-2">
                      <Calendar size={14} className="text-primary-500" />
                      <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wide">{group.date}</h3>
                    </div>
                    <div className="bg-white p-5 rounded-[1.5rem] shadow-soft border border-slate-100">
                      <div className="flex flex-col gap-3 mb-4 border-b border-slate-50 pb-4">
                        <div className="flex items-center gap-3">
                          <div className="bg-primary-50 p-2 rounded-xl text-primary-600"><Building size={18} /></div>
                          <h4 className="font-bold text-slate-800">{group.address}</h4>
                          <span className="ml-auto text-xs font-bold bg-slate-100 text-slate-500 px-2 py-1 rounded-lg">{group.visits.length}</span>
                        </div>
                        {group.teams.size > 0 && (
                          <div className="flex flex-wrap gap-1.5 ml-11">
                            {Array.from(group.teams).map(t => (
                              <span key={t} className="text-[10px] font-bold text-slate-500 bg-slate-50 px-2 py-0.5 rounded-full border border-slate-100 flex items-center gap-1">
                                <User size={10} /> {t}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="space-y-2">
                        {group.visits.map(v => (
                          <div key={v.id} className="flex flex-col p-2 hover:bg-slate-50 rounded-lg transition-colors border-b last:border-0 border-slate-50">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <span className="font-bold text-sm min-w-[2rem] text-slate-400">#{v.door}</span>
                                <span className="text-sm font-medium text-slate-700 truncate max-w-[120px]">{v.resident}</span>
                              </div>
                              <span className={cn("text-[9px] font-black uppercase px-2 py-0.5 rounded-md", COLORS[v.color]?.bg || 'bg-slate-100', COLORS[v.color]?.text || 'text-slate-500')}>
                                {v.status === 'present' ? 'Visité' : 'Absent'}
                              </span>
                            </div>
                            {v.comment && (
                              <div className="ml-11 mt-1 flex gap-1.5 items-start">
                                <FileText size={10} className="text-slate-300 mt-0.5 shrink-0" />
                                <p className="text-[10px] text-slate-500 font-medium italic leading-tight line-clamp-2">{v.comment}</p>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )) : (
                  <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                    <Clock size={48} className="mb-4 opacity-20" />
                    <p className="font-medium">Aucun historique disponible</p>
                  </div>
                )
              )}

              {/* ADDRESS MODE */}
              {historyMode === 'address' && (
                historyByAddress.length > 0 ? historyByAddress.map((building, bIdx) => (
                  <div key={bIdx} className="bg-white rounded-[1.5rem] shadow-sm border border-slate-100 overflow-hidden">
                    <div className="p-4 bg-slate-50/50 flex items-center gap-3 font-bold text-slate-700 border-b border-slate-100">
                      <Building size={16} className="text-primary-500" />
                      <span>{building.address}</span>
                    </div>
                    <div>
                      {Object.values(building.apartments).sort((a, b) => a.door.localeCompare(b.door, undefined, { numeric: true })).map((apt, aIdx) => (
                        <div key={aIdx} className="border-b last:border-0 border-slate-50">
                          <div className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                            <div className="flex gap-3 items-center">
                              <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center font-bold text-xs">{apt.door}</div>
                              <span className="text-sm font-bold text-slate-800">{apt.resident}</span>
                            </div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase">{apt.visits.length} visites</span>
                          </div>
                          {/* Expanded visits for apt (always visible for now to simplify, or could be collapsible) */}
                          <div className="bg-slate-50/30 px-4 pb-4 space-y-2">
                            {apt.visits.map((v, vIdx) => (
                              <div key={vIdx} className="flex gap-3 text-xs pl-11 relative">
                                <div className="absolute left-6 top-0 bottom-0 w-px bg-slate-200"></div>
                                <div className="absolute left-[22px] top-1.5 w-1.5 h-1.5 rounded-full bg-slate-300"></div>
                                <div className="flex-1">
                                  <div className="flex justify-between">
                                    <span className="text-slate-400 font-medium">{new Date(v.timestamp).toLocaleDateString()}</span>
                                    <span className={cn("text-[9px] font-black uppercase", COLORS[v.color]?.text)}>{v.status === 'present' ? 'Visité' : 'Absent'}</span>
                                  </div>
                                  {v.comment && <p className="text-slate-500 italic text-[10px] mt-0.5">"{v.comment}"</p>}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )) : (
                  <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                    <Building size={48} className="mb-4 opacity-20" />
                    <p className="font-medium">Aucun bâtiment</p>
                  </div>
                )
              )}
            </motion.div>
          )}

          {/* VIEW: SEARCH */}
          {view === 'search' && (
            <motion.div
              key="search"
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="relative group">
                <Search className="absolute left-5 top-5 text-slate-400 group-focus-within:text-primary-500 transition-colors" size={20} />
                <input
                  autoFocus
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Rechercher une adresse..."
                  className="w-full p-5 pl-14 bg-white rounded-[1.5rem] shadow-soft font-medium text-lg border border-transparent focus:border-primary-100 outline-none focus:ring-4 focus:ring-primary-50 transition-all placeholder:text-slate-300"
                />
              </div>
              <div className="space-y-3">
                {buildings.filter(b => b.address.toLowerCase().includes(searchTerm.toLowerCase())).map(b => (
                  <motion.div
                    layout
                    key={b.id}
                    onClick={() => startSession(b)}
                    className="w-full bg-white p-5 rounded-[1.25rem] shadow-sm flex items-center justify-between border border-slate-100 cursor-pointer hover:border-primary-200 hover:shadow-md transition-all group active:scale-[0.99]"
                  >
                    <div className="flex items-center gap-4 font-bold text-slate-700">
                      <div className="p-2.5 bg-primary-50 text-primary-600 rounded-xl group-hover:bg-primary-500 group-hover:text-white transition-colors">
                        <Building size={20} />
                      </div>
                      <span>{b.address}</span>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-primary-50 group-hover:text-primary-600 transition-colors">
                      <ChevronRight size={18} className="text-slate-300 group-hover:text-primary-500" />
                    </div>
                  </motion.div>
                ))}

                {searchTerm.length > 2 && canEdit && (
                  <motion.button
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    onClick={handleAddBuilding}
                    className="w-full p-5 border-2 border-dashed border-primary-200 bg-primary-50/50 rounded-[1.5rem] text-primary-600 font-bold hover:bg-primary-50 transition-colors mt-4 active:scale-[0.99]"
                  >
                    + Créer "{searchTerm}"
                  </motion.button>
                )}
              </div>
            </motion.div>
          )}

          {/* VIEW: APARTMENTS */}
          {view === 'apartments' && (
            <motion.div
              key="apartments"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="space-y-6"
            >
              {canEdit && (
                <div className="glass p-5 rounded-[1.5rem] shadow-sm space-y-3">
                  <form onSubmit={async (e) => {
                    e.preventDefault();
                    if (!newAptData.door || !user) return;
                    await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'apartments'), {
                      buildingId: selectedBuilding.id, door: newAptData.door, resident: newAptData.resident || "Inconnu", lastVisit: null
                    });
                    setNewAptData({ door: '', resident: '' });
                  }} className="flex gap-3">
                    <input
                      placeholder="N°"
                      className="w-20 p-4 bg-white/80 rounded-2xl font-bold text-center outline-none focus:ring-2 focus:ring-primary-500/20 transition-all border border-transparent focus:border-primary-200 placeholder:text-slate-300"
                      value={newAptData.door}
                      onChange={e => setNewAptData({ ...newAptData, door: e.target.value })}
                    />
                    <input
                      placeholder="Nom du résident"
                      className="flex-1 p-4 bg-white/80 rounded-2xl font-bold outline-none focus:ring-2 focus:ring-primary-500/20 transition-all border border-transparent focus:border-primary-200 placeholder:text-slate-300"
                      value={newAptData.resident}
                      onChange={e => setNewAptData({ ...newAptData, resident: e.target.value })}
                    />
                    <button type="submit" className="w-14 bg-slate-900 text-white rounded-2xl flex items-center justify-center shadow-lg active:scale-90 transition-transform hover:bg-slate-800"><Plus size={24} /></button>
                  </form>
                </div>
              )}

              <div className="space-y-3">
                {apartments.filter(a => a.buildingId === selectedBuilding.id)
                  .sort((a, b) => a.door.localeCompare(b.door, undefined, { numeric: true }))
                  .map(a => {
                    const isToday = a.lastVisit && new Date(a.lastVisit).toDateString() === new Date().toDateString();
                    return (
                      <motion.div
                        layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                        key={a.id}
                        className={cn(
                          "p-5 rounded-[1.5rem] border shadow-sm transition-all duration-300",
                          isToday ? "bg-slate-50 border-slate-200 opacity-80" : "bg-white border-white hover:border-primary-200 hover:shadow-soft"
                        )}
                      >
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex items-start gap-4">
                            <div className={cn(
                              "w-12 h-12 rounded-2xl flex items-center justify-center font-black text-sm shadow-sm shrink-0",
                              isToday ? "bg-slate-200 text-slate-500" : "bg-gradient-to-br from-primary-500 to-indigo-600 text-white"
                            )}>
                              {a.door}
                            </div>
                            <div>
                              <h3 className="font-display font-bold text-base text-slate-800">{a.resident}</h3>
                              <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">Logement</p>
                              {a.lastVisit && (
                                <div className="text-[10px] text-slate-500 mt-1 space-y-0.5">
                                  <div className="flex items-center gap-1 font-medium">
                                    <Clock size={10} className="text-slate-400" />
                                    <span>{new Date(a.lastVisit).toLocaleDateString()}</span>
                                  </div>
                                  {a.lastComment && (
                                    <div className="flex items-start gap-1 italic opacity-80">
                                      <FileText size={10} className="text-slate-300 mt-0.5 shrink-0" />
                                      <span className="line-clamp-1">{a.lastComment}</span>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                          {isToday && (
                            <span className={cn(
                              "px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-wide border",
                              COLORS[a.lastColor]?.bg || COLORS.slate.bg,
                              COLORS[a.lastColor]?.text || COLORS.slate.text,
                              COLORS[a.lastColor]?.border || COLORS.slate.border
                            )}>
                              {a.lastStatus === 'present' ? 'Visité' : 'Absent'}
                            </span>
                          )}
                        </div>

                        {!isToday && canEdit && (
                          <div className="flex gap-3">
                            <button
                              onClick={() => { setSelectedApartment(a); submitVisit('absent', 'Absent (Rapide)', 'orange'); }}
                              className="flex-1 py-3 bg-orange-50 text-orange-600 rounded-xl font-bold text-xs uppercase tracking-wider border border-orange-100 hover:bg-orange-100 transition-colors active:scale-95"
                            >
                              Absent
                            </button>
                            <button
                              onClick={() => { setSelectedApartment(a); setView('visit_details'); }}
                              className="flex-1 py-3 bg-slate-900 text-white rounded-xl font-bold text-xs uppercase tracking-wider shadow-lg shadow-slate-900/10 active:scale-95 transition-all hover:bg-slate-800"
                            >
                              Visiter
                            </button>
                          </div>
                        )}
                        {!isToday && !canEdit && (
                          <button
                            onClick={() => { setSelectedApartment(a); setView('visit_details'); }} // Allow viewing details, but specific actions there will be blocked
                            className="w-full py-3 bg-slate-50 text-slate-500 rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-slate-100 transition-all flex items-center justify-center gap-2"
                          >
                            <Eye size={14} /> Voir détails
                          </button>
                        )}
                      </motion.div>
                    );
                  })}
              </div>
              <button onClick={closeSession} className="w-full p-6 text-slate-400 text-xs font-black uppercase tracking-widest text-center hover:text-red-500 transition-colors">Clôturer la mission</button>
            </motion.div>
          )}

          {/* VIEW: VISIT DETAILS */}
          {view === 'visit_details' && (
            <motion.div
              key="visit_details"
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-8"
            >
              <div className="bg-white p-8 rounded-[2.5rem] shadow-soft text-center border border-slate-100 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary-400 to-indigo-600"></div>
                <h2 className="font-display font-black text-2xl text-slate-800 mb-1">{selectedApartment?.resident}</h2>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Porte {selectedApartment?.door}</p>
                <div className="absolute -left-10 -bottom-10 w-32 h-32 bg-primary-50 rounded-full blur-2xl opacity-50"></div>
              </div>

              {canEdit && (
                <div className="space-y-4">
                  <SectionTitle>Réponse Rapide</SectionTitle>
                  <div className="grid grid-cols-2 gap-3">
                    {quickResponses.length > 0 ? quickResponses.map(qr => (
                      <button
                        key={qr.id}
                        onClick={() => handleQuickResponse(qr.label)}
                        className={cn(
                          "p-5 rounded-[1.5rem] border font-bold text-xs uppercase text-center transition-all active:scale-95 hover:shadow-md",
                          COLORS[qr.color]?.bg || COLORS.slate.bg,
                          COLORS[qr.color]?.text || COLORS.slate.text,
                          COLORS[qr.color]?.border || COLORS.slate.border
                        )}
                      >
                        {qr.label}
                      </button>
                    )) : (
                      <p className="col-span-2 text-center text-xs text-slate-400 italic py-6 bg-slate-50 rounded-2xl">Aucune réponse rapide configurée</p>
                    )}
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <SectionTitle>Observation</SectionTitle>
                <div className="bg-white p-2 rounded-[2rem] border border-slate-200 shadow-sm focus-within:ring-4 focus-within:ring-primary-50 focus-within:border-primary-200 transition-all">
                  <textarea
                    id="free-comment"
                    disabled={!canEdit}
                    value={currentComment}
                    onChange={(e) => setCurrentComment(e.target.value)}
                    placeholder={canEdit ? "Rédiger une observation..." : "Aucune observation"}
                    className="w-full p-5 h-32 bg-transparent border-none outline-none text-sm resize-none disabled:text-slate-400"
                  />
                </div>
                {canEdit && (
                  <button
                    onClick={() => submitVisit('present', null, 'blue')}
                    className="w-full bg-slate-900 text-white p-5 rounded-[1.5rem] font-bold shadow-xl shadow-slate-900/20 active:scale-95 transition-transform flex items-center justify-center gap-2 hover:bg-slate-800"
                  >
                    <Check size={20} />
                    Enregistrer
                  </button>
                )}
              </div>
            </motion.div>
          )}

          {/* VIEW: SETTINGS */}
          {view === 'settings' && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <section className="space-y-4">
                <SectionTitle>Compte</SectionTitle>
                <div className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-soft space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                      <User size={24} />
                    </div>
                    <div>
                      <p className="font-bold text-slate-800">{user.email || 'Anonyme'}</p>
                      <p className="text-xs text-slate-400 flex items-center gap-1">
                        <BadgeCheck size={12} className="text-emerald-500" />
                        Validé — <span className="uppercase font-bold">{userRole}</span>
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full py-4 bg-red-50 text-red-600 rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-red-100 transition-colors"
                  >
                    <LogOut size={18} />
                    Se déconnecter
                  </button>
                </div>
              </section>

              {isAdmin && (
                <section className="space-y-4">
                  <SectionTitle>Gestion Équipe (Invitations)</SectionTitle>
                  <div className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-soft space-y-4">
                    <div className="flex flex-col gap-3 relative bg-slate-50 p-3 rounded-2xl border border-slate-100">
                      <input
                        value={newMember.name}
                        onChange={e => setNewMember({ ...newMember, name: e.target.value })}
                        placeholder="Nom du membre..."
                        className="w-full bg-white p-3 rounded-xl text-sm font-bold outline-none border border-transparent focus:border-primary-200 focus:ring-2 focus:ring-primary-50 transition-all"
                      />
                      <input
                        value={newMember.email}
                        onChange={e => setNewMember({ ...newMember, email: e.target.value })}
                        placeholder="Email (pour l'invitation)..."
                        className="w-full bg-white p-3 rounded-xl text-sm font-bold outline-none border border-transparent focus:border-primary-200 focus:ring-2 focus:ring-primary-50 transition-all"
                      />
                      <div className="flex gap-2">
                        {['admin', 'editor', 'viewer'].map(role => (
                          <button
                            key={role}
                            onClick={() => setNewMember({ ...newMember, role: role })}
                            className={cn(
                              "flex-1 py-2 rounded-lg text-xs font-bold uppercase transition-all border",
                              newMember.role === role ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-500 border-slate-200 hover:border-slate-300"
                            )}
                          >
                            {role === 'admin' ? 'Admin' : role === 'editor' ? 'Éditeur' : 'Lecteur'}
                          </button>
                        ))}
                      </div>
                      <button
                        onClick={handleAddMember}
                        className="w-full py-3 bg-slate-900 text-white rounded-xl shadow-md active:scale-95 transition-transform flex items-center justify-center gap-2 hover:bg-slate-800 font-bold text-xs uppercase"
                      >
                        <Plus size={16} /> Envoyer l'invitation
                      </button>
                    </div>
                    <div className="space-y-2">
                      {teamMembers.map(m => (
                        <div key={m.id} className="flex justify-between items-center p-3 pl-4 bg-slate-50 rounded-xl hover:bg-white hover:shadow-sm transition-all border border-transparent hover:border-slate-100 group">
                          <div>
                            <div className="text-sm font-bold text-slate-700">{m.name}</div>
                            <div className="text-[10px] text-slate-400 font-medium flex gap-2 items-center">
                              {m.email}
                              <span className="bg-slate-200 px-1.5 rounded text-slate-600 uppercase text-[9px] font-bold">{m.role || 'viewer'}</span>
                            </div>
                          </div>
                          <button onClick={async () => await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'team', m.id))} className="w-8 h-8 flex items-center justify-center text-slate-300 hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              )}

              {isAdmin && (
                <section className="space-y-4">
                  <SectionTitle>Configuration Réponses</SectionTitle>
                  <div className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-soft space-y-4">
                    <div className="space-y-3">
                      <input
                        value={newResponse.label} onChange={e => setNewResponse({ ...newResponse, label: e.target.value })}
                        placeholder="Label (ex: Refusé)"
                        className="w-full bg-slate-50 p-4 rounded-xl text-sm font-bold outline-none border border-transparent focus:bg-white focus:border-primary-200 focus:ring-2 focus:ring-primary-50 transition-all"
                      />
                      <div className="flex gap-2 justify-center py-2">
                        {Object.keys(COLORS).map(c => (
                          <button
                            key={c}
                            onClick={() => setNewResponse({ ...newResponse, color: c })}
                            className={cn(
                              "w-10 h-10 rounded-full border-4 transition-all hover:scale-110",
                              COLORS[c].preview,
                              newResponse.color === c ? 'border-slate-800 scale-110 shadow-md ring-2 ring-offset-2 ring-slate-200' : 'border-slate-50'
                            )}
                          />
                        ))}
                      </div>
                      <button onClick={async () => { if (newResponse.label) { await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'responses'), newResponse); setNewResponse({ label: '', color: 'blue', type: 'present' }); } }} className="w-full p-4 bg-emerald-600 text-white rounded-xl font-bold text-xs uppercase shadow-lg shadow-emerald-600/20 active:scale-95 transition-all">Ajouter</button>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-2">
                      {quickResponses.map(r => (
                        <div key={r.id} className={cn("flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-full border", COLORS[r.color]?.bg, COLORS[r.color]?.border)}>
                          <span className={cn("text-[10px] font-black uppercase", COLORS[r.color]?.text)}>{r.label}</span>
                          <button onClick={async () => await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'responses', r.id))} className="p-1 hover:bg-black/5 rounded-full"><Trash2 size={12} className={COLORS[r.color]?.text} /></button>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* QUICK MENU OVERLAY */}
      <AnimatePresence>
        {showQuickMenu && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowQuickMenu(false)}
              className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40"
            />
            <motion.div
              initial={{ opacity: 0, y: 50, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 50, scale: 0.9 }}
              className="fixed bottom-24 left-1/2 -translate-x-1/2 w-48 bg-white p-2 rounded-[2rem] shadow-2xl z-50 flex flex-col gap-1 border border-slate-50"
            >
              {canEdit && (
                <button
                  onClick={() => navigateTo('search')}
                  className="p-4 rounded-[1.5rem] bg-indigo-50 text-indigo-600 font-bold text-sm flex items-center justify-between group hover:bg-indigo-500 hover:text-white transition-colors"
                >
                  <span>Nouvelle</span>
                  <Plus size={18} />
                </button>
              )}
              {view !== 'start' && (
                <button
                  onClick={() => navigateTo('start')}
                  className="p-4 rounded-[1.5rem] bg-slate-50 text-slate-600 font-bold text-sm flex items-center justify-between hover:bg-slate-100"
                >
                  <span>Accueil</span>
                  <Home size={18} />
                </button>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* NAV BAR */}
      <nav className="fixed bottom-0 left-0 right-0 glass border-t border-white/50 p-4 pb-8 flex justify-around items-center max-w-md mx-auto rounded-t-[2.5rem] shadow-[0_-10px_40px_-5px_rgba(0,0,0,0.1)] z-40 backdrop-blur-xl bg-white/90">
        <NavButton active={view === 'start'} onClick={() => setView('start')} icon={Home} label="Accueil" />

        <button
          onClick={() => setShowQuickMenu(!showQuickMenu)}
          className={cn(
            "w-16 h-16 bg-slate-900 text-white rounded-[1.5rem] flex items-center justify-center -mt-12 shadow-2xl shadow-slate-900/40 active:scale-90 transition-all border-4 border-slate-50 relative z-50 group",
            showQuickMenu ? "rotate-45" : ""
          )}
        >
          <Plus size={32} className="group-hover:scale-110 transition-transform duration-300" />
        </button>

        <NavButton active={view === 'history'} onClick={() => setView('history')} icon={HistoryIcon} label="Hist." />
      </nav>
    </div>
  );
}

// Helper Components
function SectionTitle({ children }) {
  return <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-4 mb-2">{children}</h3>;
}

function NavButton({ active, onClick, icon: Icon, label }) {
  return (
    <button onClick={onClick} className={cn("flex flex-col items-center gap-1.5 transition-all px-4 py-2 rounded-2xl w-16", active ? "text-primary-600 bg-primary-50" : "text-slate-400 hover:text-slate-600")}>
      <Icon size={24} strokeWidth={active ? 2.5 : 2} />
      <span className="text-[9px] font-black uppercase tracking-tight">{label}</span>
    </button>
  );
}
