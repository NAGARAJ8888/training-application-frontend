"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { FaBrain, FaShieldAlt, FaCheckCircle, FaBalanceScale, FaRocket, FaPlay, FaSignOutAlt, FaAward, FaChartLine, FaUpload, FaMoon, FaSun, FaTimes } from 'react-icons/fa';
import { useAuth } from '@/contexts/AuthContext';
import { useProgress } from '@/contexts/ProgressContext';
import { useTheme } from '@/contexts/ThemeContext';
import { modules } from '@/data/modules';
import { getVideos, Video, getVideoStreamUrl } from '@/lib/client-api';
import Link from 'next/link';

const iconMap: Record<string, any> = {
  brain: FaBrain,
  shield: FaShieldAlt,
  check: FaCheckCircle,
  balance: FaBalanceScale,
  rocket: FaRocket,
};

export default function DashboardPage() {
  const { user, logout, isAuthenticated } = useAuth();
  const { getTotalProgress, getModuleProgress, isAllModulesComplete, loadUserProgress } = useProgress();
  const { isDarkMode, toggleDarkMode } = useTheme();
  const router = useRouter();
  const [basicVideos, setBasicVideos] = useState<Video[]>([]);
  const [isLoadingVideos, setIsLoadingVideos] = useState(true);
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [isVideoLoading, setIsVideoLoading] = useState(true);
  const [videoBlobUrl, setVideoBlobUrl] = useState<string | null>(null);

  // Load user-specific progress when component mounts or user changes
  useEffect(() => {
    if (user?.id) {
      loadUserProgress(user.id);
    }
  }, [user?.id, loadUserProgress]);

  // Fetch basic videos from backend
  useEffect(() => {
    const fetchBasicVideos = async () => {
      try {
        setIsLoadingVideos(true);
        console.log('Fetching basic videos from backend...');
        console.log('API Base URL:', process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api');
        const videos = await getVideos({ type: 'basic' });
        console.log('Fetched basic videos:', videos);
        setBasicVideos(videos);
      } catch (error) {
        console.error('Failed to fetch basic videos:', error);
        console.error('Make sure your backend server is running!');
        setBasicVideos([]);
      } finally {
        setIsLoadingVideos(false);
      }
    };

    if (isAuthenticated) {
      fetchBasicVideos();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/');
    }
  }, [isAuthenticated, router]);

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const handleVideoClick = (video: Video) => {
    console.log('Opening video:', video);
    setVideoError(null);
    setIsVideoLoading(true);
    setVideoBlobUrl(null); // Reset blob URL
    setSelectedVideo(video);
    setIsVideoModalOpen(true);
  };

  const handleCloseVideoModal = () => {
    setIsVideoModalOpen(false);
    setSelectedVideo(null);
    setVideoError(null);
    setIsVideoLoading(true);
    // Clean up blob URL
    if (videoBlobUrl) {
      URL.revokeObjectURL(videoBlobUrl);
      setVideoBlobUrl(null);
    }
  };

  // Fetch video with proper authorization
  useEffect(() => {
    const fetchVideoBlob = async () => {
      if (!selectedVideo || !isVideoModalOpen) return;

      try {
        setIsVideoLoading(true);
        setVideoError(null);
        
        console.log('Fetching video with authorization...');
        const token = localStorage.getItem('access_token');
        
        if (!token) {
          throw new Error('No authentication token found');
        }

        const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';
        const videoUrl = `${API_BASE_URL}/videos/${selectedVideo.id}/stream`;
        
        console.log('Fetching video from:', videoUrl);

        const response = await fetch(videoUrl, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        console.log('Video fetch response:', {
          status: response.status,
          statusText: response.statusText,
          contentType: response.headers.get('content-type'),
        });

        if (!response.ok) {
          if (response.status === 401) {
            throw new Error('Unauthorized - Your session may have expired. Please log out and log in again.');
          } else if (response.status === 404) {
            throw new Error('Video not found on the server');
          } else if (response.status === 403) {
            throw new Error('Access forbidden - You do not have permission to view this video');
          } else {
            throw new Error(`Failed to load video: ${response.status} ${response.statusText}`);
          }
        }

        const blob = await response.blob();
        console.log('Video blob created:', blob.size, 'bytes');
        
        const blobUrl = URL.createObjectURL(blob);
        setVideoBlobUrl(blobUrl);
        setIsVideoLoading(false);
        
      } catch (error: any) {
        console.error('Error fetching video:', error);
        setVideoError(error.message || 'Failed to load video');
        setIsVideoLoading(false);
      }
    };

    fetchVideoBlob();

    // Cleanup function
    return () => {
      if (videoBlobUrl) {
        URL.revokeObjectURL(videoBlobUrl);
      }
    };
  }, [selectedVideo, isVideoModalOpen]);

  // Handle ESC key to close modal and prevent body scroll
  useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isVideoModalOpen) {
        handleCloseVideoModal();
      }
    };

    if (isVideoModalOpen) {
      // Prevent body scroll when modal is open
      document.body.style.overflow = 'hidden';
      document.addEventListener('keydown', handleEscKey);
    } else {
      // Restore body scroll when modal is closed
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
      document.removeEventListener('keydown', handleEscKey);
    };
  }, [isVideoModalOpen]);

  if (!isAuthenticated) {
    return null;
  }

  const totalProgress = getTotalProgress();
  const allComplete = isAllModulesComplete();

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 transition-colors duration-300">
      {/* Header */}
      <header className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-xl flex items-center justify-center">
                <FaBrain className="text-white text-2xl" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
                  Comply Training
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">Welcome back, {user?.firstName} {user?.lastName}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={toggleDarkMode}
                className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-all text-gray-600 dark:text-gray-300"
                aria-label="Toggle dark mode"
              >
                {isDarkMode ? <FaSun className="text-xl" /> : <FaMoon className="text-xl" />}
              </button>
              {user?.role === 'admin' && (
                <Link href="/admin">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex items-center gap-2 bg-gradient-to-r from-primary-500 to-secondary-500 text-white px-6 py-2 rounded-xl font-medium shadow-lg"
                  >
                    <FaUpload /> Upload Content
                  </motion.button>
                </Link>
              )}
              {allComplete && (
                <Link href="/certificate">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex items-center gap-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white px-6 py-2 rounded-xl font-medium shadow-lg"
                  >
                    <FaAward /> Get Certificate
                  </motion.button>
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white px-4 py-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-all"
              >
                <FaSignOutAlt /> Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Progress Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-primary-500 to-secondary-500 rounded-3xl p-8 mb-8 text-white shadow-2xl"
        >
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h2 className="text-3xl font-bold mb-2">Your Learning Journey</h2>
              <p className="text-white/90">Track your progress and complete all modules to earn your certificate</p>
            </div>
            <div className="text-center">
              <div className="text-5xl font-bold mb-2">{totalProgress}%</div>
              <div className="flex items-center gap-2 text-white/90">
                <FaChartLine /> Overall Progress
              </div>
            </div>
          </div>
          <div className="mt-6 bg-white/20 rounded-full h-4 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${totalProgress}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="h-full bg-white rounded-full"
            />
          </div>
        </motion.div>

        {/* Training Modules */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Training Modules</h2>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              {modules.filter((m) => getModuleProgress(m.id, m.videos?.length || 0, m.ppts?.length || 0) === 100).length} / {modules.length} Completed
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {modules.map((module, index) => {
              const Icon = iconMap[module.icon];
              const progress = getModuleProgress(module.id, module.videos?.length || 0, module.ppts?.length || 0);
              
              return (
                <motion.div
                  key={module.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -5 }}
                >
                  <Link href={`/module/${module.id}`}>
                    <div className="group bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg hover:shadow-2xl dark:shadow-gray-900/50 transition-all cursor-pointer border-2 border-gray-100 dark:border-gray-700 hover:border-transparent h-full relative overflow-hidden">
                      {/* Subtle gradient overlay on hover */}
                      <div className={`absolute inset-0 bg-gradient-to-br ${module.color} opacity-0 group-hover:opacity-5 dark:group-hover:opacity-10 transition-opacity duration-300 pointer-events-none`} />
                      
                      <div className="relative z-10">
                        <div className={`w-16 h-16 bg-gradient-to-br ${module.color} rounded-2xl flex items-center justify-center mb-4 shadow-lg ring-4 ring-gray-50 dark:ring-gray-700 group-hover:ring-white dark:group-hover:ring-gray-600 transition-all group-hover:scale-110`}>
                          {Icon && <Icon className={`${module.iconColor} text-3xl drop-shadow-lg`} />}
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 group-hover:text-gray-800 dark:group-hover:text-gray-100">{module.title}</h3>
                        <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">{module.description}</p>
                      
                        {/* Progress Bar */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-600 dark:text-gray-400">Progress</span>
                            <span className="font-semibold text-primary-600 dark:text-primary-400">{progress}%</span>
                          </div>
                          <div className="bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${progress}%` }}
                              transition={{ duration: 0.5 }}
                              className={`h-full bg-gradient-to-r ${module.color} shadow-sm`}
                            />
                          </div>
                        </div>

                        {/* Content Info */}
                        <div className="flex items-center gap-4 mt-4 text-sm text-gray-600 dark:text-gray-400">
                          <div className="flex items-center gap-2">
                            <FaPlay className="text-sm text-primary-600 dark:text-primary-400" />
                            <span>{module.videos.length} Videos</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <FaCheckCircle className="text-sm text-secondary-600 dark:text-secondary-400" />
                            <span>{module.ppts.length} PPTs</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Top 10 Basics of AI */}
        <section>
          <div className="mb-6">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Top 10 Basics of AI</h2>
            <p className="text-gray-600 dark:text-gray-400">Quick introductory videos to get you started</p>
          </div>
          {isLoadingVideos ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
          ) : basicVideos.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600 dark:text-gray-400">No basic videos available yet</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {basicVideos.map((video, index) => (
                <motion.div
                  key={video.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ scale: 1.08, y: -5 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleVideoClick(video)}
                  className="group bg-white dark:bg-gray-800 rounded-xl p-4 shadow-lg hover:shadow-2xl dark:shadow-gray-900/50 transition-all cursor-pointer border-2 border-gray-200 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-500 relative overflow-hidden"
                >
                  {/* Hover overlay effect */}
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  
                  <div className="relative z-10">
                    <div className="aspect-video bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 rounded-lg mb-3 flex items-center justify-center relative overflow-hidden group-hover:shadow-lg transition-shadow">
                      <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors" />
                      <FaPlay className="text-blue-600 dark:text-blue-400 text-4xl drop-shadow-lg relative z-10 group-hover:scale-125 transition-transform duration-300" />
                      <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                        Click to play
                      </div>
                    </div>
                    <h4 className="font-semibold text-sm text-gray-900 dark:text-white mb-2 line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{video.title}</h4>
                    <div className="flex items-center justify-between text-xs text-gray-600 dark:text-gray-400">
                      <span className="font-medium">{video.duration}</span>
                      <span className="bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 px-2 py-1 rounded font-medium">#{index + 1}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Video Modal - Rendered at root level */}
      {isVideoModalOpen && selectedVideo && (
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleCloseVideoModal}
            className="fixed inset-0 bg-black/95 z-[9999] flex items-center justify-center p-4"
            style={{ margin: 0, padding: '1rem' }}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: "spring", duration: 0.5 }}
              onClick={(e) => e.stopPropagation()}
              className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.5)] max-w-5xl w-full"
              style={{ maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between p-3 md:p-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-gray-800 dark:to-gray-800 flex-shrink-0">
                <div className="flex-1 min-w-0 mr-3">
                  <h3 className="text-base md:text-xl font-bold text-gray-900 dark:text-white mb-1 truncate">
                    {selectedVideo.title}
                  </h3>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs text-gray-600 dark:text-gray-400">
                      {selectedVideo.duration}
                    </span>
                    <span className="bg-blue-500 text-white px-2 py-0.5 rounded-full font-medium text-xs">
                      Basic
                    </span>
                  </div>
                </div>
                <button
                  onClick={handleCloseVideoModal}
                  className="flex-shrink-0 p-2 rounded-full bg-red-500 hover:bg-red-600 transition-all text-white shadow-lg hover:shadow-xl"
                  aria-label="Close video"
                >
                  <FaTimes className="text-lg md:text-xl" />
                </button>
              </div>

              {/* Video Player */}
              <div className="relative bg-black w-full flex-shrink-0" style={{ aspectRatio: '16/9', minHeight: '400px' }}>
                {isVideoLoading && !videoError && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black z-20">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-white mx-auto mb-4"></div>
                      <p className="text-white text-lg">Loading video...</p>
                    </div>
                  </div>
                )}
                
                {videoError && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black z-10">
                    <div className="text-center p-8 max-w-2xl">
                      <div className="text-red-500 text-6xl mb-4">⚠️</div>
                      <p className="text-white text-xl font-bold mb-4">Unable to load video</p>
                      <p className="text-gray-300 text-base mb-3">{videoError}</p>
                      <div className="bg-gray-900 rounded-lg p-4 mb-4 text-left">
                        <p className="text-yellow-400 text-sm font-semibold mb-2">Possible causes:</p>
                        <ul className="text-gray-400 text-xs space-y-1 list-disc list-inside">
                          <li>Backend server is not running</li>
                          <li>Video file doesn't exist on the server</li>
                          <li>Authentication token expired - try logging out and back in</li>
                          <li>Network connection issue</li>
                          <li>CORS policy blocking the request</li>
                        </ul>
                        <div className="mt-3 space-y-1">
                          <p className="text-blue-400 text-xs font-mono break-all">
                            API: {process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api'}
                          </p>
                          <p className="text-blue-400 text-xs font-mono break-all">
                            Endpoint: /videos/{selectedVideo.id}/stream
                          </p>
                          <p className="text-green-400 text-xs font-mono">
                            Auth: Authorization: Bearer [token]
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-3 justify-center">
                        <button
                          onClick={() => {
                            // Re-trigger video fetch by toggling state
                            const currentVideo = selectedVideo;
                            setSelectedVideo(null);
                            setVideoError(null);
                            setIsVideoLoading(true);
                            setTimeout(() => setSelectedVideo(currentVideo), 100);
                          }}
                          className="px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
                        >
                          Retry
                        </button>
                        <button
                          onClick={handleCloseVideoModal}
                          className="px-6 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
                        >
                          Close
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {videoBlobUrl && !videoError && (
                  <video
                    key={selectedVideo.id}
                    className="w-full h-full"
                    style={{ 
                      display: 'block',
                      objectFit: 'contain',
                      backgroundColor: '#000',
                      position: 'relative',
                      zIndex: 1
                    }}
                    controls
                    controlsList="nodownload"
                    autoPlay
                    playsInline
                    preload="auto"
                    src={videoBlobUrl}
                    onLoadStart={() => {
                      console.log('Video element loading started');
                    }}
                    onLoadedMetadata={() => {
                      console.log('Video metadata loaded');
                    }}
                    onLoadedData={() => {
                      console.log('Video data loaded');
                    }}
                    onCanPlay={() => {
                      console.log('Video can play');
                    }}
                    onError={(e: any) => {
                      console.error('Video element playback error:', e);
                      console.error('Error details:', e.target?.error);
                      
                      let errorMsg = 'Video playback error';
                      if (e.target?.error) {
                        switch (e.target.error.code) {
                          case 1:
                            errorMsg = 'Video loading aborted';
                            break;
                          case 2:
                            errorMsg = 'Network error during playback';
                            break;
                          case 3:
                            errorMsg = 'Video format not supported or corrupted';
                            break;
                          case 4:
                            errorMsg = 'Video source not usable';
                            break;
                        }
                      }
                      
                      setVideoError(errorMsg);
                    }}
                    onWaiting={() => {
                      console.log('Video buffering...');
                    }}
                    onPlaying={() => {
                      console.log('Video is playing');
                    }}
                  >
                    Your browser does not support the video tag.
                  </video>
                )}

                {/* Debug Info - Shows connection details - Top right corner to not interfere with controls */}
                {!videoError && isVideoLoading && (
                  <div className="absolute top-4 right-4 bg-black/90 text-white text-xs px-3 py-2 rounded-lg font-mono z-30 max-w-xs">
                    <div className="flex items-center gap-2">
                      <div className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent"></div>
                      <span className="text-yellow-400 font-semibold">Loading video...</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="p-3 md:p-4 bg-gray-100 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 flex-shrink-0">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs text-gray-600 dark:text-gray-400">
                    Press ESC or click outside to close
                  </span>
                  <button
                    onClick={handleCloseVideoModal}
                    className="px-4 py-1.5 md:px-6 md:py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg text-sm font-semibold hover:shadow-lg transition-all"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}