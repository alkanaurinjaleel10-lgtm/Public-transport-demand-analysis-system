import React, { useState, useEffect } from 'react';
import { 
  Bus, 
  Train, 
  User, 
  ShieldCheck, 
  Search, 
  Plus, 
  LogOut, 
  Calendar, 
  MapPin, 
  Clock, 
  IndianRupee,
  Database,
  Trash2,
  ArrowRightLeft,
  Navigation,
  Info,
  CheckCircle2,
  CreditCard,
  Smartphone,
  Ticket,
  Map,
  ChevronRight,
  ShieldAlert,
  Milestone,
  MapPinned,
  Building2,
  Edit3
} from 'lucide-react';

// --- INITIAL DATA CONSTANTS ---
const INITIAL_LOCATIONS = [
  "Thiruvananthapuram", "Kollam", "Alappuzha", "Kottayam", "Ernakulam", "Thrissur", "Palakkad", "Kozhikode", "Kannur",
  "Kayamkulam", "Haripad", "Ambalappuzha", "Cherthala", "Aluva", "Angamaly", "Guruvayur", "Shoranur",
  "New Delhi", "Mumbai", "Bangalore", "Chennai", "Mangalore", "Kasaragod"
];

const COACH_TYPES = [
  { id: 'SL', name: 'Sleeper', multiplier: 1, icon: '🛏️' },
  { id: '3A', name: '3 Tier AC', multiplier: 2.2, icon: '❄️' },
  { id: '2A', name: '2 Tier AC', multiplier: 3.5, icon: '💎' },
  { id: '1A', name: 'First AC', multiplier: 5.2, icon: '👑' },
];

const INITIAL_TRANSPORTS = [];
const INITIAL_ROUTES = [];

