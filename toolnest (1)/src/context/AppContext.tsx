import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { AuthUser, authService } from '../services/authService';
import { HistoryEntry, historyService } from '../services/historyService';
import { WorkflowPreset, favoriteService } from '../services/favoriteService';
import { API_BASE_URL } from '../config/api';
import {
  PREVIEW_FAVORITE_IDS,
  PREVIEW_HISTORY_ENTRIES,
  PREVIEW_USER,
  PREVIEW_WORKFLOW_PRESETS,
} from '../data/mockUserPreview';
import { getToolById } from '../data/tools';

interface AppContextValue {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  user: AuthUser | null;
  isAuthenticated: boolean;
  favorites: string[];
  history: HistoryEntry[];
  saveHistoryEnabled: boolean;
  setSaveHistoryEnabled: (enabled: boolean) => void;
  workflowPresets: WorkflowPreset[];
  authModalOpen: boolean;
  openAuthModal: (pendingToolId?: string) => void;
  closeAuthModal: () => void;
  cookieModalOpen: boolean;
  openCookieModal: () => void;
  closeCookieModal: () => void;
  loginDemoOrApi: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  loginWithGooglePreview: () => Promise<void>;
  registerUser: (name: string, email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logoutUser: () => void;
  updateProfileLocalOrApi: (name: string, email: string) => Promise<void>;
  toggleFavorite: (toolId: string) => void;
  isFavorite: (toolId: string) => boolean;
  addHistoryEntry: (toolId: string, summary: string) => void;
  clearHistory: () => void;
  createWorkflowPreset: (name: string, toolIds: string[]) => void;
  deleteWorkflowPreset: (id: string) => void;
  guestModeAllowed: boolean;
  allowGuestFavorites: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('toolnest_theme');
    return saved === 'dark' ? 'dark' : 'light';
  });

  const [user, setUser] = useState<AuthUser | null>(() => {
    const saved = localStorage.getItem('toolnest_user');
    if (saved) {
      try {
        return JSON.parse(saved) as AuthUser;
      } catch {
        return null;
      }
    }
    return null;
  });

  const [guestModeAllowed, setGuestModeAllowed] = useState<boolean>(() => {
    return localStorage.getItem('toolnest_guest_favs') === 'true';
  });

  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem('toolnest_favorites');
    if (saved) {
      try {
        return JSON.parse(saved) as string[];
      } catch {
        return [];
      }
    }
    return [];
  });

  const [history, setHistory] = useState<HistoryEntry[]>(() => {
    const saved = localStorage.getItem('toolnest_history');
    if (saved) {
      try {
        return JSON.parse(saved) as HistoryEntry[];
      } catch {
        return PREVIEW_HISTORY_ENTRIES;
      }
    }
    return PREVIEW_HISTORY_ENTRIES;
  });

  const [saveHistoryEnabled, setSaveHistoryEnabled] = useState<boolean>(() => {
    return localStorage.getItem('toolnest_save_history') !== 'false';
  });

  const [workflowPresets, setWorkflowPresets] = useState<WorkflowPreset[]>(() => {
    const saved = localStorage.getItem('toolnest_workflows');
    if (saved) {
      try {
        return JSON.parse(saved) as WorkflowPreset[];
      } catch {
        return PREVIEW_WORKFLOW_PRESETS;
      }
    }
    return PREVIEW_WORKFLOW_PRESETS;
  });

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [pendingFavToolId, setPendingFavToolId] = useState<string | null>(null);
  const [cookieModalOpen, setCookieModalOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('toolnest_theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('toolnest_favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('toolnest_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem('toolnest_save_history', String(saveHistoryEnabled));
  }, [saveHistoryEnabled]);

  useEffect(() => {
    localStorage.setItem('toolnest_workflows', JSON.stringify(workflowPresets));
  }, [workflowPresets]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const openAuthModal = useCallback((pendingToolId?: string) => {
    setPendingFavToolId(pendingToolId || null);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
    setPendingFavToolId(null);
  }, []);

  const openCookieModal = useCallback(() => setCookieModalOpen(true), []);
  const closeCookieModal = useCallback(() => setCookieModalOpen(false), []);

  const loginDemoOrApi = useCallback(
    async (email: string, password: string): Promise<{ ok: boolean; error?: string }> => {
      if (API_BASE_URL) {
        try {
          const res = await authService.login({ email, password });
          localStorage.setItem('toolnest_auth_token', res.token);
          localStorage.setItem('toolnest_user', JSON.stringify(res.user));
          setUser(res.user);
          return { ok: true };
        } catch {
          // Fallback to preview session when backend server is not yet running
        }
      }
      const nextUser: AuthUser = {
        ...PREVIEW_USER,
        email: email || PREVIEW_USER.email,
        name: email.split('@')[0]?.replace(/[._]/g, ' ') || PREVIEW_USER.name,
      };
      localStorage.setItem('toolnest_user', JSON.stringify(nextUser));
      setUser(nextUser);
      if (favorites.length === 0) {
        setFavorites(PREVIEW_FAVORITE_IDS);
      }
      return { ok: true };
    },
    [favorites.length]
  );

  const loginWithGooglePreview = useCallback(async () => {
    localStorage.setItem('toolnest_user', JSON.stringify(PREVIEW_USER));
    setUser(PREVIEW_USER);
    if (favorites.length === 0) {
      setFavorites(PREVIEW_FAVORITE_IDS);
    }
  }, [favorites.length]);

  const registerUser = useCallback(
    async (name: string, email: string, password: string): Promise<{ ok: boolean; error?: string }> => {
      if (API_BASE_URL) {
        try {
          const res = await authService.register({ name, email, password });
          localStorage.setItem('toolnest_auth_token', res.token);
          localStorage.setItem('toolnest_user', JSON.stringify(res.user));
          setUser(res.user);
          return { ok: true };
        } catch {
          // Fallback to preview session when backend server is not yet running
        }
      }
      const nextUser: AuthUser = {
        ...PREVIEW_USER,
        name: name.trim() || PREVIEW_USER.name,
        email: email.trim() || PREVIEW_USER.email,
        emailVerified: false,
      };
      localStorage.setItem('toolnest_user', JSON.stringify(nextUser));
      setUser(nextUser);
      if (favorites.length === 0) {
        setFavorites(PREVIEW_FAVORITE_IDS.slice(0, 4));
      }
      return { ok: true };
    },
    [favorites.length]
  );

  const logoutUser = useCallback(() => {
    if (API_BASE_URL) {
      authService.logout().catch(() => {});
    }
    localStorage.removeItem('toolnest_auth_token');
    localStorage.removeItem('toolnest_user');
    setUser(null);
  }, []);

  const updateProfileLocalOrApi = useCallback(
    async (name: string, email: string) => {
      if (!user) return;
      const updated = { ...user, name, email };
      setUser(updated);
      localStorage.setItem('toolnest_user', JSON.stringify(updated));
    },
    [user]
  );

  const allowGuestFavorites = useCallback(() => {
    setGuestModeAllowed(true);
    localStorage.setItem('toolnest_guest_favs', 'true');
    if (pendingFavToolId) {
      setFavorites((prev) =>
        prev.includes(pendingFavToolId) ? prev : [...prev, pendingFavToolId]
      );
    }
    setAuthModalOpen(false);
    setPendingFavToolId(null);
  }, [pendingFavToolId]);

  const toggleFavorite = useCallback(
    (toolId: string) => {
      if (!user && !guestModeAllowed) {
        openAuthModal(toolId);
        return;
      }
      setFavorites((prev) => {
        const exists = prev.includes(toolId);
        if (user && API_BASE_URL) {
          (exists
            ? favoriteService.removeFavorite(toolId)
            : favoriteService.addFavorite(toolId)
          ).catch(() => {});
        }
        return exists ? prev.filter((id) => id !== toolId) : [...prev, toolId];
      });
    },
    [user, guestModeAllowed, openAuthModal]
  );

  const isFavorite = useCallback(
    (toolId: string) => favorites.includes(toolId),
    [favorites]
  );

  const addHistoryEntry = useCallback(
    (toolId: string, summary: string) => {
      if (!saveHistoryEnabled) return;
      const tool = getToolById(toolId);
      if (!tool) return;
      const entry: HistoryEntry = {
        id: `hist_${Date.now()}`,
        toolId,
        toolName: tool.name,
        category: tool.categoryLabel,
        summary,
        timestamp: new Date().toISOString(),
      };
      setHistory((prev) => [entry, ...prev].slice(0, 50));
      if (user && API_BASE_URL) {
        historyService
          .logRun({
            toolId,
            toolName: tool.name,
            category: tool.categoryLabel,
            summary,
          })
          .catch(() => {});
      }
    },
    [saveHistoryEnabled, user]
  );

  const clearHistory = useCallback(() => {
    setHistory([]);
    if (user && API_BASE_URL) {
      historyService.clearHistory().catch(() => {});
    }
  }, [user]);

  const createWorkflowPreset = useCallback((name: string, toolIds: string[]) => {
    const preset: WorkflowPreset = {
      id: `wf_${Date.now()}`,
      name,
      toolIds,
      createdAt: new Date().toISOString(),
    };
    setWorkflowPresets((prev) => [preset, ...prev]);
  }, []);

  const deleteWorkflowPreset = useCallback((id: string) => {
    setWorkflowPresets((prev) => prev.filter((w) => w.id !== id));
  }, []);

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        user,
        isAuthenticated: Boolean(user),
        favorites,
        history,
        saveHistoryEnabled,
        setSaveHistoryEnabled,
        workflowPresets,
        authModalOpen,
        openAuthModal,
        closeAuthModal,
        cookieModalOpen,
        openCookieModal,
        closeCookieModal,
        loginDemoOrApi,
        loginWithGooglePreview,
        registerUser,
        logoutUser,
        updateProfileLocalOrApi,
        toggleFavorite,
        isFavorite,
        addHistoryEntry,
        clearHistory,
        createWorkflowPreset,
        deleteWorkflowPreset,
        guestModeAllowed,
        allowGuestFavorites,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = (): AppContextValue => {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
};
