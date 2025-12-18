import React, { useState, useEffect } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { create } from 'zustand';
import axios from 'axios';

// --- Config ---
// const API_BASE = import.meta.env.PROD ? '/api' : 'http://localhost:5173/api'; 
// In Vite proxy setup or same-origin, /api is fine.
const api = axios.create({
  baseURL: '/api'
});

// Interceptor for Auth
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// --- Types ---
type User = {
  id: string;
  email: string;
  name: string;
  role: 'student' | 'admin';
  grade: number;
};

type Event = {
  id?: number;
  title: string;
  start: string; // ISO date string
  end?: string;
  color?: string;
  extendedProps?: {
    type: 'common' | 'grade' | 'personal';
    description?: string;
    is_official?: boolean;
  };
};

// --- Store ---
interface AppState {
  user: User | null;
  currentGradeView: number; 
  setUser: (user: User | null) => void;
  setGradeView: (grade: number) => void;
}

const useStore = create<AppState>((set) => ({
  user: null, 
  currentGradeView: 1, 
  setUser: (user) => set({ user }),
  setGradeView: (grade) => set({ currentGradeView: grade }),
}));

// --- Components ---

const LoginModal = ({ onClose, onLogin }: { onClose: () => void, onLogin: (u: User) => void }) => {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState(''); // Mock
  const [step, setStep] = useState(1);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) {
      // Send code (Mock)
      alert(`Verification code sent to ${email} (Mock: Enter 123456)`);
      setStep(2);
    } else {
      try {
        const res = await api.post('/login', { email, code });
        localStorage.setItem('token', res.data.token);
        onLogin(res.data.user);
        onClose();
      } catch (err) {
        alert('Login failed');
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-xl w-96">
        <h2 className="text-xl font-bold mb-4">Login</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          {step === 1 ? (
            <input 
              type="email" 
              placeholder="Email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-2 border rounded"
              required
            />
          ) : (
            <input 
              type="text" 
              placeholder="Verification Code (123456)" 
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full p-2 border rounded"
              required
            />
          )}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2 text-gray-600">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
              {step === 1 ? 'Send Code' : 'Login'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const EventModal = ({ date, onClose, onSaved }: { date: string, onClose: () => void, onSaved: () => void }) => {
  const { user, currentGradeView } = useStore();
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [type, setType] = useState<'personal' | 'common' | 'grade'>('personal');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/events', {
        title,
        description: desc,
        start_date: date, // Simple full day event for now
        type,
        target_grade: type === 'grade' ? currentGradeView : null
      });
      onSaved();
      onClose();
    } catch (err) {
      alert('Failed to save event');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-xl w-96">
        <h2 className="text-xl font-bold mb-4">Add Event ({date})</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input 
            type="text" 
            placeholder="Event Title" 
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full p-2 border rounded"
            required
          />
          <textarea 
            placeholder="Description (Link, etc.)" 
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            className="w-full p-2 border rounded"
          />
          
          {user?.role === 'admin' && (
            <div className="space-y-2">
              <label className="block text-sm font-medium">Event Type</label>
              <select 
                value={type} 
                onChange={(e) => setType(e.target.value as any)}
                className="w-full p-2 border rounded"
              >
                <option value="personal">Personal (Only me)</option>
                <option value="grade">Grade {currentGradeView} Official</option>
                <option value="common">School Common (All Grades)</option>
              </select>
            </div>
          )}

          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2 text-gray-600">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const Header = ({ onLoginClick }: { onLoginClick: () => void }) => {
  const { currentGradeView, setGradeView, user, setUser } = useStore();

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <header className="flex justify-between items-center p-4 bg-white shadow-sm border-b sticky top-0 z-10">
      <div className="flex items-center gap-4">
        <h1 className="text-xl font-bold text-gray-800 hidden md:block">📅 School Calendar</h1>
        <div className="relative">
          <select 
            value={currentGradeView}
            onChange={(e) => setGradeView(Number(e.target.value))}
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2"
          >
            <option value={1}>1st Grade</option>
            <option value={2}>2nd Grade</option>
            <option value={3}>3rd Grade</option>
          </select>
        </div>
      </div>
      <div>
        {user ? (
          <div className="flex items-center gap-3">
             <span className="text-sm font-medium hidden sm:inline">{user.name}</span>
             <span className={`text-xs px-2 py-1 rounded ${user.role === 'admin' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
               {user.role === 'admin' ? 'Inssa Admin' : 'Student'}
             </span>
             <button onClick={handleLogout} className="text-sm text-gray-600 hover:text-gray-900">Logout</button>
          </div>
        ) : (
          <button 
            onClick={onLoginClick}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
          >
            Login
          </button>
        )}
      </div>
    </header>
  );
};

const CalendarView = () => {
  const { currentGradeView, user } = useStore();
  const [events, setEvents] = useState<Event[]>([]);
  const [modalData, setModalData] = useState<{ isOpen: boolean, date: string }>({ isOpen: false, date: '' });

  const fetchEvents = async () => {
    try {
      const res = await api.get(`/events?grade=${currentGradeView}`);
      // Transform DB events to FullCalendar events
      const mappedEvents = res.data.events.map((e: any) => ({
        id: e.id,
        title: e.title,
        start: e.start_date,
        end: e.end_date,
        // Color logic
        color: e.type === 'common' ? '#ff9f89' : 
               e.type === 'grade' ? '#10b981' : '#3b82f6',
        extendedProps: {
          type: e.type,
          description: e.description,
          is_official: e.is_official
        }
      }));
      setEvents(mappedEvents);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [currentGradeView, user]); // Refetch when grade or user changes

  const handleDateClick = (arg: any) => {
    if (!user) {
      alert("Please login to add events.");
      return;
    }
    setModalData({ isOpen: true, date: arg.dateStr });
  };

  return (
    <div className="p-2 md:p-4 bg-gray-50 min-h-[calc(100vh-64px)]">
      <div className="bg-white p-2 md:p-4 rounded-xl shadow-md">
        <FullCalendar
          plugins={[dayGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          headerToolbar={{
            left: 'prev',
            center: 'title',
            right: 'next'
          }}
          titleFormat={{ year: 'numeric', month: 'short' }} 
          events={events}
          dateClick={handleDateClick}
          height="auto"
          dayMaxEvents={true}
          eventClick={(info) => {
            alert(`${info.event.title}\n${info.event.extendedProps.description || ''}`);
          }}
        />
      </div>
      
      {modalData.isOpen && (
        <EventModal 
          date={modalData.date} 
          onClose={() => setModalData({ ...modalData, isOpen: false })}
          onSaved={fetchEvents}
        />
      )}
    </div>
  );
};

export default function App() {
  const { setUser } = useStore();
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  // Restore session
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      // Decode token properly in real app, here we just mock or rely on API check
      // For simplicity, we just assume token is valid and we might fetch user profile
      // But we don't have a /me endpoint yet, so let's just clear if 401
      // Or decode if we had jwt-decode
    }
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <Header onLoginClick={() => setIsLoginOpen(true)} />
      <CalendarView />
      {isLoginOpen && (
        <LoginModal 
          onClose={() => setIsLoginOpen(false)} 
          onLogin={(u) => { setUser(u); setIsLoginOpen(false); }} 
        />
      )}
    </div>
  );
}