const App = () => {
  // State Management
  const [view, setView] = useState('login'); 
  const [role, setRole] = useState(null); 
  const [userQuery, setUserQuery] = useState({ type: 'bus', from: '', to: '', date: new Date().toISOString().split('T')[0] });
  
  // DBMS Tables
  const [locations, setLocations] = useState(INITIAL_LOCATIONS);
  const [transports, setTransports] = useState(INITIAL_TRANSPORTS);
  const [routes, setRoutes] = useState(INITIAL_ROUTES);
  const [searchResults, setSearchResults] = useState([]);
  
  // Booking Flow
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [bookingStep, setBookingStep] = useState('selection'); 
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [selectedCoach, setSelectedCoach] = useState(COACH_TYPES[0]);
  const [paymentMethod, setPaymentMethod] = useState('upi');

  // UI Suggestions
  const [fromSuggestions, setFromSuggestions] = useState([]);
  const [toSuggestions, setToSuggestions] = useState([]);
  const [showFromList, setShowFromList] = useState(false);
  const [showToList, setShowToList] = useState(false);

  // Admin Forms
  const [newStation, setNewStation] = useState('');
  const [newTransport, setNewTransport] = useState({ type: 'bus', name: '', number: '' });
  const [newRoute, setNewRoute] = useState({ transportId: '', source: '', destination: '', stops: '', departure: '', arrival: '', fare: '', seats: '', date: '' });
  const [editingRouteId, setEditingRouteId] = useState(null);

  useEffect(() => {
    const handleClickOutside = () => { setShowFromList(false); setShowToList(false); };
    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, []);

  // --- LOGIC ---

  const handleLogin = (e) => { e.preventDefault(); setView('role-select'); };
  const handleRoleSelect = (selectedRole) => { setRole(selectedRole); setView(selectedRole === 'admin' ? 'admin-home' : 'user-home'); };

  const filterFrom = (val) => {
    setUserQuery({...userQuery, from: val});
    setFromSuggestions(val ? locations.filter(l => l.toLowerCase().includes(val.toLowerCase())) : []);
    setShowFromList(!!val);
  };

  const filterTo = (val) => {
    setUserQuery({...userQuery, to: val});
    setToSuggestions(val ? locations.filter(l => l.toLowerCase().includes(val.toLowerCase())) : []);
    setShowToList(!!val);
  };

  const handleSearch = () => {
    const filtered = routes.filter(route => {
      const transport = transports.find(t => t.id === route.transportId);
      if (!transport) return false;
      const matchesType = transport.type === userQuery.type;
      const fullPath = [route.source, ...route.stops, route.destination].map(s => s.toLowerCase());
      const fromIdx = fullPath.indexOf(userQuery.from.toLowerCase());
      const toIdx = fullPath.indexOf(userQuery.to.toLowerCase());
      return matchesType && fromIdx !== -1 && toIdx !== -1 && fromIdx < toIdx;
    });

    setSearchResults(filtered.sort((a, b) => a.departure.localeCompare(b.departure)));
    setView('search-results');
  };

  const startBooking = (route) => {
    setSelectedBooking(route);
    const transport = transports.find(t => t.id === route.transportId);
    if (transport && transport.type === 'train') {
      setBookingStep('coach');
    } else {
      setBookingStep('seats');
    }
    setSelectedSeats([]);
  };

  const toggleSeat = (id) => {
    if (selectedSeats.includes(id)) {
      setSelectedSeats(selectedSeats.filter(s => s !== id));
    } else {
      if (selectedSeats.length < 6) setSelectedSeats([...selectedSeats, id]);
    }
  };

  const calculateFinalFare = () => {
    const base = selectedBooking ? selectedBooking.fare : 0;
    const multiplier = selectedCoach ? selectedCoach.multiplier : 1;
    const count = selectedSeats.length || 1;
    return Math.floor(base * multiplier * count);
  };

  // --- ACTIONS ---

  const addStation = () => {
    if (newStation && !locations.includes(newStation)) {
      setLocations([...locations, newStation]);
      setNewStation('');
    }
  };

  const removeStation = (locToRemove) => {
    setLocations(locations.filter(loc => loc !== locToRemove));
  };

  const addTransport = () => {
    const id = transports.length + 1;
    setTransports([...transports, { ...newTransport, id, status: 'Active' }]);
    setNewTransport({ type: 'bus', name: '', number: '' });
  };

  const removeTransport = (id) => {
    setTransports(transports.filter(t => t.id !== id));
    setRoutes(routes.filter(r => r.transportId !== id)); // Clean up routes associated with this transport
  };

  const saveRoute = () => {
    const stopsArray = newRoute.stops ? newRoute.stops.split(',').map(s => s.trim()) : [];
    
    if (editingRouteId) {
      // Update existing
      setRoutes(routes.map(r => r.id === editingRouteId ? { ...newRoute, id: editingRouteId, stops: stopsArray, transportId: parseInt(newRoute.transportId) } : r));
      setEditingRouteId(null);
    } else {
      // Add new
      const id = routes.length > 0 ? Math.max(...routes.map(r => r.id)) + 1 : 1;
      setRoutes([...routes, { ...newRoute, id, stops: stopsArray, transportId: parseInt(newRoute.transportId) }]);
    }
    
    setNewRoute({ transportId: '', source: '', destination: '', stops: '', departure: '', arrival: '', fare: '', seats: '', date: '' });
  };

  const handleEditRoute = (route) => {
    setEditingRouteId(route.id);
    setNewRoute({
      transportId: route.transportId.toString(),
      source: route.source,
      destination: route.destination,
      stops: route.stops.join(', '),
      departure: route.departure,
      arrival: route.arrival,
      fare: route.fare,
      seats: route.seats,
      date: route.date
    });
    // Scroll to form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteRoute = (id) => {
    setRoutes(routes.filter(r => r.id !== id));
  };

  const Navbar = () => (
    <nav className="bg-red-600 text-white p-4 shadow-xl flex justify-between items-center sticky top-0 z-50">
      <div className="flex items-center gap-3 cursor-pointer" onClick={() => { setView(role === 'admin' ? 'admin-home' : 'user-home'); setBookingStep('selection'); }}>
        <div className="bg-white p-1 rounded-lg shadow-sm">
          <Bus size={24} className="text-red-600" />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tighter italic leading-none uppercase">BAAH POVAM</h1>
          <p className="text-[9px] font-bold tracking-widest uppercase opacity-90">The Ultimate Travel Partner</p>
        </div>
      </div>
      <div className="flex gap-4 items-center">
        <button onClick={() => setView('db-view')} className="flex items-center gap-1 hover:text-red-200 transition text-[10px] font-black bg-red-700/40 px-3 py-2 rounded-xl border border-red-500/30 uppercase">
          <Database size={14} /> DB Relations
        </button>
        <button onClick={() => setView('login')} className="bg-white text-red-600 px-5 py-2 rounded-full font-black text-xs hover:bg-red-50 transition shadow-lg uppercase">
          Logout
        </button>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      
      {/* LOGIN */}
      {view === 'login' && (
        <div className="h-screen flex items-center justify-center bg-gradient-to-br from-red-600 via-red-500 to-red-900">
          <div className="bg-white p-12 rounded-[3.5rem] shadow-2xl w-full max-w-md">
            <div className="text-center mb-10">
              <div className="bg-red-50 w-24 h-24 rounded-[2rem] flex items-center justify-center mx-auto mb-6 rotate-3 shadow-xl border-2 border-red-100">
                <Bus className="text-red-600" size={48} />
              </div>
              <h2 className="text-5xl font-black text-slate-800 italic tracking-tighter leading-none">BAAH POVAM</h2>
              <p className="text-red-500 font-black text-[10px] tracking-[0.4em] mt-4 uppercase italic">The Ultimate Travel Partner</p>
            </div>
            <form onSubmit={handleLogin} className="space-y-6">
              <input type="text" required className="w-full px-6 py-5 rounded-2xl border-2 border-slate-100 bg-slate-50 focus:ring-4 focus:ring-red-100 outline-none font-bold text-center" placeholder="USERNAME" />
              <input type="password" required className="w-full px-6 py-5 rounded-2xl border-2 border-slate-100 bg-slate-50 focus:ring-4 focus:ring-red-100 outline-none font-bold text-center" placeholder="PASSWORD" />
              <button type="submit" className="w-full bg-red-600 text-white py-5 rounded-2xl font-black text-xl hover:bg-red-700 shadow-2xl transition-all uppercase tracking-widest italic">Login</button>
            </form>
          </div>
        </div>
      )}

      {/* ROLE SELECT */}
      {view === 'role-select' && (
        <div className="h-screen flex items-center justify-center bg-slate-50 px-4">
          <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-10">
            <div onClick={() => handleRoleSelect('user')} className="bg-white p-14 rounded-[4rem] shadow-2xl hover:shadow-red-200/50 cursor-pointer transform hover:-translate-y-3 transition-all border-b-[16px] border-red-500 text-center group">
              <div className="w-32 h-32 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-10 shadow-inner group-hover:scale-110 transition-transform">
                <User size={80} className="text-red-500" />
              </div>
              <h3 className="text-4xl font-black mb-4 italic tracking-tight uppercase">Traveller</h3>
              <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Search, Book, and Go</p>
            </div>
            <div onClick={() => handleRoleSelect('admin')} className="bg-white p-14 rounded-[4rem] shadow-2xl hover:shadow-slate-300/50 cursor-pointer transform hover:-translate-y-3 transition-all border-b-[16px] border-slate-900 text-center group">
              <div className="w-32 h-32 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-10 shadow-inner group-hover:scale-110 transition-transform">
                <ShieldCheck size={80} className="text-slate-800" />
              </div>
              <h3 className="text-4xl font-black mb-4 italic tracking-tight uppercase">Admin</h3>
              <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Database Control Center</p>
            </div>
          </div>
        </div>
      )}

      {/* USER DASHBOARD */}
      {view === 'user-home' && (
        <>
          <Navbar />
          <div className="max-w-6xl mx-auto px-4 py-20">
            <div className="bg-white rounded-[4rem] shadow-2xl p-14 border border-slate-100 relative overflow-hidden">
              <h2 className="text-4xl font-black mb-12 flex items-center gap-5 italic tracking-tighter uppercase leading-none">
                <Search className="text-red-600" size={40} /> Search for Trips
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 mb-3 block">Service</label>
                  <div className="flex bg-slate-100 p-2 rounded-[1.5rem] border border-slate-200">
                    <button onClick={() => setUserQuery({...userQuery, type: 'bus'})} className={`flex-1 flex items-center justify-center gap-3 py-4 rounded-2xl transition-all ${userQuery.type === 'bus' ? 'bg-white shadow-xl text-red-600 font-black' : 'text-slate-400 font-bold'}`}>
                      <Bus size={20} /> BUS
                    </button>
                    <button onClick={() => setUserQuery({...userQuery, type: 'train'})} className={`flex-1 flex items-center justify-center gap-3 py-4 rounded-2xl transition-all ${userQuery.type === 'train' ? 'bg-white shadow-xl text-blue-600 font-black' : 'text-slate-400 font-bold'}`}>
                      <Train size={20} /> TRAIN
                    </button>
                  </div>
                </div>

                <div className="relative" onClick={(e) => e.stopPropagation()}>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 mb-3 block">From</label>
                  <div className="relative">
                    <MapPin className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                    <input type="text" value={userQuery.from} onChange={(e) => filterFrom(e.target.value)} className="w-full pl-14 pr-6 py-5 border-2 border-slate-100 bg-slate-50 rounded-3xl focus:ring-8 focus:ring-red-50 outline-none font-black" placeholder="Source City" />
                  </div>
                  {showFromList && (
                    <div className="absolute z-50 w-full mt-3 bg-white border border-slate-100 rounded-[2rem] shadow-2xl max-h-64 overflow-y-auto">
                      {fromSuggestions.map(loc => <div key={loc} onClick={() => {setUserQuery({...userQuery, from: loc}); setShowFromList(false);}} className="px-8 py-5 hover:bg-red-50 cursor-pointer text-sm font-black border-b border-slate-50 flex items-center gap-3 tracking-tighter"><Navigation size={14} className="text-slate-300" /> {loc}</div>)}
                    </div>
                  )}
                </div>

                <div className="relative" onClick={(e) => e.stopPropagation()}>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 mb-3 block">To</label>
                  <div className="relative">
                    <MapPin className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                    <input type="text" value={userQuery.to} onChange={(e) => filterTo(e.target.value)} className="w-full pl-14 pr-6 py-5 border-2 border-slate-100 bg-slate-50 rounded-3xl focus:ring-8 focus:ring-red-50 outline-none font-black" placeholder="Destination" />
                  </div>
                  {showToList && (
                    <div className="absolute z-50 w-full mt-3 bg-white border border-slate-100 rounded-[2rem] shadow-2xl max-h-64 overflow-y-auto">
                      {toSuggestions.map(loc => <div key={loc} onClick={() => {setUserQuery({...userQuery, to: loc}); setShowToList(false);}} className="px-8 py-5 hover:bg-red-50 cursor-pointer text-sm font-black border-b border-slate-50 flex items-center gap-3 tracking-tighter"><Navigation size={14} className="text-slate-300" /> {loc}</div>)}
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 mb-3 block">Date</label>
                  <input type="date" value={userQuery.date} onChange={(e) => setUserQuery({...userQuery, date: e.target.value})} className="w-full px-8 py-5 border-2 border-slate-100 bg-slate-50 rounded-3xl focus:ring-8 focus:ring-red-50 font-black outline-none" />
                </div>
              </div>

              <button onClick={handleSearch} className="mt-14 w-full bg-red-600 text-white py-8 rounded-[2rem] font-black text-3xl hover:bg-red-700 shadow-2xl shadow-red-100 transition-all uppercase tracking-[0.2em] italic">
                Check Availability
              </button>
            </div>
            
            {transports.length === 0 && (
              <div className="mt-12 bg-blue-50 border-4 border-dashed border-blue-200 p-12 rounded-[4rem] text-center">
                 <Database size={48} className="text-blue-400 mx-auto mb-4" />
                 <h3 className="text-2xl font-black text-blue-800 italic uppercase">Database is Empty</h3>
                 <p className="text-blue-600 font-bold max-w-md mx-auto mt-2">Switch to the <span className="underline italic">Admin Module</span> to manually add Stations, Vehicles, and Routes to your project database.</p>
              </div>
            )}
          </div>
        </>
      )}

      {/* SEARCH RESULTS */}
      {view === 'search-results' && (
        <>
          <Navbar />
          <div className="max-w-6xl mx-auto px-4 py-16">
            {bookingStep === 'selection' && (
              <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
                <div className="flex flex-col md:flex-row justify-between items-center md:items-end mb-14 pb-10 border-b-4 border-slate-100 gap-6">
                  <div>
                    <h2 className="text-5xl font-black text-slate-800 tracking-tighter italic uppercase leading-none">{userQuery.from} <span className="text-red-500">→</span> {userQuery.to}</h2>
                    <p className="text-slate-400 font-black uppercase tracking-[0.3em] text-xs mt-4">{searchResults.length} manual entries found</p>
                  </div>
                  <button onClick={() => setView('user-home')} className="px-10 py-4 bg-white border-4 border-slate-100 text-slate-400 font-black rounded-3xl hover:border-red-600 hover:text-red-600 transition-all uppercase italic text-sm shadow-md">Modify Search</button>
                </div>

                <div className="space-y-10">
                  {searchResults.length === 0 ? (
                    <div className="text-center py-20">
                       <Search size={64} className="text-slate-200 mx-auto mb-4" />
                       <h4 className="text-2xl font-black text-slate-300 uppercase italic">No matching routes in database</h4>
                    </div>
                  ) : (
                    searchResults.map((result, idx) => {
                      const transport = transports.find(t => t.id === result.transportId);
                      const fullRoute = [result.source, ...result.stops, result.destination];
                      return (
                        <div key={idx} className="bg-white rounded-[3.5rem] shadow-xl border-2 border-slate-50 hover:border-red-300 transition-all group overflow-hidden">
                          <div className="p-10 flex flex-col md:flex-row gap-10 items-center">
                            <div className="flex-1 flex flex-col md:flex-row gap-10 w-full items-center">
                               <div className="w-full md:w-64">
                                  <div className="flex items-center gap-4 mb-3">
                                    <div className={`p-4 rounded-2xl ${transport.type === 'bus' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'}`}>
                                      {transport.type === 'bus' ? <Bus size={32} /> : <Train size={32} />}
                                    </div>
                                    <div>
                                      <span className="font-black text-2xl text-slate-800 uppercase italic tracking-tighter block leading-none">{transport.name}</span>
                                      <span className="text-[10px] font-black text-slate-400 tracking-widest mt-1 inline-block uppercase">#{transport.number}</span>
                                    </div>
                                  </div>
                               </div>

                               <div className="flex-1 flex justify-between items-center w-full px-10 border-x-4 border-slate-50/50">
                                  <div className="text-center">
                                    <p className="text-4xl font-black text-slate-800 leading-none">{result.departure}</p>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-3">BOARDING</p>
                                  </div>
                                  <div className="flex-1 px-10 flex flex-col items-center">
                                    <div className="w-full h-1 bg-slate-100 rounded-full relative">
                                      <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-white px-4 border-2 border-slate-100 rounded-full p-2 shadow-sm">
                                        <Clock size={18} className="text-red-500" />
                                      </div>
                                    </div>
                                  </div>
                                  <div className="text-center">
                                    <p className="text-4xl font-black text-slate-800 leading-none">{result.arrival}</p>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-3">DROPPING</p>
                                  </div>
                               </div>
                            </div>

                            <div className="w-full md:w-80 flex flex-col items-end gap-5">
                               <div className="text-right">
                                  <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">DBMS PRICE</p>
                                  <p className="text-5xl font-black text-slate-800 flex items-center justify-end tracking-tighter italic">
                                    <IndianRupee size={36} />{result.fare}
                                  </p>
                               </div>
                               <button onClick={() => startBooking(result)} className="w-full bg-slate-900 text-white py-5 rounded-[1.8rem] font-black text-xl hover:bg-red-600 transition-all uppercase tracking-widest italic group-hover:scale-105 shadow-xl">
                                 Reserve
                               </button>
                            </div>
                          </div>
                          
                          <div className="bg-slate-50 px-10 py-6 border-t-2 border-slate-100 flex items-center gap-6 overflow-x-auto whitespace-nowrap scrollbar-hide">
                             <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] shrink-0">
                               <MapPinned size={16} className="text-red-600" /> FULL ROUTE PATH:
                             </div>
                             <div className="flex items-center gap-4">
                               {fullRoute.map((stop, i) => {
                                 const isMatch = stop.toLowerCase() === userQuery.from.toLowerCase() || stop.toLowerCase() === userQuery.to.toLowerCase();
                                 return (
                                   <React.Fragment key={i}>
                                      <span className={`text-[11px] font-black uppercase italic ${isMatch ? 'text-red-600 scale-110' : 'text-slate-400'}`}>
                                        {stop}
                                      </span>
                                      {i < fullRoute.length - 1 && <ChevronRight size={14} className="text-slate-200" />}
                                   </React.Fragment>
                                 );
                               })}
                             </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* SEAT/COACH STEPS (Keeping functionality) */}
            {bookingStep === 'coach' && (
              <div className="max-w-4xl mx-auto animate-in zoom-in duration-500 text-center">
                <h3 className="text-4xl font-black mb-10 uppercase italic tracking-tighter">Select Class</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {COACH_TYPES.map(coach => (
                      <div key={coach.id} onClick={() => setSelectedCoach(coach)} className={`p-10 rounded-[2.5rem] border-4 cursor-pointer transition-all flex items-center justify-between group ${selectedCoach.id === coach.id ? 'bg-red-600 border-red-800 text-white shadow-xl scale-105' : 'bg-slate-50 border-transparent grayscale hover:grayscale-0 hover:bg-white hover:border-slate-200'}`}>
                         <div className="flex items-center gap-6 text-left">
                            <div className="text-4xl">{coach.icon}</div>
                            <div>
                               <p className="text-2xl font-black uppercase italic leading-none">{coach.name}</p>
                               <p className={`text-[10px] font-bold uppercase tracking-widest mt-2 opacity-60`}>Tier: {coach.id}</p>
                            </div>
                         </div>
                      </div>
                    ))}
                </div>
                <button onClick={() => setBookingStep('seats')} className="w-full bg-slate-900 text-white py-8 rounded-[2rem] font-black text-xl hover:bg-black transition-all mt-14 uppercase tracking-widest italic shadow-xl">Confirm Class</button>
              </div>
            )}

            {bookingStep === 'seats' && (
               <div className="max-w-5xl mx-auto bg-white p-16 rounded-[4rem] shadow-2xl border-2 border-slate-50 animate-in zoom-in duration-300 flex flex-col items-center">
                  <h3 className="text-4xl font-black mb-10 uppercase italic tracking-tighter">Choose your seats</h3>
                  <div className="bg-slate-100 p-10 rounded-[3rem] grid grid-cols-4 gap-4 w-full max-w-sm mb-12">
                     {Array.from({ length: 28 }).map((_, i) => (
                        <div key={i} onClick={() => toggleSeat(`S${i+1}`)} className={`w-12 h-12 rounded-xl flex items-center justify-center cursor-pointer border-2 font-black text-xs ${selectedSeats.includes(`S${i+1}`) ? 'bg-red-600 border-red-800 text-white scale-110 shadow-lg' : 'bg-white border-slate-300 hover:border-red-400'}`}>
                           {i+1}
                        </div>
                     ))}
                  </div>
                  <div className="w-full border-t pt-10 flex justify-between items-center">
                     <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Bill</p>
                        <p className="text-5xl font-black text-slate-800 italic leading-none mt-2"><IndianRupee size={32} />{calculateFinalFare()}</p>
                     </div>
                     <button onClick={() => setBookingStep('confirm')} disabled={selectedSeats.length === 0} className="px-12 py-6 bg-red-600 text-white rounded-3xl font-black text-xl shadow-xl hover:bg-red-700 disabled:opacity-30 uppercase italic">Review Details</button>
                  </div>
               </div>
            )}

            {bookingStep === 'confirm' && (
               <div className="max-w-2xl mx-auto bg-white p-16 rounded-[5rem] shadow-2xl border-4 border-red-50 text-center animate-in slide-in-from-bottom-12 duration-500">
                  <h3 className="text-4xl font-black mb-10 uppercase italic tracking-tighter">Review Booking</h3>
                  <div className="bg-slate-900 text-white p-14 rounded-[4rem] mb-12 text-left shadow-2xl">
                     <div className="flex justify-between items-start mb-12">
                        <div>
                           <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">ENTITY</p>
                           <h4 className="text-3xl font-black italic uppercase text-white leading-none">{transports.find(t => t.id === selectedBooking.transportId).name}</h4>
                        </div>
                        <div className="text-right">
                           <span className="bg-red-600 px-6 py-2 rounded-2xl font-black italic shadow-lg uppercase text-sm">{selectedCoach.name}</span>
                        </div>
                     </div>
                     <div className="flex justify-between py-10 border-y border-white/10">
                        <div><p className="text-[10px] font-black text-slate-500 uppercase mb-2">FROM</p><p className="text-2xl font-black text-white italic tracking-tighter uppercase">{userQuery.from}</p></div>
                        <div><p className="text-[10px] font-black text-slate-500 uppercase mb-2">TO</p><p className="text-2xl font-black text-white italic tracking-tighter uppercase">{userQuery.to}</p></div>
                     </div>
                     <div className="flex justify-between items-end mt-12">
                        <p className="text-6xl font-black text-yellow-400 italic leading-none flex items-center tracking-tighter"><IndianRupee size={36} />{calculateFinalFare()}</p>
                        <div className="text-right"><p className="text-[10px] font-black text-slate-500 uppercase mb-2">SEATS</p><p className="text-xl font-black text-white italic tracking-widest">{selectedSeats.join(', ')}</p></div>
                     </div>
                  </div>
                  <button onClick={() => setBookingStep('payment')} className="w-full bg-red-600 text-white py-7 rounded-[2.5rem] font-black text-2xl hover:bg-red-700 shadow-xl transition-all uppercase italic tracking-widest">Confirm & Pay</button>
               </div>
            )}

            {bookingStep === 'payment' && (
              <div className="max-w-xl mx-auto bg-white p-16 rounded-[4.5rem] shadow-2xl border-2 border-slate-50 text-center animate-in zoom-in duration-300">
                <h3 className="text-4xl font-black mb-12 uppercase italic tracking-tighter">Secure Payment</h3>
                <div className="space-y-4 mb-14">
                  <div onClick={() => setPaymentMethod('upi')} className={`p-10 rounded-[3rem] border-4 flex items-center gap-8 cursor-pointer transition-all ${paymentMethod === 'upi' ? 'bg-red-50 border-red-500 shadow-xl scale-105' : 'bg-slate-50 border-transparent grayscale hover:grayscale-0'}`}>
                     <Smartphone className="text-red-600" size={40} />
                     <div className="text-left flex-1 font-black uppercase text-xl italic leading-none">UPI / GPAY</div>
                     {paymentMethod === 'upi' && <CheckCircle2 className="text-red-500" size={32} />}
                  </div>
                  <div onClick={() => setPaymentMethod('card')} className={`p-10 rounded-[3rem] border-4 flex items-center gap-8 cursor-pointer transition-all ${paymentMethod === 'card' ? 'bg-red-50 border-red-500 shadow-xl scale-105' : 'bg-slate-50 border-transparent grayscale hover:grayscale-0'}`}>
                     <CreditCard className="text-blue-600" size={40} />
                     <div className="text-left flex-1 font-black uppercase text-xl italic leading-none">DEBIT / CREDIT CARD</div>
                     {paymentMethod === 'card' && <CheckCircle2 className="text-red-500" size={32} />}
                  </div>
                </div>
                <button onClick={() => setBookingStep('success')} className="w-full bg-slate-900 text-white py-9 rounded-[2.5rem] font-black text-2xl hover:bg-black shadow-2xl transition-all uppercase tracking-widest italic">PAY NOW ₹{calculateFinalFare()}</button>
              </div>
            )}

            {bookingStep === 'success' && (
              <div className="max-w-2xl mx-auto text-center animate-in zoom-in duration-700">
                <div className="bg-white p-20 rounded-[6rem] shadow-2xl border-4 border-slate-50 text-center relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-6 bg-green-500 shadow-md"></div>
                  <div className="bg-green-50 w-36 h-36 rounded-full flex items-center justify-center mx-auto mb-10 text-green-600 shadow-inner border-4 border-green-200">
                    <CheckCircle2 size={90} />
                  </div>
                  <h3 className="text-5xl font-black text-slate-800 uppercase italic tracking-tighter mb-4">Confirmed!</h3>
                  <p className="text-slate-400 font-black uppercase tracking-widest text-[10px] mb-14">Ticket Generated Successfully</p>
                  
                  <div className="bg-slate-50 border-4 border-dashed border-slate-200 rounded-[4rem] p-12 text-left mb-14 relative shadow-inner">
                     <div className="flex justify-between items-start mb-10">
                        <div>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">REFERENCE</p>
                          <p className="text-2xl font-mono font-black text-red-600 uppercase tracking-tighter">BP-#{Math.floor(Math.random()*90000 + 10000)}</p>
                        </div>
                        <div className="text-right">
                           <p className="text-[10px] font-black text-slate-400 uppercase mb-2">CATEGORY</p>
                           <p className="text-2xl font-black uppercase italic text-slate-800">{selectedCoach.name}</p>
                        </div>
                     </div>
                     <div className="border-t-2 border-slate-200 pt-10 flex justify-between items-center">
                        <div>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">ASSIGNED SEATS</p>
                          <p className="text-base font-black text-slate-800 tracking-widest uppercase">{selectedSeats.join(' • ')}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">TOTAL PAID</p>
                          <p className="text-3xl font-black italic text-slate-800">₹{calculateFinalFare()}</p>
                        </div>
                     </div>
                  </div>
                  <button onClick={() => { setView('user-home'); setBookingStep('selection'); }} className="w-full bg-slate-900 text-white py-7 rounded-[2rem] font-black text-xl hover:bg-black transition-all uppercase tracking-[0.2em] italic shadow-2xl">Return Home</button>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* ADMIN DASHBOARD */}
      {view === 'admin-home' && (
        <>
          <Navbar />
          <div className="max-w-7xl mx-auto px-4 py-20">
            <h2 className="text-6xl font-black mb-16 text-slate-800 tracking-tighter italic uppercase flex items-center gap-8 leading-none">
              <ShieldCheck size={80} className="text-red-600" /> Database <br/> Control
            </h2>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-14 mb-20">
              
              {/* STATION MANAGEMENT */}
              <div className="bg-white p-12 rounded-[4rem] shadow-2xl border border-slate-50 relative overflow-hidden h-fit">
                <h3 className="text-3xl font-black mb-10 uppercase italic border-b-4 border-red-600 pb-4 flex items-center gap-3">
                  <Building2 size={24} className="text-red-600" /> Add Station
                </h3>
                <div className="space-y-8">
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-3">Hub Name</label>
                      <input 
                        type="text" 
                        value={newStation} 
                        onChange={(e) => setNewStation(e.target.value)} 
                        className="w-full p-5 border-2 border-slate-100 bg-slate-50 rounded-2xl font-black outline-none focus:ring-8 focus:ring-red-50 transition-all text-center uppercase" 
                        placeholder="CITY NAME" 
                      />
                   </div>
                   <button onClick={addStation} className="w-full bg-slate-900 text-white py-6 rounded-2xl font-black text-xl hover:bg-black shadow-2xl transition-all uppercase italic">Register Station</button>
                   <div className="mt-8 border-t pt-6">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Stations ({locations.length})</p>
                      <div className="max-h-64 overflow-y-auto space-y-2 pr-2">
                         {locations.map(loc => (
                           <div key={loc} className="p-4 bg-slate-50 text-[10px] font-black uppercase rounded-2xl border border-slate-200 flex justify-between items-center group hover:bg-red-50 hover:border-red-100 transition-all">
                              <span className="text-slate-700">{loc}</span>
                              <div 
                                onClick={() => removeStation(loc)}
                                className="p-2 bg-white rounded-lg text-slate-300 hover:text-red-600 hover:shadow-md cursor-pointer transition-all"
                              >
                                <Trash2 size={14}/>
                              </div>
                           </div>
                         ))}
                      </div>
                   </div>
                </div>
              </div>

              {/* FLEET MANAGEMENT */}
              <div className="bg-white p-12 rounded-[4rem] shadow-2xl border border-slate-50 relative overflow-hidden h-fit">
                <h3 className="text-3xl font-black mb-10 uppercase italic border-b-4 border-red-600 pb-4 flex items-center gap-3">
                  <Bus size={24} className="text-red-600" /> Add Vehicle
                </h3>
                <div className="space-y-8">
                   <select value={newTransport.type} onChange={(e) => setNewTransport({...newTransport, type: e.target.value})} className="w-full p-5 border-2 border-slate-100 bg-slate-50 rounded-2xl font-black text-center outline-none">
                       <option value="bus">TYPE: BUS</option>
                       <option value="train">TYPE: TRAIN</option>
                   </select>
                   <input type="text" value={newTransport.name} onChange={(e) => setNewTransport({...newTransport, name: e.target.value})} className="w-full p-5 border-2 border-slate-100 bg-slate-50 rounded-2xl font-black text-center outline-none" placeholder="VEHICLE NAME" />
                   <input type="text" value={newTransport.number} onChange={(e) => setNewTransport({...newTransport, number: e.target.value})} className="w-full p-5 border-2 border-slate-100 bg-slate-50 rounded-2xl font-black text-center uppercase outline-none" placeholder="REF NUMBER" />
                   <button onClick={addTransport} className="w-full bg-red-600 text-white py-6 rounded-2xl font-black text-xl hover:bg-red-700 shadow-2xl transition-all uppercase italic">Insert Fleet</button>
                   
                   <div className="mt-8 border-t pt-6">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Current Fleet ({transports.length})</p>
                      <div className="max-h-64 overflow-y-auto space-y-2 pr-2">
                         {transports.map(t => (
                           <div key={t.id} className="p-4 bg-slate-50 rounded-2xl border flex justify-between items-center group">
                              <div>
                                <p className="text-[10px] font-black uppercase text-slate-700">{t.name}</p>
                                <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">#{t.number} • {t.type}</p>
                              </div>
                              <div onClick={() => removeTransport(t.id)} className="text-slate-300 hover:text-red-600 cursor-pointer"><Trash2 size={14}/></div>
                           </div>
                         ))}
                      </div>
                   </div>
                </div>
              </div>

              {/* ROUTE MANAGEMENT */}
              <div className="bg-white p-12 rounded-[4rem] shadow-2xl border border-slate-50 relative overflow-hidden h-fit">
                <h3 className="text-3xl font-black mb-10 uppercase italic border-b-4 border-red-600 pb-4 flex items-center gap-3">
                  <MapPinned size={24} className="text-red-600" /> {editingRouteId ? 'Update Route' : 'Create Route'}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <select value={newRoute.transportId} onChange={(e) => setNewRoute({...newRoute, transportId: e.target.value})} className="w-full p-4 border-2 border-slate-100 bg-slate-50 rounded-2xl font-black outline-none text-xs">
                       <option value="">SELECT VEHICLE</option>
                       {transports.map(t => <option key={t.id} value={t.id}>{t.name} (#{t.number})</option>)}
                   </select>
                   <input type="date" value={newRoute.date} onChange={(e) => setNewRoute({...newRoute, date: e.target.value})} className="w-full p-4 border-2 border-slate-100 bg-slate-50 rounded-2xl font-black outline-none text-xs" />
                   
                   <select value={newRoute.source} onChange={(e) => setNewRoute({...newRoute, source: e.target.value})} className="w-full p-4 border-2 border-slate-100 bg-slate-50 rounded-2xl font-black outline-none text-xs">
                      <option value="">START STATION</option>
                      {locations.map(loc => <option key={loc} value={loc}>{loc}</option>)}
                   </select>
                   <select value={newRoute.destination} onChange={(e) => setNewRoute({...newRoute, destination: e.target.value})} className="w-full p-4 border-2 border-slate-100 bg-slate-50 rounded-2xl font-black outline-none text-xs">
                      <option value="">END STATION</option>
                      {locations.map(loc => <option key={loc} value={loc}>{loc}</option>)}
                   </select>

                   <div className="md:col-span-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-3 mb-2 block">Intermediate Stops (CSV)</label>
                      <input type="text" value={newRoute.stops} onChange={(e) => setNewRoute({...newRoute, stops: e.target.value})} className="w-full p-4 border-2 border-slate-100 bg-slate-50 rounded-2xl font-black outline-none text-xs" placeholder="Kollam, Kottayam, etc." />
                   </div>

                   <div className="grid grid-cols-2 gap-4">
                      <input type="time" value={newRoute.departure} onChange={(e) => setNewRoute({...newRoute, departure: e.target.value})} className="w-full p-4 border-2 border-slate-100 bg-slate-50 rounded-2xl font-black outline-none text-xs" />
                      <input type="time" value={newRoute.arrival} onChange={(e) => setNewRoute({...newRoute, arrival: e.target.value})} className="w-full p-4 border-2 border-slate-100 bg-slate-50 rounded-2xl font-black outline-none text-xs" />
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                      <input type="number" value={newRoute.fare} onChange={(e) => setNewRoute({...newRoute, fare: e.target.value})} className="w-full p-4 border-2 border-slate-100 bg-slate-50 rounded-2xl font-black outline-none text-xs" placeholder="FARE (₹)" />
                      <input type="number" value={newRoute.seats} onChange={(e) => setNewRoute({...newRoute, seats: e.target.value})} className="w-full p-4 border-2 border-slate-100 bg-slate-50 rounded-2xl font-black outline-none text-xs" placeholder="CAP" />
                   </div>
                </div>
                <div className="flex gap-4 mt-8">
                  <button onClick={saveRoute} className="flex-1 bg-slate-900 text-white py-6 rounded-[2rem] font-black text-xl hover:bg-black transition-all uppercase tracking-widest italic shadow-xl">
                    {editingRouteId ? 'Update Entry' : 'Save Route'}
                  </button>
                  {editingRouteId && (
                    <button onClick={() => { setEditingRouteId(null); setNewRoute({ transportId: '', source: '', destination: '', stops: '', departure: '', arrival: '', fare: '', seats: '', date: '' }); }} className="bg-slate-100 text-slate-500 px-6 rounded-[2rem] font-black uppercase text-xs">Cancel</button>
                  )}
                </div>
              </div>
            </div>

            {/* MANAGE EXISTING ROUTES TABLE (NEW SECTION) */}
            <div className="bg-white rounded-[4rem] shadow-2xl p-12 border border-slate-100 relative overflow-hidden">
               <div className="flex justify-between items-center mb-10 border-b-4 border-red-600 pb-4">
                  <h3 className="text-3xl font-black uppercase italic flex items-center gap-3">
                    <Milestone size={28} className="text-red-600" /> Active Schedules Database
                  </h3>
                  <div className="bg-red-50 px-6 py-2 rounded-full font-black text-red-600 text-xs uppercase tracking-widest border border-red-100">
                    Total: {routes.length} Active Paths
                  </div>
               </div>

               <div className="overflow-x-auto">
                 <table className="w-full text-left font-sans">
                   <thead className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] border-b">
                     <tr>
                        <th className="px-6 py-4">Ref Entity</th>
                        <th className="px-6 py-4">Operational Path</th>
                        <th className="px-6 py-4">Timing</th>
                        <th className="px-6 py-4">Valuation</th>
                        <th className="px-6 py-4 text-center">Controls</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-50">
                     {routes.length === 0 ? (
                       <tr>
                         <td colSpan="5" className="py-20 text-center text-slate-300 font-black italic uppercase tracking-widest">No scheduled data found in TBL_SCHEDULES</td>
                       </tr>
                     ) : (
                       routes.slice().reverse().map(r => {
                         const t = transports.find(tx => tx.id === r.transportId);
                         return (
                           <tr key={r.id} className="hover:bg-slate-50/50 transition-colors group">
                              <td className="px-6 py-6">
                                 <div className="flex items-center gap-3">
                                   <div className={`p-2 rounded-lg ${t?.type === 'bus' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'}`}>
                                      {t?.type === 'bus' ? <Bus size={18}/> : <Train size={18}/>}
                                   </div>
                                   <div>
                                      <p className="text-sm font-black text-slate-800 uppercase italic">{t?.name || 'Deleted'}</p>
                                      <p className="text-[8px] font-bold text-slate-400">ID: #{t?.number || '???'}</p>
                                   </div>
                                 </div>
                              </td>
                              <td className="px-6 py-6">
                                 <div className="flex items-center gap-2">
                                    <span className="text-xs font-black uppercase text-slate-600">{r.source}</span>
                                    <ArrowRightLeft size={10} className="text-slate-300"/>
                                    <span className="text-xs font-black uppercase text-slate-600">{r.destination}</span>
                                 </div>
                                 <p className="text-[9px] text-slate-400 font-bold mt-1 truncate max-w-[200px]">Via: {r.stops.join(', ') || 'Direct'}</p>
                              </td>
                              <td className="px-6 py-6">
                                 <p className="text-xs font-black text-slate-800">{r.departure} → {r.arrival}</p>
                                 <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tighter">{r.date}</p>
                              </td>
                              <td className="px-6 py-6">
                                 <p className="text-xs font-black text-green-600">₹{r.fare}</p>
                                 <p className="text-[9px] text-slate-400 font-bold">{r.seats} Units</p>
                              </td>
                              <td className="px-6 py-6">
                                 <div className="flex justify-center gap-3">
                                    <button 
                                      onClick={() => handleEditRoute(r)}
                                      className="p-3 bg-white border border-slate-100 rounded-xl text-slate-400 hover:text-blue-600 hover:border-blue-200 hover:shadow-lg transition-all"
                                      title="Update Entry"
                                    >
                                      <Edit3 size={16}/>
                                    </button>
                                    <button 
                                      onClick={() => deleteRoute(r.id)}
                                      className="p-3 bg-white border border-slate-100 rounded-xl text-slate-400 hover:text-red-600 hover:border-red-200 hover:shadow-lg transition-all"
                                      title="Drop Entry"
                                    >
                                      <Trash2 size={16}/>
                                    </button>
                                 </div>
                              </td>
                           </tr>
                         );
                       })
                     )}
                   </tbody>
                 </table>
               </div>
            </div>
          </div>
        </>
      )}

      {/* DBMS TABLE VIEW */}
      {view === 'db-view' && (
        <>
          <Navbar />
          <div className="max-w-6xl mx-auto px-4 py-20">
            <div className="flex flex-col md:flex-row justify-between items-center mb-16 gap-6">
              <h2 className="text-5xl font-black text-slate-800 italic uppercase tracking-tighter flex items-center gap-5 leading-none">
                <Database className="text-red-600" size={56} /> Database <br/> Relations
              </h2>
              <button onClick={() => setView(role === 'admin' ? 'admin-home' : 'user-home')} className="bg-slate-900 text-white px-10 py-4 rounded-3xl font-black italic tracking-[0.3em] text-xs uppercase shadow-xl hover:bg-black transition-colors">Exit Tables</button>
            </div>

            <div className="space-y-20">
              <section>
                <div className="flex items-center justify-between mb-6 px-4">
                  <h3 className="text-3xl font-black font-mono text-blue-600 uppercase italic tracking-tighter underline underline-offset-8 decoration-slate-200">TBL_STATIONS</h3>
                </div>
                <div className="bg-white rounded-[3rem] shadow-2xl border-4 border-slate-50 overflow-hidden p-8 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 font-mono text-[10px] font-black uppercase text-slate-400">
                   {locations.map((loc, i) => <div key={i} className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-center shadow-sm">ID: {i+100}<br/><span className="text-slate-700 text-xs">{loc}</span></div>)}
                </div>
              </section>

              <section>
                <div className="flex items-center justify-between mb-6 px-4">
                  <h3 className="text-3xl font-black font-mono text-red-600 uppercase italic tracking-tighter underline underline-offset-8 decoration-slate-200">TBL_FLEET</h3>
                </div>
                <div className="bg-white rounded-[4rem] shadow-2xl border-4 border-slate-50 overflow-hidden">
                  <table className="w-full text-left font-mono text-[10px] uppercase">
                    <thead className="bg-slate-900 text-white">
                      <tr><th className="p-8 border-r border-slate-800">FID (PK)</th><th className="p-8 border-r border-slate-800">CATEGORY</th><th className="p-8 border-r border-slate-800">BRAND_NAME</th><th className="p-8">UID (UK)</th></tr>
                    </thead>
                    <tbody className="divide-y-2 divide-slate-50">
                      {transports.map(t => (
                        <tr key={t.id} className="hover:bg-red-50/50">
                          <td className="p-8 border-r border-slate-50 font-black text-red-600">{t.id}</td>
                          <td className="p-8 border-r border-slate-50 font-bold">{t.type}</td>
                          <td className="p-8 border-r border-slate-50 font-black text-slate-800">{t.name}</td>
                          <td className="p-8 font-bold">{t.number}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <section>
                <div className="flex items-center justify-between mb-6 px-4">
                  <h3 className="text-3xl font-black font-mono text-slate-800 uppercase italic tracking-tighter underline underline-offset-8 decoration-slate-200">TBL_SCHEDULES</h3>
                </div>
                <div className="bg-white rounded-[4rem] shadow-2xl border-4 border-slate-50 overflow-hidden">
                  <table className="w-full text-left font-mono text-[10px] uppercase">
                    <thead className="bg-slate-900 text-white">
                      <tr><th className="p-8 border-r border-slate-800">SID (PK)</th><th className="p-8 border-r border-slate-800">FID (FK)</th><th className="p-8 border-r border-slate-800">ORIGIN</th><th className="p-8 border-r border-slate-800">DEST</th><th className="p-8">FARE</th></tr>
                    </thead>
                    <tbody className="divide-y-2 divide-slate-50">
                      {routes.map(r => (
                        <tr key={r.id} className="hover:bg-slate-100/50">
                          <td className="p-8 border-r border-slate-50 font-black">{r.id}</td>
                          <td className="p-8 border-r border-slate-50 font-black text-blue-600">{r.transportId}</td>
                          <td className="p-8 border-r border-slate-50 font-bold">{r.source}</td>
                          <td className="p-8 border-r border-slate-50 font-bold">{r.destination}</td>
                          <td className="p-8 font-black text-green-600">₹{r.fare}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          </div>
        </>
      )}

      {/* FOOTER */}
      <footer className="bg-white border-t-8 border-slate-100 py-24 mt-32">
         <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-16">
            <div className="text-center md:text-left">
               <div className="flex items-center justify-center md:justify-start gap-4 mb-5">
                 <div className="bg-red-600 p-2 rounded-xl text-white shadow-lg"><Bus size={36} /></div>
                 <div>
                    <h1 className="text-4xl font-black tracking-tighter italic leading-none uppercase">BAAH POVAM</h1>
                    <p className="text-[10px] text-red-600 font-black uppercase tracking-[0.5em] mt-1">The Ultimate Travel Partner</p>
                 </div>
               </div>
               <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mb-8 max-w-xs leading-loose italic">Precision Transit Data Management for DBMS Core Lab 2024</p>
            </div>
            <div className="flex flex-col items-center md:items-end gap-5">
               <div className="text-center md:text-right">
                  <p className="text-[12px] font-black text-slate-900 uppercase tracking-widest italic mb-2 tracking-tighter leading-none">ENGINEERED FOR ECE DBMS CORE LAB</p>
                  <p className="text-xs font-bold text-slate-300 uppercase tracking-[0.2em]">React Interface • Manual SQL Insert/Update Logic</p>
               </div>
               <div className="mt-6 px-10 py-4 bg-slate-900 text-white rounded-[2rem] text-[12px] font-black tracking-[0.3em] uppercase italic shadow-2xl border-b-8 border-red-600 transition-all">
                  CORE V3.2 ONLINE
               </div>
            </div>
         </div>
      </footer>

    </div>
  );
};

export default App;