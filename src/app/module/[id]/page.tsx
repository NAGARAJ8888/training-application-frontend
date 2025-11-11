"use client";

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { FaArrowLeft, FaPlay, FaCheckCircle, FaFilePowerpoint, FaVideo, FaClock, FaFileAlt, FaMoon, FaSun, FaDownload, FaSpinner, FaEye } from 'react-icons/fa';
import { useAuth } from '@/contexts/AuthContext';
import { useProgress } from '@/contexts/ProgressContext';
import { useTheme } from '@/contexts/ThemeContext';
import { modules } from '@/data/modules';
import { getVideos, getPPTs, getVideoStreamUrl, getPPTDownloadUrl, Video as ApiVideo, PPT as ApiPPT } from '@/lib/client-api';
import Link from 'next/link';
import { toast } from 'react-toastify';

export default function ModulePage() {
  const { id } = useParams();
  const { isAuthenticated, user } = useAuth();
  const { markVideoComplete, markPptComplete, progress, loadUserProgress } = useProgress();
  const { isDarkMode, toggleDarkMode } = useTheme();
  const router = useRouter();
  const [selectedContent, setSelectedContent] = useState<{ type: 'video' | 'ppt', id: string } | null>(null);
  const [videos, setVideos] = useState<ApiVideo[]>([]);
  const [ppts, setPpts] = useState<ApiPPT[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoLoading, setVideoLoading] = useState(false);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [pptUrl, setPptUrl] = useState<string | null>(null);
  const [pptLoading, setPptLoading] = useState(false);
  const [pptError, setPptError] = useState<string | null>(null);
  const [downloadingPPT, setDownloadingPPT] = useState<string | null>(null);

  const module = modules.find(m => m.id === id);

  // Load user-specific progress when component mounts or user changes
  useEffect(() => {
    if (user?.id) {
      loadUserProgress(user.id);
    }
  }, [user?.id, loadUserProgress]);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/');
    }
  }, [isAuthenticated, router]);

  // Fetch videos and PPTs from API
  useEffect(() => {
    const fetchContent = async () => {
      if (!module || !isAuthenticated) return;
      
      setLoading(true);
      setError(null);
      
      try {
        // Fetch videos for this module
        const fetchedVideos = await getVideos({ type: 'module', moduleId: module.id });
        setVideos(fetchedVideos);
        
        // Fetch PPTs for this module
        const fetchedPpts = await getPPTs(module.id);
        setPpts(fetchedPpts);
      } catch (err: any) {
        console.error('Error fetching content:', err);
        setError(err.message || 'Failed to load content');
      } finally {
        setLoading(false);
      }
    };

    fetchContent();
  }, [module, isAuthenticated]);

  // Fetch video stream when video is selected
  useEffect(() => {
    let currentVideoUrl: string | null = null;

    const fetchVideoStream = async () => {
      if (selectedContent?.type !== 'video') {
        setVideoUrl(null);
        return;
      }

      setVideoLoading(true);
      setVideoError(null);

      try {
        const token = localStorage.getItem('access_token');
        if (!token) {
          throw new Error('No authentication token found');
        }

        const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';
        const streamUrl = `${API_BASE_URL}/videos/${selectedContent.id}/stream`;
        
        console.log('Fetching video from:', streamUrl);
        console.log('Video ID:', selectedContent.id);
        
        const response = await fetch(streamUrl, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        console.log('Response status:', response.status);
        console.log('Response headers:', Object.fromEntries(response.headers.entries()));

        if (!response.ok) {
          const errorText = await response.text().catch(() => response.statusText);
          console.error('Error response:', errorText);
          throw new Error(`Failed to load video: ${response.status} ${response.statusText}`);
        }

        const contentType = response.headers.get('content-type');
        console.log('Content type:', contentType);

        const blob = await response.blob();
        console.log('Blob size:', blob.size, 'bytes');
        console.log('Blob type:', blob.type);
        
        const url = URL.createObjectURL(blob);
        currentVideoUrl = url;
        setVideoUrl(url);
        console.log('Video blob URL created successfully');
      } catch (err: any) {
        console.error('Error loading video:', err);
        setVideoError(err.message || 'Failed to load video');
      } finally {
        setVideoLoading(false);
      }
    };

    fetchVideoStream();

    // Cleanup function to revoke blob URL
    return () => {
      if (currentVideoUrl) {
        URL.revokeObjectURL(currentVideoUrl);
      }
    };
  }, [selectedContent]);

  // Fetch PPT/PDF when PPT is selected
  useEffect(() => {
    let currentPptUrl: string | null = null;

    const fetchPPTStream = async () => {
      if (selectedContent?.type !== 'ppt') {
        setPptUrl(null);
        return;
      }

      setPptLoading(true);
      setPptError(null);

      try {
        const token = localStorage.getItem('access_token');
        if (!token) {
          throw new Error('No authentication token found');
        }

        const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';
        const downloadUrl = `${API_BASE_URL}/ppts/${selectedContent.id}/download`;

        console.log('Fetching PPT from:', downloadUrl);

        const response = await fetch(downloadUrl, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          const errorText = await response.text().catch(() => response.statusText);
          console.error('Error response:', errorText);
          throw new Error(`Failed to load PPT: ${response.status} ${response.statusText}`);
        }

        const blob = await response.blob();
        console.log('PPT blob size:', blob.size, 'bytes');
        console.log('PPT blob type:', blob.type);
        
        const url = URL.createObjectURL(blob);
        currentPptUrl = url;
        setPptUrl(url);
        console.log('PPT blob URL created successfully');
      } catch (err: any) {
        console.error('Error loading PPT:', err);
        setPptError(err.message || 'Failed to load PPT');
      } finally {
        setPptLoading(false);
      }
    };

    fetchPPTStream();

    // Cleanup function to revoke blob URL
    return () => {
      if (currentPptUrl) {
        URL.revokeObjectURL(currentPptUrl);
      }
    };
  }, [selectedContent]);

  if (!isAuthenticated || !module) {
    return null;
  }

  const moduleProgress = progress[module.id as string] || { videosCompleted: [], pptsCompleted: [] };

  const handleContentClick = (type: 'video' | 'ppt', contentId: string) => {
    setSelectedContent({ type, id: contentId });
  };

  const handleVideoComplete = (videoId: string) => {
    if (module) {
      markVideoComplete(module.id, videoId);
    }
  };

  const handlePPTView = (pptId: string) => {
    if (module) {
      // Mark PPT as complete after 5 seconds of viewing
      setTimeout(() => {
        markPptComplete(module.id, pptId);
      }, 5000);
    }
  };

  const handleDownloadPPT = async (pptId: string) => {
    setDownloadingPPT(pptId);
    
    try {
      const token = localStorage.getItem('access_token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';
      const downloadUrl = `${API_BASE_URL}/ppts/${pptId}/download`;

      console.log('Downloading PPT from:', downloadUrl);

      // Fetch the file with authentication
      const response = await fetch(downloadUrl, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorText = await response.text().catch(() => response.statusText);
        console.error('Download error:', errorText);
        throw new Error(`Failed to download: ${response.status} ${response.statusText}`);
      }

      // Get filename from Content-Disposition header or use default
      const contentDisposition = response.headers.get('content-disposition');
      let filename = 'presentation.pptx';
      
      if (contentDisposition) {
        const matches = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/.exec(contentDisposition);
        if (matches != null && matches[1]) {
          filename = matches[1].replace(/['"]/g, '');
        }
      }

      // Get the PPT info to use as filename if available
      const ppt = ppts.find(p => p.id === pptId);
      if (ppt?.fileName) {
        filename = ppt.fileName;
      }

      // Create blob from response
      const blob = await response.blob();
      console.log('Downloaded blob size:', blob.size, 'bytes');

      // Create temporary URL and trigger download
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Clean up the blob URL
      setTimeout(() => URL.revokeObjectURL(url), 100);
      
      console.log('PPT download started successfully');
    } catch (err: any) {
      console.error('Error downloading PPT:', err);
      toast.error(`Failed to download presentation: ${err.message}`);
    } finally {
      setDownloadingPPT(null);
    }
  };

  const selectedVideo = selectedContent?.type === 'video' ? videos.find(v => v.id === selectedContent.id) : null;
  const selectedPPT = selectedContent?.type === 'ppt' ? ppts.find(p => p.id === selectedContent.id) : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-primary-50/30 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 transition-colors duration-300">
      {/* Header */}
      <header className="bg-gradient-to-r from-primary-600 via-primary-500 to-secondary-600 dark:from-primary-700 dark:via-primary-600 dark:to-secondary-700 border-b border-primary-700/20 dark:border-primary-800/30 sticky top-0 z-50 shadow-lg">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/dashboard">
              <button className="flex items-center gap-2 text-white/90 hover:text-white transition-all hover:gap-3">
                <FaArrowLeft /> Back to Dashboard
              </button>
            </Link>
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-xl hover:bg-white/10 transition-all text-white/90 hover:text-white"
              aria-label="Toggle dark mode"
            >
              {isDarkMode ? <FaSun className="text-xl" /> : <FaMoon className="text-xl" />}
            </button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Module Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-xl rounded-3xl p-8 mb-8 shadow-2xl border border-white/20 dark:border-gray-700/20"
        >
          <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r ${module.color} text-white text-sm font-medium mb-4`}>
            <FaClock />
            <span>~2 hours</span>
          </div>
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
            {module.title}
          </h1>
          <p className="text-gray-700 dark:text-gray-300 text-lg mb-6">{module.description}</p>
          
          {loading ? (
            <div className="flex items-center gap-4 text-sm">
              <FaSpinner className="animate-spin text-primary-600 dark:text-primary-400" />
              <span className="text-gray-600 dark:text-gray-400">Loading content...</span>
            </div>
          ) : error ? (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 text-red-700 dark:text-red-400">
              {error}
            </div>
          ) : (
            <div className="flex items-center gap-6 text-sm">
              <div className="flex items-center gap-2 px-4 py-2 bg-primary-50 dark:bg-primary-900/30 rounded-xl text-primary-700 dark:text-primary-300">
                <FaVideo />
                <span className="font-medium">{videos.length} Videos</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-secondary-50 dark:bg-secondary-900/30 rounded-xl text-secondary-700 dark:text-secondary-300">
                <FaFilePowerpoint />
                <span className="font-medium">{ppts.length} Presentations</span>
              </div>
            </div>
          )}
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Content List */}
          <div className="lg:col-span-1 space-y-6">
            {/* Videos Section */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-white/20 dark:border-gray-700/20"
            >
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center">
                  <FaVideo className="text-white text-sm" />
                </div>
                <span className="bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">Videos</span>
              </h2>
              <div className="space-y-3">
                {loading ? (
                  <div className="flex items-center justify-center py-8">
                    <FaSpinner className="animate-spin text-primary-600 dark:text-primary-400 text-2xl" />
                  </div>
                ) : videos.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    No videos available
                  </div>
                ) : (
                  videos.map((video, index) => {
                    const isCompleted = moduleProgress.videosCompleted.includes(video.id);
                    const isSelected = selectedContent?.type === 'video' && selectedContent?.id === video.id;
                    
                    return (
                      <motion.button
                        key={video.id}
                        whileHover={{ x: 5, scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleContentClick('video', video.id)}
                        className={`w-full text-left p-4 rounded-xl transition-all ${
                          isSelected
                            ? 'bg-gradient-to-r from-primary-50 to-secondary-50 dark:from-primary-900/40 dark:to-secondary-900/40 border-2 border-primary-500 dark:border-primary-400 shadow-md'
                            : 'bg-white/60 dark:bg-gray-700/60 hover:bg-white dark:hover:bg-gray-700 border-2 border-transparent hover:shadow-md'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                            isCompleted ? 'bg-green-100 dark:bg-green-900/40' : 'bg-primary-100 dark:bg-primary-900/40'
                          }`}>
                            {isCompleted ? (
                              <FaCheckCircle className="text-green-600 dark:text-green-400" />
                            ) : (
                              <FaPlay className="text-primary-600 dark:text-primary-400" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-gray-900 dark:text-white mb-1 line-clamp-2">{video.title}</div>
                            <div className="text-xs text-gray-600 dark:text-gray-400">{video.duration}</div>
                          </div>
                        </div>
                      </motion.button>
                    );
                  })
                )}
              </div>
            </motion.div>

            {/* PPTs Section */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-white/20 dark:border-gray-700/20"
            >
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-secondary-500 to-secondary-600 flex items-center justify-center">
                  <FaFilePowerpoint className="text-white text-sm" />
                </div>
                <span className="bg-gradient-to-r from-secondary-600 to-primary-600 bg-clip-text text-transparent">Presentations</span>
              </h2>
              <div className="space-y-3">
                {loading ? (
                  <div className="flex items-center justify-center py-8">
                    <FaSpinner className="animate-spin text-secondary-600 dark:text-secondary-400 text-2xl" />
                  </div>
                ) : ppts.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    No presentations available
                  </div>
                ) : (
                  ppts.map((ppt, index) => {
                    const isCompleted = moduleProgress.pptsCompleted.includes(ppt.id);
                    const isSelected = selectedContent?.type === 'ppt' && selectedContent?.id === ppt.id;
                    
                    return (
                      <motion.button
                        key={ppt.id}
                        whileHover={{ x: 5, scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleContentClick('ppt', ppt.id)}
                        className={`w-full text-left p-4 rounded-xl transition-all ${
                          isSelected
                            ? 'bg-gradient-to-r from-secondary-50 to-primary-50 dark:from-secondary-900/40 dark:to-primary-900/40 border-2 border-secondary-500 dark:border-secondary-400 shadow-md'
                            : 'bg-white/60 dark:bg-gray-700/60 hover:bg-white dark:hover:bg-gray-700 border-2 border-transparent hover:shadow-md'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                            isCompleted ? 'bg-green-100 dark:bg-green-900/40' : 'bg-secondary-100 dark:bg-secondary-900/40'
                          }`}>
                            {isCompleted ? (
                              <FaCheckCircle className="text-green-600 dark:text-green-400" />
                            ) : (
                              <FaFileAlt className="text-secondary-600 dark:text-secondary-400" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-gray-900 dark:text-white mb-1 line-clamp-2">{ppt.title}</div>
                            <div className="text-xs text-gray-600 dark:text-gray-400">{ppt.slides} slides</div>
                          </div>
                        </div>
                      </motion.button>
                    );
                  })
                )}
              </div>
            </motion.div>
          </div>

          {/* Content Viewer */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="lg:col-span-2"
          >
            <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl p-8 shadow-lg sticky top-24 border border-white/20 dark:border-gray-700/20">
              {selectedContent ? (
                <div>
                  {selectedContent.type === 'video' && selectedVideo ? (
                    <div>
                      <div className="aspect-video bg-black rounded-xl mb-6 overflow-hidden relative">
                        {videoLoading ? (
                          <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
                            <div className="text-center">
                              <FaSpinner className="animate-spin text-white text-4xl mx-auto mb-4" />
                              <p className="text-white">Loading video...</p>
                            </div>
                          </div>
                        ) : videoError ? (
                          <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
                            <div className="text-center px-4">
                              <FaVideo className="text-red-500 text-4xl mx-auto mb-4" />
                              <p className="text-white mb-2">Failed to load video</p>
                              <p className="text-gray-400 text-sm mb-4">{videoError}</p>
                              <button
                                onClick={() => {
                                  setVideoError(null);
                                  setSelectedContent({ ...selectedContent! });
                                }}
                                className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors"
                              >
                                Try Again
                              </button>
                            </div>
                          </div>
                        ) : videoUrl ? (
                          <video
                            key={selectedVideo.id}
                            controls
                            className="w-full h-full"
                            autoPlay
                            controlsList="nodownload"
                            src={videoUrl}
                            onError={(e) => {
                              console.error('Video playback error:', e);
                              setVideoError('Video playback failed');
                            }}
                            onEnded={() => handleVideoComplete(selectedVideo.id)}
                          >
                            Your browser does not support the video tag.
                          </video>
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
                            <div className="text-center">
                              <FaPlay className="text-white text-4xl mx-auto mb-4" />
                              <p className="text-white">Preparing video...</p>
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="prose max-w-none">
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                          {selectedVideo.title}
                        </h3>
                        <div className="flex items-center gap-4 mb-4">
                          <span className="inline-flex items-center gap-2 px-3 py-1 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded-lg text-sm">
                            <FaClock />
                            {selectedVideo.duration}
                          </span>
                          {selectedVideo.fileName && (
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              {selectedVideo.fileName}
                            </span>
                          )}
                        </div>
                        <p className="text-gray-600 dark:text-gray-400">
                          This video covers important concepts related to {module.title}. 
                          Watch carefully and take notes as needed.
                        </p>
                      </div>
                    </div>
                  ) : selectedContent.type === 'ppt' && selectedPPT ? (
                    <div>
                      <div className="aspect-video bg-black rounded-xl mb-6 overflow-hidden relative">
                        {pptLoading ? (
                          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-secondary-100 to-primary-100 dark:from-secondary-900/30 dark:to-primary-900/30">
                            <div className="text-center">
                              <FaSpinner className="animate-spin text-secondary-600 dark:text-secondary-400 text-4xl mx-auto mb-4" />
                              <p className="text-gray-700 dark:text-gray-300">Loading presentation...</p>
                            </div>
                          </div>
                        ) : pptError ? (
                          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-secondary-100 to-primary-100 dark:from-secondary-900/30 dark:to-primary-900/30">
                            <div className="text-center px-4">
                              <FaFilePowerpoint className="text-red-500 text-4xl mx-auto mb-4" />
                              <p className="text-gray-900 dark:text-white mb-2 font-medium">Failed to load presentation</p>
                              <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">{pptError}</p>
                              <button
                                onClick={() => {
                                  setPptError(null);
                                  setSelectedContent({ ...selectedContent! });
                                }}
                                className="px-4 py-2 bg-secondary-600 hover:bg-secondary-700 text-white rounded-lg transition-colors"
                              >
                                Try Again
                              </button>
                            </div>
                          </div>
                        ) : pptUrl ? (
                          <iframe
                            key={selectedPPT.id}
                            src={pptUrl}
                            className="w-full h-full border-0"
                            title={selectedPPT.title}
                            onLoad={() => handlePPTView(selectedPPT.id)}
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-secondary-100 to-primary-100 dark:from-secondary-900/30 dark:to-primary-900/30">
                            <div className="text-center">
                              <FaFilePowerpoint className="text-secondary-600 dark:text-secondary-400 text-4xl mx-auto mb-4" />
                              <p className="text-gray-700 dark:text-gray-300">Preparing presentation...</p>
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="prose max-w-none">
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                          {selectedPPT.title}
                        </h3>
                        <div className="flex items-center gap-4 mb-4 flex-wrap">
                          <span className="inline-flex items-center gap-2 px-3 py-1 bg-secondary-100 dark:bg-secondary-900/30 text-secondary-700 dark:text-secondary-300 rounded-lg text-sm">
                            <FaFileAlt />
                            {selectedPPT.slides} slides
                          </span>
                          {selectedPPT.fileName && (
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              {selectedPPT.fileName}
                            </span>
                          )}
                          {selectedPPT.fileSize && (
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              {(selectedPPT.fileSize / 1024 / 1024).toFixed(2)} MB
                            </span>
                          )}
                          <button
                            onClick={() => handleDownloadPPT(selectedPPT.id)}
                            disabled={downloadingPPT === selectedPPT.id}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-secondary-600 to-secondary-700 hover:from-secondary-700 hover:to-secondary-800 text-white rounded-lg font-medium transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {downloadingPPT === selectedPPT.id ? (
                              <>
                                <FaSpinner className="animate-spin text-sm" />
                                Downloading...
                              </>
                            ) : (
                              <>
                                <FaDownload className="text-sm" />
                                Download
                              </>
                            )}
                          </button>
                        </div>
                        <p className="text-gray-600 dark:text-gray-400">
                          This presentation contains {selectedPPT.slides} slides covering key topics in {module.title}.
                          You can view it above or download it to your device.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-20">
                      <FaSpinner className="animate-spin text-primary-600 dark:text-primary-400 text-4xl mx-auto mb-4" />
                      <p className="text-gray-500 dark:text-gray-400">Loading content...</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-20">
                  <div className="text-gray-400 dark:text-gray-600 text-6xl mb-4">
                    <FaPlay className="mx-auto" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-400 mb-2">
                    Select Content to Begin
                  </h3>
                  <p className="text-gray-500 dark:text-gray-500">
                    Choose a video or presentation from the sidebar to start learning
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

