"use client";

import { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';

interface ModuleProgress {
  moduleId: string;
  videosCompleted: string[];
  pptsCompleted: string[];
  completed: boolean;
}

interface ProgressContextType {
  progress: Record<string, ModuleProgress>;
  markVideoComplete: (moduleId: string, videoId: string) => void;
  markPptComplete: (moduleId: string, pptId: string) => void;
  isModuleComplete: (moduleId: string) => boolean;
  isAllModulesComplete: () => boolean;
  getModuleProgress: (moduleId: string, totalVideos: number, totalPpts: number) => number;
  getTotalProgress: () => number;
  loadUserProgress: (userId: string) => void;
}

const ProgressContext = createContext<ProgressContextType | undefined>(undefined);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<Record<string, ModuleProgress>>({});
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  // Load progress for a specific user
  const loadUserProgress = useCallback((userId: string) => {
    if (typeof window !== 'undefined') {
      const storageKey = `trainingProgress_${userId}`;
      const saved = localStorage.getItem(storageKey);
      setProgress(saved ? JSON.parse(saved) : {});
      setCurrentUserId(userId);
    }
  }, []);

  // Save progress to localStorage when it changes
  useEffect(() => {
    if (typeof window !== 'undefined' && currentUserId) {
      const storageKey = `trainingProgress_${currentUserId}`;
      localStorage.setItem(storageKey, JSON.stringify(progress));
    }
  }, [progress, currentUserId]);

  const markVideoComplete = useCallback((moduleId: string, videoId: string) => {
    setProgress(prev => {
      const moduleProgress = prev[moduleId] || {
        moduleId,
        videosCompleted: [],
        pptsCompleted: [],
        completed: false,
      };

      if (!moduleProgress.videosCompleted.includes(videoId)) {
        moduleProgress.videosCompleted.push(videoId);
      }

      return { ...prev, [moduleId]: moduleProgress };
    });
  }, []);

  const markPptComplete = useCallback((moduleId: string, pptId: string) => {
    setProgress(prev => {
      const moduleProgress = prev[moduleId] || {
        moduleId,
        videosCompleted: [],
        pptsCompleted: [],
        completed: false,
      };

      if (!moduleProgress.pptsCompleted.includes(pptId)) {
        moduleProgress.pptsCompleted.push(pptId);
      }

      return { ...prev, [moduleId]: moduleProgress };
    });
  }, []);

  const isModuleComplete = useCallback((moduleId: string, totalVideos: number = 0, totalPpts: number = 0) => {
    const moduleProgress = progress[moduleId];
    if (!moduleProgress) return false;
    
    const totalItems = totalVideos + totalPpts;
    if (totalItems === 0) return false;
    
    const completedItems = moduleProgress.videosCompleted.length + moduleProgress.pptsCompleted.length;
    return completedItems >= totalItems;
  }, [progress]);

  const isAllModulesComplete = useCallback(() => {
    const moduleIds = ['ai-fundamentals', 'ai-insurance', 'ai-compliance', 'ai-ethics', 'ai-implementation'];
    const itemsPerModule = 5; // 3 videos + 2 PPTs per module
    
    return moduleIds.every(id => {
      const moduleProgress = progress[id];
      if (!moduleProgress) return false;
      const completedItems = moduleProgress.videosCompleted.length + moduleProgress.pptsCompleted.length;
      return completedItems >= itemsPerModule;
    });
  }, [progress]);

  const getModuleProgress = useCallback((moduleId: string, totalVideos: number = 0, totalPpts: number = 0): number => {
    const moduleProgress = progress[moduleId];
    if (!moduleProgress) return 0;
    
    const totalItems = totalVideos + totalPpts;
    if (totalItems === 0) return 0;
    
    const completedItems = moduleProgress.videosCompleted.length + moduleProgress.pptsCompleted.length;
    return Math.round((completedItems / totalItems) * 100);
  }, [progress]);

  const getTotalProgress = useCallback((): number => {
    // Calculate progress across all modules
    // Assuming each module has 3 videos and 2 PPTs (5 items total) for now
    const moduleIds = ['ai-fundamentals', 'ai-insurance', 'ai-compliance', 'ai-ethics', 'ai-implementation'];
    const itemsPerModule = 5; // 3 videos + 2 PPTs
    const totalItems = moduleIds.length * itemsPerModule; // 25 total items
    
    const completedItems = moduleIds.reduce((sum, id) => {
      const moduleProgress = progress[id];
      if (!moduleProgress) return sum;
      return sum + moduleProgress.videosCompleted.length + moduleProgress.pptsCompleted.length;
    }, 0);
    
    return Math.round((completedItems / totalItems) * 100);
  }, [progress]);

  return (
    <ProgressContext.Provider value={{
      progress,
      markVideoComplete,
      markPptComplete,
      isModuleComplete,
      isAllModulesComplete,
      getModuleProgress,
      getTotalProgress,
      loadUserProgress,
    }}>
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  const context = useContext(ProgressContext);
  if (context === undefined) {
    throw new Error('useProgress must be used within a ProgressProvider');
  }
  return context;
}

