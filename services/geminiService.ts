import { GoogleGenAI } from '@google/genai';
import { VIDEO_GENERATION_MODEL, VIDEO_POLLING_INTERVAL_MS, GEN_VIDEO_MESSAGES } from '../constants';
import { ApiResponse, OperationType, VideoAspectRatio } from '../types';

interface GenerateVideoParams {
  prompt: string;
  aspectRatio: VideoAspectRatio;
  onLoadingMessageChange: (message: string) => void;
}

// Function to check and prompt for API key selection
async function ensureApiKeySelected(): Promise<boolean> {
  // Check if window.aistudio exists and has the required methods
  if (typeof window !== 'undefined' && window.aistudio && typeof window.aistudio.hasSelectedApiKey === 'function' && typeof window.aistudio.openSelectKey === 'function') {
    const hasKey = await window.aistudio.hasSelectedApiKey();
    if (!hasKey) {
      console.log('No API key selected. Opening selection dialog.');
      await window.aistudio.openSelectKey();
      // Assume success after opening the dialog to mitigate race conditions
      return true;
    }
    return true;
  } else {
    console.warn('window.aistudio.hasSelectedApiKey or window.aistudio.openSelectKey not available. Ensure environment is correctly configured for API key selection.');
    // In a development environment without the aistudio context, we'll proceed
    // assuming process.env.API_KEY is manually set or available.
    if (!process.env.API_KEY) {
      console.error('API_KEY is not defined. Video generation will fail without an API key.');
      return false;
    }
    return true;
  }
}

let currentMessageIndex = 0;

function getNextLoadingMessage() {
  const message = GEN_VIDEO_MESSAGES[currentMessageIndex];
  currentMessageIndex = (currentMessageIndex + 1) % GEN_VIDEO_MESSAGES.length;
  return message;
}

export async function generateVideo({ prompt, aspectRatio, onLoadingMessageChange }: GenerateVideoParams): Promise<ApiResponse> {
  try {
    const apiKeyAvailable = await ensureApiKeySelected();
    if (!apiKeyAvailable) {
      return { success: false, message: 'API key not available or selected.' };
    }

    // Create a new GoogleGenAI instance right before making an API call
    // to ensure it always uses the most up-to-date API key from the dialog.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

    onLoadingMessageChange(getNextLoadingMessage());

    let operation: OperationType = await ai.models.generateVideos({
      model: VIDEO_GENERATION_MODEL,
      prompt: prompt,
      config: {
        numberOfVideos: 1,
        resolution: '720p', // Sticking to 720p as 1080p generation can be slower
        aspectRatio: aspectRatio,
      },
    });

    onLoadingMessageChange(getNextLoadingMessage());

    // Poll for operation completion
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, VIDEO_POLLING_INTERVAL_MS));
      operation = await ai.operations.getVideosOperation({ operation: operation });
      onLoadingMessageChange(getNextLoadingMessage());
    }

    if (operation.response?.generatedVideos?.[0]?.video?.uri) {
      const downloadLink = operation.response.generatedVideos[0].video.uri;
      // Append API key for fetching the video
      const videoUri = `${downloadLink}&key=${process.env.API_KEY}`;
      return { success: true, videoUri: videoUri };
    } else if (operation.error) {
      const errorMessage = operation.error.message || 'An unknown error occurred during video generation.';
      console.error('Video generation failed:', errorMessage);

      // Handle specific error for API key
      if (errorMessage.includes("Requested entity was not found.")) {
        console.warn("API key might be invalid or expired. Prompting user to re-select.");
        if (typeof window !== 'undefined' && window.aistudio && typeof window.aistudio.openSelectKey === 'function') {
          await window.aistudio.openSelectKey();
          return { success: false, message: 'API key might be invalid. Please select your API key again from the dialog.' };
        }
      }
      return { success: false, message: `Video generation failed: ${errorMessage}` };
    } else {
      return { success: false, message: 'Video generation completed, but no video URI was returned.' };
    }
  } catch (error: any) {
    console.error('Error in generateVideo service:', error);
    const errorMessage = error.message || 'An unexpected error occurred.';
    
    // Check if the error is related to API key not being set
    if (errorMessage.includes("API key not set") || errorMessage.includes("401 UNAUTHENTICATED")) {
      console.warn("API key error detected. Prompting user to select a key.");
      if (typeof window !== 'undefined' && window.aistudio && typeof window.aistudio.openSelectKey === 'function') {
        await window.aistudio.openSelectKey();
        return { success: false, message: 'Please select your API key from the dialog.' };
      }
    }

    return { success: false, message: `Failed to generate video: ${errorMessage}` };
  }
}