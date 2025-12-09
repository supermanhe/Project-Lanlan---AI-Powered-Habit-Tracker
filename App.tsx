import React, { useState, useEffect, useRef } from 'react';
import { Habit, Language, TRANSLATIONS, ViewState, Blueprint, AchievementBadge } from './types';
import { generateHabitBlueprint, generateFailureSupport, generateAchievementBadge } from './services/geminiService';
import { Plus, Check, X, Award, ChevronLeft, ChevronRight, Calendar, Zap, AlertCircle, Share2, Globe, Bug, ChevronDown, ChevronUp, List, LayoutGrid } from 'lucide-react';
import { format, differenceInCalendarDays, addDays, isSameMonth, isSameDay, addMonths, endOfMonth, differenceInMonths } from 'date-fns';

// --- Utility Components ---

const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'danger' | 'ghost' }> = ({ children, variant = 'primary', className = '', ...props }) => {
  const base = "font-bold py-3 px-6 rounded-2xl transition-all transform active:scale-95 flex items-center justify-center gap-2 w-full";
  const styles = {
    primary: "bg-green-500 hover:bg-green-400 text-white border-b-4 border-green-700 active:border-b-0 active:translate-y-1",
    secondary: "bg-blue-400 hover:bg-blue-300 text-white border-b-4 border-blue-600 active:border-b-0 active:translate-y-1",
    danger: "bg-rose-500 hover:bg-rose-400 text-white border-b-4 border-rose-700 active:border-b-0 active:translate-y-1",
    ghost: "bg-transparent hover:bg-slate-200 text-slate-500 border-b-4 border-transparent hover:border-slate-300",
  };
  return <button className={`${base} ${styles[variant]} ${className}`} {...props}>{children}</button>;
};

const Card: React.FC<{ children: React.ReactNode; className?: string; onClick?: () => void }> = ({ children, className = '', onClick }) => (
  <div onClick={onClick} className={`bg-white rounded-3xl p-4 shadow-sm border-2 border-slate-200 ${className}`}>
    {children}
  </div>
);

// --- Extracted View Components ---

const CreateHabitView: React.FC<{
  t: typeof TRANSLATIONS['en'];
  onBack: () => void;
  onCreate: (title: string) => void;
}> = ({ t, onBack, onCreate }) => {
  const [title, setTitle] = useState('');

  return (
    <div className="flex flex-col h-full">
        <div className="sticky top-0 z-20 bg-slate-100/90 backdrop-blur-md -mx-4 px-4 py-3 mb-6 flex items-center gap-4 border-b border-transparent">
           <button onClick={onBack} className="p-2 bg-slate-200 rounded-xl hover:bg-slate-300 transition-colors">
              <ChevronLeft className="w-6 h-6 text-slate-600" />
           </button>
           <h2 className="text-2xl font-black text-slate-700">{t.createHabit}</h2>
        </div>
        
        <div className="flex-1">
          <label className="block text-slate-500 font-bold mb-2 uppercase tracking-wide text-sm">{t.habitNameLabel}</label>
          <input 
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t.habitTitlePlaceholder}
            className="w-full text-xl font-bold p-4 rounded-2xl bg-white text-slate-800 placeholder:text-slate-400 placeholder:font-normal border-2 border-slate-200 focus:border-blue-400 focus:outline-none"
            autoFocus
          />
          <div className="mt-8 bg-blue-50 p-6 rounded-3xl border-2 border-blue-100">
             <h3 className="font-bold text-blue-600 flex items-center gap-2 mb-2">
               <Zap className="w-5 h-5" /> {t.aiPowerTitle}
             </h3>
             <p className="text-blue-800 text-sm opacity-80 leading-relaxed">
               {t.aiPowerDesc}
             </p>
          </div>
        </div>

        <Button onClick={() => onCreate(title)} disabled={!title.trim()}>
          {t.createHabit}
        </Button>
      </div>
  );
};

