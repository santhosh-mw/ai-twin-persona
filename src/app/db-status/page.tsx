'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function DBStatus() {
  const [status, setStatus] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [panels, setPanels] = useState<any[]>([]);
  const [results, setResults] = useState<any[]>([]);

  useEffect(() => {
    testConnection();
    fetchData();
  }, []);

  const testConnection = async () => {
    try {
      const res = await fetch('/api/db-test');
      const data = await res.json();
      setStatus(data);
    } catch (error) {
      setStatus({ success: false, error: 'Failed to connect' });
    } finally {
      setLoading(false);
    }
  };

  const fetchData = async () => {
    try {
      const [panelsRes, resultsRes] = await Promise.all([
        fetch('/api/panels'),
        fetch('/api/results')
      ]);
      const panelsData = await panelsRes.json();
      const resultsData = await resultsRes.json();
      setPanels(panelsData.panels || []);
      setResults(resultsData.results || []);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6 flex justify-between items-center">
          <h1 className="text-3xl font-bold">MongoDB Status</h1>
          <Link href="/" className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
            Back to App
          </Link>
        </div>

        {/* Connection Status */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Connection Status</h2>
          {loading ? (
            <p>Testing connection...</p>
          ) : (
            <div>
              <div className={`inline-block px-4 py-2 rounded ${status?.success ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                {status?.success ? '✓ Connected' : '✗ Failed'}
              </div>
              {status?.error && (
                <div className="mt-4 p-4 bg-red-50 rounded">
                  <p className="text-red-800 font-mono text-sm">{status.error}</p>
                </div>
              )}
              {status?.success && (
                <div className="mt-4">
                  <p className="text-sm text-gray-600">Database: <span className="font-mono">meltwater</span></p>
                  <p className="text-sm text-gray-600">URI: <span className="font-mono">mongodb://localhost:27017</span></p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Panels */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Saved Panels ({panels.length})</h2>
          {panels.length === 0 ? (
            <p className="text-gray-600">No panels saved yet</p>
          ) : (
            <div className="space-y-2">
              {panels.map((panel: any) => (
                <div key={panel._id} className="p-3 bg-gray-50 rounded border">
                  <div className="font-medium">{panel.name}</div>
                  <div className="text-sm text-gray-600">
                    {panel.personas?.length || 0} personas • {new Date(panel.createdAt).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Results */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Test Results ({results.length})</h2>
          {results.length === 0 ? (
            <p className="text-gray-600">No test results yet</p>
          ) : (
            <div className="space-y-2">
              {results.map((result: any) => (
                <div key={result._id} className="p-3 bg-gray-50 rounded border">
                  <div className="text-sm italic mb-2">"{result.content?.substring(0, 100)}..."</div>
                  <div className="text-sm text-gray-600">
                    Acceptance: {result.verdict?.acceptanceRate?.toFixed(0)}% • {new Date(result.createdAt).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Refresh Button */}
        <div className="mt-6 text-center">
          <button
            onClick={() => {
              testConnection();
              fetchData();
            }}
            className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
          >
            Refresh Data
          </button>
        </div>
      </div>
    </div>
  );
}
