'use client';

import { useState, useEffect } from 'react';
import { Persona } from '@/lib/types';

interface SavedPanel {
  _id: string;
  name: string;
  personas: Persona[];
  createdAt: string;
}

interface Props {
  onLoadPanel: (personas: Persona[]) => void;
  currentPersonas?: Persona[]; // Optional: to show which panel is currently active
}

export default function SavedPanels({ onLoadPanel, currentPersonas }: Props) {
  const [panels, setPanels] = useState<SavedPanel[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingPanelId, setLoadingPanelId] = useState<string | null>(null);

  useEffect(() => {
    fetchPanels();
    // Refresh every 10 seconds
    const interval = setInterval(fetchPanels, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchPanels = async () => {
    try {
      const res = await fetch('/api/panels');
      const data = await res.json();
      setPanels(data.panels || []);
    } catch (error) {
      console.error('Failed to fetch panels:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadPanel = async (panel: SavedPanel) => {
    setLoadingPanelId(panel._id);
    try {
      onLoadPanel(panel.personas);
      // Show success feedback
      setTimeout(() => setLoadingPanelId(null), 1000);
    } catch (error) {
      console.error('Failed to load panel:', error);
      setLoadingPanelId(null);
    }
  };

  const deletePanel = async (id: string) => {
    if (!confirm('Delete this panel?')) return;
    
    try {
      await fetch(`/api/panels/${id}`, { method: 'DELETE' });
      setPanels(panels.filter(p => p._id !== id));
    } catch (error) {
      console.error('Failed to delete panel:', error);
    }
  };

  // Check if a panel matches the current personas
  const isPanelActive = (panel: SavedPanel): boolean => {
    if (!currentPersonas || currentPersonas.length === 0) return false;
    if (panel.personas.length !== currentPersonas.length) return false;
    // Simple check: compare first persona ID
    return panel.personas[0]?.id === currentPersonas[0]?.id;
  };

  if (loading) {
    return (
      <div className="bg-white/60 backdrop-blur-xl rounded-3xl p-6 shadow-xl border border-white/20">
        <div className="animate-pulse">Loading saved panels...</div>
      </div>
    );
  }

  return (
    <div className="bg-white/60 backdrop-blur-xl rounded-3xl p-6 shadow-xl border border-white/20">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-gray-900">Saved Panels & Personas</h2>
        <button
          onClick={fetchPanels}
          className="text-sm text-blue-600 hover:text-blue-700"
        >
          🔄 Refresh
        </button>
      </div>
      
      {panels.length === 0 ? (
        <p className="text-sm text-gray-600">No saved panels or personas yet</p>
      ) : (
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {panels.map(panel => {
            const isActive = isPanelActive(panel);
            const isLoading = loadingPanelId === panel._id;
            
            return (
              <div
                key={panel._id}
                className={`p-3 rounded-xl border transition-all ${
                  isActive 
                    ? 'bg-blue-50 border-blue-300 shadow-md' 
                    : 'bg-white/80 border-gray-200 hover:shadow-md'
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-gray-900 text-sm">{panel.name}</h3>
                      {panel.personas.length === 1 && (
                        <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs rounded-full font-medium">
                          Single
                        </span>
                      )}
                      {isActive && (
                        <span className="px-2 py-0.5 bg-blue-500 text-white text-xs rounded-full">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-600 mt-1">
                      {panel.personas.length} {panel.personas.length === 1 ? 'persona' : 'personas'} • {new Date(panel.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => loadPanel(panel)}
                    disabled={isLoading || isActive}
                    className={`flex-1 px-3 py-1.5 rounded-lg text-xs transition-all ${
                      isActive
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : isLoading
                        ? 'bg-blue-400 text-white cursor-wait'
                        : 'bg-blue-500 text-white hover:bg-blue-600'
                    }`}
                  >
                    {isLoading ? 'Loading...' : isActive ? 'Active' : 'Load'}
                  </button>
                  <button
                    onClick={() => deletePanel(panel._id)}
                    className="px-3 py-1.5 bg-red-500 text-white rounded-lg text-xs hover:bg-red-600 transition-all"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
