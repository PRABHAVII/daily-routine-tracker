import React, { createContext, useState, useEffect, useContext } from 'react';

const AppContext = createContext();

const defaultRoutines = [
  { id: '1', title: 'Morning meditation & stretch', timeOfDay: 'morning', time: '07:00', completed: false, completedDates: [] },
  { id: '2', title: 'Drink big glass of water', timeOfDay: 'morning', time: '07:15', completed: false, completedDates: [] },
  { id: '3', title: 'Nutritious breakfast', timeOfDay: 'morning', time: '08:00', completed: false, completedDates: [] },
  { id: '4', title: '30-minute workout', timeOfDay: 'afternoon', time: '12:30', completed: false, completedDates: [] },
  { id: '5', title: 'Focus study/work session', timeOfDay: 'afternoon', time: '14:00', completed: false, completedDates: [] },
  { id: '6', title: 'Wind-down screen off', timeOfDay: 'evening', time: '21:30', completed: false, completedDates: [] },
];

export const AppProvider = ({ children }) => {
  const getTodayDateString = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  // State initialization from LocalStorage or Defaults
  const [routines, setRoutines] = useState(() => {
    const saved = localStorage.getItem('betterme_routines');
    return saved ? JSON.parse(saved) : defaultRoutines;
  });

  const [history, setHistory] = useState(() => {
    const saved = localStorage.getItem('betterme_history');
    return saved ? JSON.parse(saved) : {};
  });

  const [waterTarget, setWaterTarget] = useState(() => {
    const saved = localStorage.getItem('betterme_water_target');
    return saved ? Number(saved) : 5000; // 5 Liters default
  });

  const [sleepTime, setSleepTime] = useState(() => {
    const saved = localStorage.getItem('betterme_sleep_time');
    return saved ? saved : '22:00'; // 10 PM default
  });

  const [streak, setStreak] = useState(() => {
    const saved = localStorage.getItem('betterme_streak');
    return saved ? Number(saved) : 0;
  });

  const [soundEnabled, setSoundEnabled] = useState(() => {
    const saved = localStorage.getItem('betterme_sound');
    return saved !== 'false';
  });

  // Current day data
  const [todayDate, setTodayDate] = useState(getTodayDateString());
  const [waterIntake, setWaterIntake] = useState(0);
  const [mood, setMood] = useState('');
  const [reflection, setReflection] = useState('');
  const [notifications, setNotifications] = useState([]);

  // Audio assets (synthesized via Web Audio API to prevent broken external file links)
  const playAlertSound = (type) => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (type === 'success') {
        // High energetic double tone for habits / streaks
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
        osc.frequency.setValueAtTime(880.00, audioCtx.currentTime + 0.1); // A5
        gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.35);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.35);
      } else if (type === 'water') {
        // Liquid bubble / drop sound
        osc.type = 'sine';
        osc.frequency.setValueAtTime(300, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(600, audioCtx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.2);
      } else if (type === 'sleep') {
        // Warm twilight chime
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(329.63, audioCtx.currentTime); // E4
        osc.frequency.setValueAtTime(392.00, audioCtx.currentTime + 0.15); // G4
        osc.frequency.setValueAtTime(523.25, audioCtx.currentTime + 0.3); // C5
        gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.6);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.6);
      } else {
        // Standard notification chime
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.2);
      }
    } catch (e) {
      console.warn("Web Audio API failed or blocked:", e);
    }
  };

  // Toast Notification Engine
  const addNotification = (title, message, type = 'info') => {
    const id = Date.now().toString() + Math.random().toString(36).substr(2, 5);
    setNotifications((prev) => [{ id, title, message, type }, ...prev].slice(0, 5));
    playAlertSound(type);

    // Auto dismiss after 5s
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 5000);
  };

  const removeNotification = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  // Check for day roll-over and initialize today's stats from history
  useEffect(() => {
    const checkDateChange = () => {
      const currentToday = getTodayDateString();
      if (currentToday !== todayDate) {
        setTodayDate(currentToday);
      }
    };
    
    // Check every 30 seconds
    const interval = setInterval(checkDateChange, 30000);
    return () => clearInterval(interval);
  }, [todayDate]);

  // Load stats when date changes or history is loaded
  useEffect(() => {
    const dayData = history[todayDate] || {};
    setWaterIntake(dayData.waterIntake || 0);
    setMood(dayData.mood || '');
    setReflection(dayData.reflection || '');

    // Reset daily routines completion markers based on history
    const completedIds = dayData.completedRoutines || [];
    setRoutines((prevRoutines) => {
      const updated = prevRoutines.map((r) => ({
        ...r,
        completed: completedIds.includes(r.id),
      }));
      return updated;
    });
  }, [todayDate, history]);

  // Sync state to LocalStorage
  useEffect(() => {
    localStorage.setItem('betterme_routines', JSON.stringify(routines));
  }, [routines]);

  useEffect(() => {
    localStorage.setItem('betterme_history', JSON.stringify(history));
    updateStreak(history);
  }, [history]);

  useEffect(() => {
    localStorage.setItem('betterme_water_target', waterTarget.toString());
  }, [waterTarget]);

  useEffect(() => {
    localStorage.setItem('betterme_sleep_time', sleepTime);
  }, [sleepTime]);

  useEffect(() => {
    localStorage.setItem('betterme_streak', streak.toString());
  }, [streak]);

  useEffect(() => {
    localStorage.setItem('betterme_sound', soundEnabled.toString());
  }, [soundEnabled]);

  // Save current day metrics to global history helper
  const saveTodayToHistory = (updates) => {
    setHistory((prevHistory) => {
      const todayData = prevHistory[todayDate] || {
        completedRoutines: [],
        totalRoutines: routines.length,
        waterIntake: 0,
        mood: '',
        reflection: '',
      };
      
      const newDayData = {
        ...todayData,
        ...updates,
      };

      return {
        ...prevHistory,
        [todayDate]: newDayData,
      };
    });
  };

  // Streak Calculator
  const updateStreak = (hist) => {
    const todayStr = getTodayDateString();
    const sortedDates = Object.keys(hist).sort().reverse();
    
    if (sortedDates.length === 0) {
      setStreak(0);
      return;
    }

    let calculatedStreak = 0;
    const d = new Date();
    
    // Check consecutive days starting from yesterday or today
    let checkDate = new Date();
    
    // Check if user completed requirements today
    const checkDayCompleted = (dateStr) => {
      const dayData = hist[dateStr];
      if (!dayData) return false;
      const completed = dayData.completedRoutines || [];
      const total = dayData.totalRoutines || 1;
      
      // Streak counts if completed at least 70% of routines OR at least 2 routines if total > 2
      const percent = total > 0 ? (completed.length / total) * 100 : 0;
      return percent >= 70 || (completed.length >= 2 && total >= 3);
    };

    const formatDate = (dateObj) => {
      return `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}-${String(dateObj.getDate()).padStart(2, '0')}`;
    };

    // If today is completed, start streak count today. Otherwise start checking from yesterday.
    let isStreakActive = false;
    let todayStrFormatted = formatDate(checkDate);
    
    if (checkDayCompleted(todayStrFormatted)) {
      isStreakActive = true;
      calculatedStreak = 1;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      // Check if yesterday was completed to keep the streak alive
      checkDate.setDate(checkDate.getDate() - 1);
      let yesterdayStr = formatDate(checkDate);
      if (checkDayCompleted(yesterdayStr)) {
        isStreakActive = true;
        calculatedStreak = 0; // Starts incrementing below
      }
    }

    if (isStreakActive) {
      while (true) {
        let checkDateStr = formatDate(checkDate);
        if (checkDayCompleted(checkDateStr)) {
          calculatedStreak++;
          checkDate.setDate(checkDate.getDate() - 1);
        } else {
          break;
        }
      }
    }

    setStreak(calculatedStreak);
  };

  // Routine Handlers
  const toggleRoutine = (id) => {
    let completedState = false;
    
    setRoutines((prevRoutines) => {
      const updated = prevRoutines.map((r) => {
        if (r.id === id) {
          completedState = !r.completed;
          return { ...r, completed: completedState };
        }
        return r;
      });

      // Update in history
      const completedIds = updated.filter((r) => r.completed).map((r) => r.id);
      saveTodayToHistory({
        completedRoutines: completedIds,
        totalRoutines: updated.length,
      });

      return updated;
    });

    if (completedState) {
      addNotification('Task Done! 🎉', 'Amazing job keeping up with your routine!', 'success');
    }
  };

  const addRoutine = (title, timeOfDay, time) => {
    const newRoutine = {
      id: Date.now().toString(),
      title,
      timeOfDay,
      time: time || '12:00',
      completed: false,
      completedDates: [],
    };
    
    setRoutines((prev) => {
      const updated = [...prev, newRoutine];
      // Sync to history
      const completedIds = updated.filter((r) => r.completed).map((r) => r.id);
      saveTodayToHistory({
        totalRoutines: updated.length,
        completedRoutines: completedIds,
      });
      return updated;
    });
    addNotification('Routine Added', `"${title}" has been saved.`, 'info');
  };

  const deleteRoutine = (id) => {
    const routineToDelete = routines.find((r) => r.id === id);
    setRoutines((prev) => {
      const updated = prev.filter((r) => r.id !== id);
      const completedIds = updated.filter((r) => r.completed).map((r) => r.id);
      saveTodayToHistory({
        totalRoutines: updated.length,
        completedRoutines: completedIds,
      });
      return updated;
    });
    if (routineToDelete) {
      addNotification('Routine Deleted', `Removed "${routineToDelete.title}".`, 'info');
    }
  };

  // Water Log Handlers
  const logWater = (amount) => {
    setWaterIntake((prev) => {
      const newIntake = prev + amount;
      saveTodayToHistory({ waterIntake: newIntake });
      
      // Milestone notifications
      if (prev < waterTarget && newIntake >= waterTarget) {
        addNotification('Hydration Goal Reached! 💧', `Superb! You drank ${newIntake / 1000}L and met your goal!`, 'success');
      } else {
        addNotification('Water Tracked 💧', `Added +${amount}ml water. Total: ${(newIntake / 1000).toFixed(2)}L`, 'water');
      }
      return newIntake;
    });
  };

  // Sleep time setter
  const updateSleepTimeSetting = (time) => {
    setSleepTime(time);
    addNotification('Bedtime Scheduled 🌙', `Set daily sleep target to ${time}.`, 'sleep');
  };

  // Mood Tracker
  const updateMood = (selectedMood) => {
    setMood(selectedMood);
    saveTodayToHistory({ mood: selectedMood });
    const moodWordMap = {
      'excellent': 'superb! Keep riding the wave 🚀',
      'good': 'great! Glad you have a nice day 😊',
      'neutral': 'steady and focused. You got this 🧘',
      'tired': 'tired? Remember to sleep on time tonight 💤',
      'stressed': 'stressed? Take a deep breath. Focus timer can help 🌊'
    };
    addNotification('Mood Saved', `Logged mood: ${moodWordMap[selectedMood] || selectedMood}`, 'success');
  };

  // Reflection Journal
  const updateReflection = (text) => {
    setReflection(text);
    saveTodayToHistory({ reflection: text });
  };

  return (
    <AppContext.Provider
      value={{
        routines,
        waterIntake,
        waterTarget,
        sleepTime,
        streak,
        soundEnabled,
        setSoundEnabled,
        todayDate,
        mood,
        reflection,
        notifications,
        addNotification,
        removeNotification,
        toggleRoutine,
        addRoutine,
        deleteRoutine,
        logWater,
        setWaterTarget,
        updateSleepTimeSetting,
        updateMood,
        updateReflection,
        history,
        playAlertSound,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
