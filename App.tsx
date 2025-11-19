import React, { useState, useEffect, useCallback } from 'react';
import { generateVideo } from './services/geminiService';
import Button from './components/Button';
import LoadingSpinner from './components/LoadingSpinner';
import { STORY_PROMPT, ASPECT_RATIO_OPTIONS } from './constants';
import { VideoAspectRatio } from './types';

// Define the AIStudio interface explicitly
interface AIStudio {
  hasSelectedApiKey: () => Promise<boolean>;
  openSelectKey: () => Promise<void>;
}

// Extend the Window interface to include aistudio using declaration merging
declare global {
  interface Window {
    aistudio?: AIStudio;
  }
}

const App: React.FC = () => {
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [selectedAspectRatio, setSelectedAspectRatio] = useState<VideoAspectRatio>(VideoAspectRatio.SixteenNine);
  const [apiKeySelected, setApiKeySelected] = useState<boolean | null>(null);

  const checkApiKeyStatus = useCallback(async () => {
    if (typeof window !== 'undefined' && window.aistudio && typeof window.aistudio.hasSelectedApiKey === 'function') {
      try {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        setApiKeySelected(hasKey);
      } catch (err) {
        console.error("Error checking API key status:", err);
        setApiKeySelected(false);
        setError("Failed to check API key status. Please ensure the environment is correctly set up.");
      }
    } else {
      // Assume API_KEY is available via process.env in local dev/test environment
      setApiKeySelected(!!process.env.API_KEY);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/exhaustive-deps
    checkApiKeyStatus();
  }, [checkApiKeyStatus]);

  const handleGenerateVideo = useCallback(async () => {
    setError(null);
    setVideoUrl(null);
    setLoading(true);
    setLoadingMessage('');

    try {
      if (!apiKeySelected && typeof window !== 'undefined' && window.aistudio && typeof window.aistudio.openSelectKey === 'function') {
        await window.aistudio.openSelectKey();
        // Assume key selection was successful
        setApiKeySelected(true);
        // Add a small delay for the key to be potentially processed
        await new Promise(resolve => setTimeout(resolve, 500)); 
      } else if (!apiKeySelected && !process.env.API_KEY) {
        setError("API key is required. Please select an API key or ensure process.env.API_KEY is set.");
        setLoading(false);
        return;
      }

      const response = await generateVideo({
        prompt: STORY_PROMPT,
        aspectRatio: selectedAspectRatio,
        onLoadingMessageChange: setLoadingMessage,
      });

      if (response.success && response.videoUri) {
        setVideoUrl(response.videoUri);
      } else {
        setError(response.message || 'Failed to generate video.');
      }
    } catch (err: any) {
      console.error('Video generation failed:', err);
      setError(err.message || 'An unexpected error occurred during video generation.');
    } finally {
      setLoading(false);
      setLoadingMessage('');
      // After trying to generate, re-check API key status in case of an error
      checkApiKeyStatus(); 
    }
  }, [apiKeySelected, selectedAspectRatio, checkApiKeyStatus]);

  const handleSelectApiKey = useCallback(async () => {
    if (typeof window !== 'undefined' && window.aistudio && typeof window.aistudio.openSelectKey === 'function') {
      setError(null);
      try {
        await window.aistudio.openSelectKey();
        // Assume success, re-check status after a short delay
        await new Promise(resolve => setTimeout(resolve, 500));
        await checkApiKeyStatus();
      } catch (err) {
        console.error("Error opening API key selection dialog:", err);
        setError("Could not open API key selection dialog.");
        setApiKeySelected(false);
      }
    } else {
      setError("API key selection is not supported in this environment. Please ensure process.env.API_KEY is set.");
    }
  }, [checkApiKeyStatus]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 text-gray-800 flex flex-col items-center p-4 sm:p-6 md:p-8">
      <header className="w-full max-w-4xl text-center py-8">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-indigo-700 mb-4 drop-shadow-md">
          🎬 Animated Medical Story Generator
        </h1>
        <p className="text-lg sm:text-xl text-gray-600">
          Crafting heartwarming 2D animations about online medical reports.
        </p>
      </header>

      <main className="w-full max-w-4xl bg-white rounded-xl shadow-lg p-6 sm:p-8 flex flex-col items-center">
        <section className="w-full mb-8">
          <h2 className="text-2xl font-semibold text-indigo-600 mb-4">Story Outline:</h2>
          <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-200 text-gray-700 whitespace-pre-wrap text-sm sm:text-base leading-relaxed">
            {STORY_PROMPT}
          </div>
        </section>

        <section className="w-full flex flex-col sm:flex-row items-center justify-center gap-4 mb-8 sticky bottom-4 bg-white p-4 rounded-lg shadow-md z-10">
          {apiKeySelected === false && (
            <div className="flex flex-col items-center text-center p-4 bg-red-100 border border-red-300 rounded-lg sm:flex-row sm:justify-between sm:gap-4 w-full">
              <p className="text-red-700 font-medium mb-2 sm:mb-0">
                An API key is required to generate videos.
                <a 
                  href="https://ai.google.dev/gemini-api/docs/billing" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-red-700 hover:text-red-900 underline ml-1"
                >
                  Learn about billing.
                </a>
              </p>
              <Button onClick={handleSelectApiKey} variant="primary" size="md" className="shrink-0 w-full sm:w-auto">
                Select API Key
              </Button>
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center gap-4 w-full justify-center">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <label htmlFor="aspectRatio" className="text-gray-700 font-medium whitespace-nowrap">Aspect Ratio:</label>
              <select
                id="aspectRatio"
                value={selectedAspectRatio}
                onChange={(e) => setSelectedAspectRatio(e.target.value as VideoAspectRatio)}
                className="block w-full sm:w-auto p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                disabled={loading}
              >
                {ASPECT_RATIO_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <Button
              onClick={handleGenerateVideo}
              disabled={loading || apiKeySelected === false}
              className="w-full sm:w-auto mt-2 sm:mt-0"
              size="lg"
            >
              {loading ? 'Generating...' : 'Generate Video'}
            </Button>
          </div>
        </section>

        {loading && <LoadingSpinner message={loadingMessage} />}

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative w-full mb-8 text-center" role="alert">
            <strong className="font-bold">Error:</strong>
            <span className="block sm:inline ml-2">{error}</span>
          </div>
        )}

        {videoUrl && (
          <section className="w-full mb-8">
            <h2 className="text-2xl font-semibold text-indigo-600 mb-4 text-center">Your Animated Story:</h2>
            <div className="relative aspect-video bg-gray-200 rounded-lg shadow-xl overflow-hidden">
              <video controls src={videoUrl} className="w-full h-full object-contain" />
            </div>
            <p className="text-center text-gray-500 text-sm mt-2">
              (Video generation can take a few minutes. If it appears blank, try refreshing or checking your API key.)
            </p>
          </section>
        )}
      </main>

      <footer className="w-full max-w-4xl text-center py-8 text-gray-500 text-sm">
        <p>&copy; 2024 Medical Healthcare Platform. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default App;