const BadgeModal: React.FC<{
  isOpen: boolean;
  badgeUrl: string | null;
  title?: string;
  subtitle?: string;
  onClose: () => void;
  onShare: () => void;
  t: typeof TRANSLATIONS['en'];
  isNew?: boolean;
}> = ({ isOpen, badgeUrl, title, subtitle, onClose, onShare, t, isNew = false }) => {
  if (!isOpen || !badgeUrl) return null;
  return (
      <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
        <div className="bg-white w-full max-w-sm rounded-[2rem] p-6 text-center relative overflow-hidden animate-bounce-in shadow-2xl">
           {/* Sunburst effect background only for new badges */}
           {isNew && <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-yellow-300/20 rounded-full blur-3xl -z-10" />}
           
           <h2 className={`text-3xl font-black mb-2 drop-shadow-sm ${isNew ? 'text-yellow-500' : 'text-slate-800'}`}>
             {title || t.badgeEarned}
           </h2>
           <p className="text-slate-500 font-bold mb-8">{subtitle || t.milestoneReached}</p>
           
           <div className="w-64 h-64 mx-auto mb-8 relative">
              <img src={badgeUrl} alt="Achievement Badge" className="w-full h-full object-contain drop-shadow-2xl animate-float" />
           </div>
           
           <div className="space-y-3">
             <Button onClick={onClose}>{t.continue}</Button>
             <Button variant="ghost" className="text-slate-400" onClick={onShare}>
                <Share2 className="w-5 h-5" /> {t.share}
             </Button>
           </div>
        </div>
      </div>
  );
};

const LoadingOverlay: React.FC<{
  isLoading: boolean;
  text: string;
  subText: string;
  poweredByText: string;
}> = ({ isLoading, text, subText, poweredByText }) => {
  if (!isLoading) return null;
  return (
      <div className="fixed inset-0 z-50 bg-white/90 backdrop-blur-md flex flex-col items-center justify-center text-center p-8">
        <div className="w-16 h-16 border-4 border-slate-200 border-t-green-500 rounded-full animate-spin mb-6" />
        <h3 className="text-2xl font-black text-slate-700 animate-pulse">{text}</h3>
        <p className="text-slate-500 mt-2 font-bold">{subText}</p>
        <div className="absolute bottom-8 text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
          <Zap className="w-3 h-3" /> {poweredByText}
        </div>
      </div>
  );
};

const DebugModal: React.FC<{
  isOpen: boolean;
  offset: number;
  onClose: () => void;
  onChange: (newOffset: number) => void;
  onFastForward: () => void;
  currentDateStr: string;
}> = ({ isOpen, offset, onClose, onChange, onFastForward, currentDateStr }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center pt-24 pointer-events-none p-4">
       <div className="bg-white p-6 rounded-3xl shadow-2xl border-2 border-slate-200 pointer-events-auto w-full max-w-sm animate-in slide-in-from-top-4 fade-in">
          <div className="flex justify-between items-center mb-6">
             <h3 className="font-bold text-slate-700 flex items-center gap-2 text-lg">
               <Bug className="w-5 h-5 text-indigo-500" /> Time Travel
             </h3>
             <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full"><X className="w-5 h-5 text-slate-400" /></button>
          </div>
          
          <div className="bg-slate-50 rounded-2xl p-4 mb-6 text-center border border-slate-100">
             <div className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Simulated Date</div>
             <div className="text-2xl font-black text-indigo-600">{currentDateStr}</div>
             <div className="text-sm font-bold text-slate-400 mt-2 flex items-center justify-center gap-2">
                Offset: <span className="bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-lg">{offset > 0 ? '+' : ''}{offset} days</span>
             </div>
          </div>

          <div className="grid grid-cols-3 gap-2 mb-4">
             <Button variant="secondary" className="!w-full !px-2 !py-2 text-sm" onClick={() => onChange(offset - 1)}>-1 Day</Button>
             <Button variant="ghost" className="!w-full !px-2 !py-2 text-sm" onClick={() => onChange(0)}>Reset</Button>
             <Button variant="secondary" className="!w-full !px-2 !py-2 text-sm" onClick={() => onChange(offset + 1)}>+1 Day</Button>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <Button variant="secondary" className="!w-full !py-3 text-sm bg-indigo-50 text-indigo-600 hover:bg-indigo-100 border-indigo-200" onClick={onFastForward}>
                ⚡ 一键打卡20天 (Boost 20d)
            </Button>
          </div>
       </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [view, setView] = useState<ViewState>('dashboard');
  const [activeTab, setActiveTab] = useState<'goals' | 'badges'>('goals'); // New Tab State
  const [selectedHabitId, setSelectedHabitId] = useState<string | null>(null);
  const [lang, setLang] = useState<Language>('en');
  const [debugDateOffset, setDebugDateOffset] = useState<number>(0);
  const [showDebugMenu, setShowDebugMenu] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingText, setLoadingText] = useState("");
  
  // Badge Modal State
  const [modalBadgeUrl, setModalBadgeUrl] = useState<string | null>(null);
  const [modalTitle, setModalTitle] = useState<string | undefined>(undefined);
  const [modalSubtitle, setModalSubtitle] = useState<string | undefined>(undefined);
  const [isNewBadge, setIsNewBadge] = useState(false);
  const [showBadgeModal, setShowBadgeModal] = useState(false);

  const [emojiCycleIndex, setEmojiCycleIndex] = useState(0);
  const [isCalendarExpanded, setIsCalendarExpanded] = useState(false);
  const [calendarViewDate, setCalendarViewDate] = useState(() => new Date());
  const calendarScrollRef = useRef<HTMLDivElement>(null);

  // Debug Date Logic
  const getToday = () => addDays(new Date(), debugDateOffset);
  const getTodayStr = () => format(getToday(), 'yyyy-MM-dd');

  // Sync calendar view with Today when it changes
  useEffect(() => {
    setCalendarViewDate(getToday());
  }, [debugDateOffset]);

  // Calendar Navigation Logic
  const isCurrentMonth = isSameMonth(calendarViewDate, getToday());
  const isTooOld = differenceInMonths(getToday(), calendarViewDate) >= 36; // 3 years limit

  const handlePrevMonth = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!isTooOld) setCalendarViewDate(prev => addMonths(prev, -1));
  };

  const handleNextMonth = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!isCurrentMonth) setCalendarViewDate(prev => addMonths(prev, 1));
  };

  // Touch/Swipe Logic for Calendar
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const minSwipeDistance = 50;

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;
    
    // Left swipe -> Next Month
    if (isLeftSwipe && !isCurrentMonth) {
      setCalendarViewDate(prev => addMonths(prev, 1));
    }
    // Right swipe -> Prev Month
    if (isRightSwipe && !isTooOld) {
      setCalendarViewDate(prev => addMonths(prev, -1));
    }
  };

  const handleDebug = () => {
    setShowDebugMenu(prev => !prev);
  };

  const handleFastForward = () => {
    setHabits(prev => {
      if (prev.length === 0) return prev;
      const [first, ...rest] = prev;
      
      // Generate last 20 days history ending yesterday
      const today = getToday();
      const newHistory = [];
      for (let i = 20; i > 0; i--) {
          const d = addDays(today, -i);
          newHistory.push(format(d, 'yyyy-MM-dd'));
      }
      
      const updatedFirst = {
          ...first,
          streak: 20,
          bestStreak: Math.max(first.bestStreak, 20),
          lastCheckInDate: newHistory[newHistory.length - 1], // Yesterday
          history: [...new Set([...first.history, ...newHistory])] // Merge and unique
      };
      
      return [updatedFirst, ...rest];
    });
    // Optional: Visual feedback or auto-close
    setShowDebugMenu(false);
  };

  // Key Listener for Debug Mode
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'G' || e.key === 'g') {
        handleDebug();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Cycle emojis loop
  useEffect(() => {
    const timer = setInterval(() => {
      setEmojiCycleIndex(prev => prev + 1);
    }, 2500);
    return () => clearInterval(timer);
  }, []);

  // Auto-scroll calendar strip to end (Today)
  useEffect(() => {
    if (!isCalendarExpanded && calendarScrollRef.current) {
        calendarScrollRef.current.scrollLeft = calendarScrollRef.current.scrollWidth;
    }
  }, [isCalendarExpanded, view, debugDateOffset, activeTab]);

  // Load Habits
  useEffect(() => {
    const saved = localStorage.getItem('habitquest_habits');
    if (saved) {
      try {
        setHabits(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse habits", e);
        setHabits([]);
      }
    }
  }, []);

  // Save Habits
  useEffect(() => {
    localStorage.setItem('habitquest_habits', JSON.stringify(habits));
  }, [habits]);

  // Check for Broken Streaks on Load/Date Change
  useEffect(() => {
    const today = getTodayStr();
    setHabits(prev => (prev || []).map(h => {
      if (!h.lastCheckInDate) return h;
      const daysSinceLast = differenceInCalendarDays(new Date(today), new Date(h.lastCheckInDate));
      
      // If more than 1 day missed (i.e. > 1 day gap), streak is broken. 
      // Note: difference of 1 means yesterday, 0 means today. 2 means missed a day.
      if (daysSinceLast > 1 && h.streak > 0) {
         return { ...h, streak: 0, lastCheckInDate: null }; // Hard reset for dashboard accuracy
      }
      return h;
    }));
  }, [debugDateOffset]);

  const t = TRANSLATIONS[lang];

  // --- Actions ---

  const handleCreateHabit = async (title: string) => {
    setIsLoading(true);
    setLoadingText(t.loadingBlueprint);
    const blueprint = await generateHabitBlueprint(title, lang);
    
    const newHabit: Habit = {
      id: Date.now().toString(),
      title,
      emoji: blueprint.emoji,
      createdAt: getTodayStr(),
      lastCheckInDate: null,
      streak: 0,
      bestStreak: 0,
      isCompleted: false,
      history: [],
      blueprint,
      badges: []
    };
    
    setHabits(prev => [...prev, newHabit]);
    setIsLoading(false);
    setSelectedHabitId(newHabit.id);
    setView('detail');
  };

  const handleCheckIn = async (habitId: string) => {
    const todayStr = getTodayStr();
    
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return;
    
    // Toggle OFF if already checked in
    if (habit.lastCheckInDate === todayStr) {
       const newHistory = (habit.history || []).filter(d => d !== todayStr);
       const prevDate = newHistory.length > 0 ? newHistory[newHistory.length - 1] : null;
       // Revert streak
       const newStreak = Math.max(0, habit.streak - 1);
       
       const updatedHabit = {
         ...habit,
         streak: newStreak,
         lastCheckInDate: prevDate,
         history: newHistory,
         isCompleted: newStreak >= 21
       };
       setHabits(prev => prev.map(h => h.id === habitId ? updatedHabit : h));
       return;
    }

    // 2. Calculate new values
    const newStreak = habit.streak + 1;
    const isMilestone = newStreak > 0 && newStreak % 21 === 0;

    const updatedHabit = {
      ...habit,
      streak: newStreak,
      bestStreak: Math.max(habit.bestStreak, newStreak),
      lastCheckInDate: todayStr,
      history: [...(habit.history || []), todayStr],
      isCompleted: habit.isCompleted || newStreak >= 21
    };

    // 3. Update state immediately (Optimistic Update)
    setHabits(prev => prev.map(h => h.id === habitId ? updatedHabit : h));

    // 4. Handle Badge Milestone
    if (isMilestone) {
      setIsLoading(true);
      setLoadingText(t.loadingBadge);
      
      try {
        const badgeUrl = await generateAchievementBadge(habit.title, newStreak);
        
        // Show celebration modal
        setModalBadgeUrl(badgeUrl);
        setModalTitle(undefined); // Use default
        setModalSubtitle(undefined); // Use default
        setIsNewBadge(true);
        setShowBadgeModal(true);
        
        // Save badge to state
        setHabits(current => current.map(h => {
          if (h.id === habitId) {
            return {
              ...h,
              badges: [...(h.badges || []), {
                dateEarned: todayStr,
                habitName: h.title,
                streakCount: newStreak,
                imageUrl: badgeUrl
              }]
            };
          }
          return h;
        }));
      } catch (error) {
        console.error("Badge generation failed:", error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleDeleteHabit = (habitId: string) => {
    setHabits(prev => prev.filter(h => h.id !== habitId));
    setView('dashboard');
  };

  const handleOpenBadge = (badge: AchievementBadge) => {
    setModalBadgeUrl(badge.imageUrl);
    setModalTitle(badge.habitName);
    setModalSubtitle(`${t.earnedOn} ${badge.dateEarned}`);
    setIsNewBadge(false);
    setShowBadgeModal(true);
  };

  // --- Helpers for Calendar ---
  
  const renderCalendarDay = (d: Date, i: number, isGrid = false, referenceDate: Date) => {
     const dStr = format(d, 'yyyy-MM-dd');
     const isToday = dStr === getTodayStr(); // Correctly identifies actual "Today"
     
     // Find ALL habits completed on this day
     const habitsForDay = habits.filter(h => (h.history || []).includes(dStr));
     const hasHabits = habitsForDay.length > 0;
     
     // Cycle through them if multiple
     const currentHabitToDisplay = hasHabits 
       ? habitsForDay[emojiCycleIndex % habitsForDay.length] 
       : null;
     
     // Styles
     const isCurrentMonthDay = isSameMonth(d, referenceDate);
     
     const containerClass = isGrid 
        ? `aspect-square rounded-2xl flex flex-col items-center justify-center transition-all select-none ${isToday ? 'bg-green-500 text-white shadow-lg shadow-green-200' : isCurrentMonthDay ? 'bg-slate-50 text-slate-700' : 'bg-transparent text-slate-300'}`
        : `flex flex-col items-center justify-center w-[18%] min-w-[60px] aspect-[3/4] rounded-2xl transition-all snap-end ${isToday ? 'bg-green-500 shadow-lg shadow-green-200 scale-105' : 'bg-slate-50'}`;

     const dayNameClass = `text-[10px] font-bold uppercase ${isToday ? 'text-green-100' : 'text-slate-400'}`;
     const dayNumClass = `text-lg font-black ${isToday ? 'text-white' : 'text-slate-700'}`;
     
     return (
       <div key={i} className={containerClass}>
          {!isGrid && <span className={dayNameClass}>{format(d, 'EEE')}</span>}
          <span className={dayNumClass}>{format(d, 'd')}</span>
          <span className="h-6 w-full flex items-center justify-center text-sm mt-1 relative overflow-hidden">
            {currentHabitToDisplay ? (
              <span key={currentHabitToDisplay.id} className="animate-in zoom-in fade-in duration-300 absolute">
                  {currentHabitToDisplay.emoji || '✅'}
              </span>
            ) : (
              isToday ? <span className="text-green-200 text-xs">●</span> : null
            )}
          </span>
       </div>
     )
  };

  const renderGoalsTab = () => (
    <>
      {/* Interactive Calendar Component */}
      <div className="bg-white p-4 rounded-3xl shadow-sm border border-slate-100 transition-all duration-300 ease-in-out relative mb-6">
        <div className="flex justify-between items-center mb-4 px-2">
             {isCalendarExpanded ? (
               <div className="flex items-center gap-4 flex-1 justify-center relative">
                   {/* Prev Button */}
                   <button 
                     onClick={handlePrevMonth} 
                     disabled={isTooOld}
                     className={`p-1 rounded-full hover:bg-slate-100 transition-colors absolute left-0 ${isTooOld ? 'opacity-30 cursor-not-allowed' : 'text-slate-600'}`}
                   >
                     <ChevronLeft className="w-6 h-6" />
                   </button>
                   
                   <h2 className="text-lg font-bold text-slate-700 capitalize w-36 text-center select-none">
                     {format(calendarViewDate, 'MMMM yyyy')}
                   </h2>

                   {/* Next Button */}
                   <button 
                      onClick={handleNextMonth} 
                      disabled={isCurrentMonth}
                      className={`p-1 rounded-full hover:bg-slate-100 transition-colors absolute right-0 ${isCurrentMonth ? 'opacity-30 cursor-not-allowed' : 'text-slate-600'}`}
                   >
                      <ChevronRight className="w-6 h-6" />
                   </button>
               </div>
             ) : (
                <h2 className="text-lg font-bold text-slate-700 capitalize">Recent Activity</h2>
             )}
             
             {/* Toggle Expand/Collapse */}
             <button onClick={() => setIsCalendarExpanded(!isCalendarExpanded)} className="p-2 bg-slate-50 hover:bg-slate-100 rounded-full text-slate-400 transition-colors ml-4">
                {isCalendarExpanded ? <ChevronUp className="w-5 h-5"/> : <ChevronDown className="w-5 h-5"/>}
             </button>
        </div>

        {isCalendarExpanded ? (
            // Expanded Month View
            <div 
              className="animate-in slide-in-from-top-4 fade-in duration-300 min-h-[280px]"
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              onTouchEnd={onTouchEnd}
            >
                <div className="grid grid-cols-7 mb-2">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                        <div key={d} className="text-center text-xs font-bold text-slate-400 uppercase">{d}</div>
                    ))}
                </div>
                <div className="grid grid-cols-7 gap-1.5">
                    {(() => {
                        // Use calendarViewDate for the grid
                        const viewDate = calendarViewDate;
                        // START OF MONTH REPLACEMENT
                        const startOfViewMonth = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1);
                        const startDayOfWeek = startOfViewMonth.getDay();
                        const startDate = addDays(startOfViewMonth, -startDayOfWeek);
                        
                        const endOfViewMonth = endOfMonth(viewDate);
                        const endDayOfWeek = endOfViewMonth.getDay();
                        const endDate = addDays(endOfViewMonth, 6 - endDayOfWeek);
                        
                        const calendarDays = [];
                        let curr = startDate;
                        while (curr <= endDate) {
                            calendarDays.push(curr);
                            curr = addDays(curr, 1);
                        }
                        return calendarDays.map((d, i) => renderCalendarDay(d, i, true, viewDate));
                    })()}
                </div>
            </div>
        ) : (
            // Collapsed Strip View
            <div ref={calendarScrollRef} className="flex overflow-x-auto gap-3 pb-2 -mx-4 px-4 scrollbar-hide snap-x">
                {/* Render last 14 days ending today */}
                {Array.from({length: 15}).map((_, i) => {
                    // i=0 -> Today-14, i=14 -> Today
                    const d = addDays(getToday(), i - 14);
                    return renderCalendarDay(d, i, false, getToday());
                })}
            </div>
        )}
      </div>

      {habits.length === 0 ? (
        <div className="text-center py-12 opacity-50">
          <div className="bg-slate-200 w-24 h-24 rounded-full mx-auto mb-4 flex items-center justify-center">
            <Calendar className="w-10 h-10 text-slate-400" />
          </div>
          <p className="text-lg font-bold text-slate-400">{t.startJourney}</p>
        </div>
      ) : (
        <div className="space-y-4 pb-24">
          {habits.map(habit => {
            const progress = Math.min((habit.streak / 21) * 100, 100);
            return (
              <Card key={habit.id} onClick={() => { setSelectedHabitId(habit.id); setView('detail'); }} className="active:scale-95 transition-transform">
                <div className="flex justify-between items-center mb-3">
                  <div>
                     <h3 className="font-bold text-xl text-slate-700 flex items-center gap-2">
                       <span className="text-2xl">{habit.emoji || '🌱'}</span>
                       {habit.title}
                     </h3>
                     <div className="text-slate-400 text-sm font-bold mt-1 flex items-center gap-1">
                       <Zap className="w-3 h-3 text-orange-400" /> {habit.streak} {t.days} {t.streak}
                     </div>
                  </div>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${habit.lastCheckInDate === getTodayStr() ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-300'}`}>
                     <Check className="w-6 h-6" />
                  </div>
                </div>
                {/* Progress Bar */}
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                   <div 
                      className={`h-full rounded-full transition-all duration-500 ${progress >= 100 ? 'bg-green-500' : 'bg-blue-400'}`} 
                      style={{ width: `${progress}%` }} 
                   />
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );

  const renderBadgeWall = () => {
    // Flatten and sort badges
    const allBadges = habits.flatMap(h => h.badges).sort((a, b) => new Date(b.dateEarned).getTime() - new Date(a.dateEarned).getTime());

    if (allBadges.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center h-[60vh] text-center opacity-60">
           <div className="bg-slate-200 w-32 h-32 rounded-full flex items-center justify-center mb-6">
              <Award className="w-16 h-16 text-slate-400" />
           </div>
           <p className="text-lg font-bold text-slate-400">{t.noBadges}</p>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-2 gap-4 pb-24 animate-in fade-in slide-in-from-bottom-4">
        {allBadges.map((badge, idx) => (
          <div 
             key={idx} 
             onClick={() => handleOpenBadge(badge)}
             className="flex flex-col items-center text-center transition-all active:scale-95 cursor-pointer p-2"
          >
             <div className="w-full aspect-square relative mb-3 p-2">
                <img src={badge.imageUrl} alt="Badge" className="w-full h-full object-contain drop-shadow-lg" />
             </div>
             <h3 className="font-black text-slate-700 text-sm leading-tight mb-1 line-clamp-2">{badge.habitName}</h3>
             <p className="text-xs font-bold text-slate-400">{badge.dateEarned}</p>
          </div>
        ))}
      </div>
    );
  };

  const renderDashboard = () => (
    <div className="flex flex-col h-full relative">
      <div className="flex items-center justify-between mb-6">
         <h1 className="text-3xl font-black text-slate-800 tracking-tight">
            {activeTab === 'goals' ? t.myHabits : t.badgeWall}
         </h1>
         <div className="flex gap-2">
            <div className="relative">
              <button onClick={() => setLang(l => l === 'en' ? 'ja' : l === 'ja' ? 'zh' : 'en')} className="p-2 bg-white rounded-full shadow-sm border border-slate-200 font-bold text-xs w-10 h-10 flex items-center justify-center">
                {lang.toUpperCase()}
              </button>
            </div>
            <button onClick={handleDebug} className="p-2 bg-indigo-100 rounded-full text-indigo-600 hover:bg-indigo-200 transition-colors">
               <Bug className="w-5 h-5" />
            </button>
         </div>
      </div>

      <div className="flex-1 overflow-y-auto -mx-6 px-6 scrollbar-hide">
         {activeTab === 'goals' ? renderGoalsTab() : renderBadgeWall()}
      </div>

      {/* Bottom Navigation Bar */}
      <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-6 py-2 pb-6 flex justify-around items-center z-20">
         <button 
           onClick={() => setActiveTab('goals')}
           className={`flex flex-col items-center gap-1 p-2 rounded-2xl w-20 transition-all ${activeTab === 'goals' ? 'text-green-600' : 'text-slate-400 hover:text-slate-500'}`}
         >
            <div className={`p-1 rounded-xl transition-all ${activeTab === 'goals' ? 'bg-green-100' : 'bg-transparent'}`}>
               <List className="w-6 h-6" />
            </div>
            <span className="text-[10px] font-bold uppercase">{t.goalsTab}</span>
         </button>

         {/* Central Add Button */}
         <button 
            onClick={() => setView('create')}
            className="bg-green-500 text-white p-3 rounded-full hover:bg-green-600 active:scale-95 transition-all mx-4 shadow-lg shadow-green-200 flex items-center justify-center"
            aria-label={t.createHabit}
         >
            <Plus className="w-8 h-8" strokeWidth={3} />
         </button>

         <button 
           onClick={() => setActiveTab('badges')}
           className={`flex flex-col items-center gap-1 p-2 rounded-2xl w-20 transition-all ${activeTab === 'badges' ? 'text-yellow-500' : 'text-slate-400 hover:text-slate-500'}`}
         >
            <div className={`p-1 rounded-xl transition-all ${activeTab === 'badges' ? 'bg-yellow-100' : 'bg-transparent'}`}>
               <LayoutGrid className="w-6 h-6" />
            </div>
            <span className="text-[10px] font-bold uppercase">{t.badgesTab}</span>
         </button>
      </div>
    </div>
  );

  const renderDetail = () => {
    const habit = habits.find(h => h.id === selectedHabitId);
    if (!habit) return null;
    const isCheckedIn = habit.lastCheckInDate === getTodayStr();

    return (
      <div className="flex flex-col h-full">
         <div className="sticky top-0 z-20 bg-slate-100/90 backdrop-blur-md -mx-4 px-4 py-3 mb-2 flex items-center gap-4 border-b border-transparent">
            <button onClick={() => setView('dashboard')} className="p-2 bg-slate-200 rounded-xl hover:bg-slate-300 transition-colors">
               <ChevronLeft className="w-6 h-6 text-slate-600" />
            </button>
            <h2 className="text-xl font-black text-slate-700 truncate flex-1">{habit.title}</h2>
            {habit.isCompleted && <Award className="w-6 h-6 text-yellow-500" />}
         </div>

         <div className="flex-1 overflow-y-auto overflow-x-hidden pb-24 space-y-6 scrollbar-hide">
            {/* Hero Card */}
            <div className={`rounded-[2rem] p-6 text-white shadow-lg transition-all ${isCheckedIn ? 'bg-green-500 shadow-green-200' : 'bg-slate-800 shadow-slate-300'}`}>
               <div className="flex justify-between items-start mb-8">
                  <div>
                    <div className="flex items-baseline gap-2 mb-1">
                        <span className="text-6xl font-black">{habit.streak}</span>
                        <span className="text-3xl font-bold opacity-40">/ 21</span>
                    </div>
                    <div className="font-bold opacity-80 tracking-widest text-sm">{t.streak.toUpperCase()}</div>
                  </div>
                  <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-sm">
                    <span className="text-3xl">{habit.emoji || '🌱'}</span>
                  </div>
               </div>
               
               <Button 
                 onClick={() => handleCheckIn(habit.id)} 
                 variant={isCheckedIn ? 'ghost' : 'primary'}
                 className={`w-full py-4 text-lg rounded-2xl ${isCheckedIn ? '!bg-white !text-green-600 !border-none' : 'bg-blue-500 border-blue-700 text-white'}`}
               >
                 {isCheckedIn ? <Check className="w-8 h-8 mx-auto" /> : t.checkIn}
               </Button>
            </div>

            {/* Blueprint */}
            {habit.blueprint && (
              <div className="space-y-4">
                 <h3 className="font-black text-slate-700 flex items-center gap-2 px-1">
                   <Globe className="w-5 h-5 text-blue-500" /> {t.blueprint}
                 </h3>
                 
                 {/* Phases - Horizontal Scroll */}
                 <div className="flex overflow-x-auto gap-4 pb-4 -mx-4 px-4 snap-x">
                    {habit.blueprint.phasedPlan?.map((phase, idx) => (
                      <div key={idx} className="bg-white p-5 rounded-3xl border border-slate-100 w-[80%] shrink-0 snap-center shadow-sm">
                         <div className="text-xs font-bold text-blue-500 uppercase tracking-wider mb-2">{t.phaseLabel} {idx + 1} • {phase.durationDays} {t.days}</div>
                         <h4 className="font-bold text-lg text-slate-800 mb-2">{phase.phaseName}</h4>
                         <p className="text-slate-500 text-sm leading-relaxed line-clamp-2">{phase.description}</p>
                      </div>
                    ))}
                 </div>

                 {/* Micro Tasks */}
                 <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                    <h4 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
                       <Check className="w-4 h-4 text-green-500" /> {t.microTasks}
                    </h4>
                    <ul className="space-y-3">
                       {habit.blueprint.dailyMicroTasks?.map((task, i) => (
                         <li key={i} className="flex items-start gap-3 text-sm text-slate-600">
                           <div className="w-1.5 h-1.5 rounded-full bg-blue-300 mt-1.5 shrink-0" />
                           {task}
                         </li>
                       ))}
                    </ul>
                 </div>
                 
                 {/* Alternative Behaviors */}
                 <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                    <h4 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
                       <Zap className="w-4 h-4 text-yellow-500" /> {t.alternatives}
                    </h4>
                    <ul className="space-y-3">
                       {habit.blueprint.alternativeBehaviors?.map((task, i) => (
                         <li key={i} className="flex items-start gap-3 text-sm text-slate-600">
                           <div className="w-1.5 h-1.5 rounded-full bg-yellow-300 mt-1.5 shrink-0" />
                           {task}
                         </li>
                       ))}
                    </ul>
                 </div>
              </div>
            )}
            
            {/* Danger Zone */}
            <div className="pt-8">
               <button onClick={() => { if(confirm(t.confirmDelete)) handleDeleteHabit(habit.id); }} className="text-rose-500 font-bold w-full py-4 bg-rose-50 hover:bg-rose-100 rounded-2xl transition-colors">
                  {t.deleteHabit}
               </button>
            </div>
         </div>
      </div>
    );
  };

  return (
    <div className="h-screen w-full max-w-md mx-auto bg-slate-50 relative overflow-hidden flex flex-col">
      {/* 
          Container logic: 
          If in dashboard, we handle layout differently to support fixed bottom nav inside renderDashboard 
      */}
      {view === 'dashboard' ? (
         <div className="flex-1 h-full p-6 pb-0 overflow-hidden">
             {renderDashboard()}
         </div>
      ) : (
         <div className="flex-1 overflow-y-auto overflow-x-hidden p-6 scrollbar-hide">
            {view === 'create' && (
              <CreateHabitView 
                t={t} 
                onBack={() => setView('dashboard')} 
                onCreate={handleCreateHabit} 
              />
            )}
            {view === 'detail' && renderDetail()}
         </div>
      )}

      <LoadingOverlay isLoading={isLoading} text={loadingText} subText={t.loadingSupport} poweredByText={t.poweredBy} />
      
      <BadgeModal 
        isOpen={showBadgeModal} 
        badgeUrl={modalBadgeUrl}
        title={modalTitle}
        subtitle={modalSubtitle}
        isNew={isNewBadge}
        onClose={() => {
            setShowBadgeModal(false);
            if (isNewBadge) {
                setView('dashboard');
                setActiveTab('badges');
            }
        }}
        onShare={() => alert('Shared!')} 
        t={t}
      />

      <DebugModal 
         isOpen={showDebugMenu}
         offset={debugDateOffset}
         onClose={() => setShowDebugMenu(false)}
         onChange={setDebugDateOffset}
         onFastForward={handleFastForward}
         currentDateStr={getTodayStr()}
      />
    </div>
  );
}