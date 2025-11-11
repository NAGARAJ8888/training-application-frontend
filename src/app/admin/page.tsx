"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { FaArrowLeft, FaUpload, FaVideo, FaFilePowerpoint, FaPlus, FaTrash, FaBrain, FaSpinner, FaMoon, FaSun } from 'react-icons/fa';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import Link from 'next/link';
import * as api from '@/lib/client-api';
import { toast } from 'react-toastify';
import ConfirmModal from '@/components/ConfirmModal';

export default function AdminPage() {
  const { isAuthenticated } = useAuth();
  const { isDarkMode, toggleDarkMode } = useTheme();
  const router = useRouter();
  
  const [activeTab, setActiveTab] = useState<'module-video' | 'module-ppt' | 'basic-video'>('module-video');
  
  // Module Video States
  const [selectedModule, setSelectedModule] = useState('');
  const [videoTitle, setVideoTitle] = useState('');
  const [videoDuration, setVideoDuration] = useState('');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  
  // Module PPT States
  const [pptModule, setPptModule] = useState('');
  const [pptTitle, setPptTitle] = useState('');
  const [pptSlides, setPptSlides] = useState('');
  const [pptFile, setPptFile] = useState<File | null>(null);
  
  // Basic Video States
  const [basicVideoTitle, setBasicVideoTitle] = useState('');
  const [basicVideoDuration, setBasicVideoDuration] = useState('');
  const [basicVideoFile, setBasicVideoFile] = useState<File | null>(null);
  
  // Uploaded Content
  const [uploadedVideos, setUploadedVideos] = useState<api.Video[]>([]);
  const [uploadedPPTs, setUploadedPPTs] = useState<api.PPT[]>([]);
  
  // Loading and error states
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Confirmation modal states
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    type: 'danger' | 'warning' | 'info';
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
    type: 'warning'
  });

  const modules = [
    { id: 'ai-fundamentals', name: 'AI Fundamentals' },
    { id: 'ai-insurance', name: 'AI in Insurance' },
    { id: 'ai-compliance', name: 'AI in Compliance' },
    { id: 'ai-ethics', name: 'AI Ethics & Responsibility' },
    { id: 'ai-implementation', name: 'AI Implementation Strategies' },
  ];

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/');
    } else {
      loadContent();
    }
  }, [isAuthenticated, router]);

  const loadContent = async () => {
    setLoading(true);
    setError(null);
    try {
      const [videos, ppts] = await Promise.all([
        api.getVideos(),
        api.getPPTs(),
      ]);
      setUploadedVideos(videos);
      setUploadedPPTs(ppts);
    } catch (err: any) {
      setError(err.message || 'Failed to load content');
      console.error('Failed to load content:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  const handleModuleVideoUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedModule || !videoTitle || !videoDuration) {
      toast.error('Please fill all required fields');
      return;
    }

    if (!videoFile) {
      toast.error('Please select a video file');
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const moduleName = modules.find(m => m.id === selectedModule)?.name;
      const newVideo = await api.uploadVideo(videoFile, {
        title: videoTitle,
        duration: videoDuration,
        type: 'module',
        moduleId: selectedModule,
        moduleName,
      });

      setUploadedVideos([...uploadedVideos, newVideo]);
      
      // Reset form
      setVideoTitle('');
      setVideoDuration('');
      setVideoFile(null);
      
      toast.success('Module video uploaded successfully!');
    } catch (err: any) {
      setError(err.message || 'Failed to upload video');
      toast.error(`Failed to upload video: ${err.message}`);
      console.error('Failed to upload video:', err);
    } finally {
      setUploading(false);
    }
  };

  const handleModulePPTUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!pptModule || !pptTitle || !pptSlides) {
      toast.error('Please fill all required fields');
      return;
    }

    if (!pptFile) {
      toast.error('Please select a PPT file');
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const moduleName = modules.find(m => m.id === pptModule)?.name;
      const newPPT = await api.uploadPPT(pptFile, {
        title: pptTitle,
        slides: parseInt(pptSlides),
        moduleId: pptModule,
        moduleName,
      });

      setUploadedPPTs([...uploadedPPTs, newPPT]);
      
      // Reset form
      setPptTitle('');
      setPptSlides('');
      setPptFile(null);
      
      toast.success('Presentation uploaded successfully!');
    } catch (err: any) {
      setError(err.message || 'Failed to upload presentation');
      toast.error(`Failed to upload presentation: ${err.message}`);
      console.error('Failed to upload presentation:', err);
    } finally {
      setUploading(false);
    }
  };

  const handleBasicVideoUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!basicVideoTitle || !basicVideoDuration) {
      toast.error('Please fill all required fields');
      return;
    }

    if (!basicVideoFile) {
      toast.error('Please select a video file');
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const newVideo = await api.uploadVideo(basicVideoFile, {
        title: basicVideoTitle,
        duration: basicVideoDuration,
        type: 'basic',
      });

      setUploadedVideos([...uploadedVideos, newVideo]);
      
      // Reset form
      setBasicVideoTitle('');
      setBasicVideoDuration('');
      setBasicVideoFile(null);
      
      toast.success('Basic video uploaded successfully!');
    } catch (err: any) {
      setError(err.message || 'Failed to upload video');
      toast.error(`Failed to upload video: ${err.message}`);
      console.error('Failed to upload video:', err);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteVideo = async (id: string) => {
    setConfirmModal({
      isOpen: true,
      title: 'Delete Video',
      message: 'Are you sure you want to delete this video? This action cannot be undone.',
      type: 'danger',
      onConfirm: async () => {
        try {
          await api.deleteVideo(id);
          setUploadedVideos(uploadedVideos.filter(v => v.id !== id));
          toast.success('Video deleted successfully!');
        } catch (err: any) {
          toast.error(`Failed to delete video: ${err.message}`);
          console.error('Failed to delete video:', err);
        }
      }
    });
  };

  const handleDeletePPT = async (id: string) => {
    setConfirmModal({
      isOpen: true,
      title: 'Delete Presentation',
      message: 'Are you sure you want to delete this presentation? This action cannot be undone.',
      type: 'danger',
      onConfirm: async () => {
        try {
          await api.deletePPT(id);
          setUploadedPPTs(uploadedPPTs.filter(p => p.id !== id));
          toast.success('Presentation deleted successfully!');
        } catch (err: any) {
          toast.error(`Failed to delete presentation: ${err.message}`);
          console.error('Failed to delete presentation:', err);
        }
      }
    });
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 transition-colors duration-300">
      {/* Header */}
      <header className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/dashboard">
              <button className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-all">
                <FaArrowLeft /> Back to Dashboard
              </button>
            </Link>
            <div className="flex items-center gap-3">
              <button
                onClick={toggleDarkMode}
                className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-all text-gray-600 dark:text-gray-300"
                aria-label="Toggle dark mode"
              >
                {isDarkMode ? <FaSun className="text-xl" /> : <FaMoon className="text-xl" />}
              </button>
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-lg flex items-center justify-center">
                <FaBrain className="text-white text-xl" />
              </div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
                Admin Panel
              </h1>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Page Title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Content Management</h2>
          <p className="text-gray-600 dark:text-gray-400">Upload videos and presentations for training modules</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Upload Form */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg dark:shadow-gray-900/50"
            >
              {/* Tabs */}
              <div className="flex gap-2 mb-6 bg-gray-100 dark:bg-gray-700 rounded-xl p-1">
                <button
                  onClick={() => setActiveTab('module-video')}
                  className={`flex-1 py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2 ${
                    activeTab === 'module-video'
                      ? 'bg-white dark:bg-gray-600 shadow-md text-primary-600 dark:text-primary-400'
                      : 'text-gray-600 dark:text-gray-400'
                  }`}
                >
                  <FaVideo /> Module Video
                </button>
                <button
                  onClick={() => setActiveTab('module-ppt')}
                  className={`flex-1 py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2 ${
                    activeTab === 'module-ppt'
                      ? 'bg-white dark:bg-gray-600 shadow-md text-secondary-600 dark:text-secondary-400'
                      : 'text-gray-600 dark:text-gray-400'
                  }`}
                >
                  <FaFilePowerpoint /> Module PPT/PDF
                </button>
                <button
                  onClick={() => setActiveTab('basic-video')}
                  className={`flex-1 py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2 ${
                    activeTab === 'basic-video'
                      ? 'bg-white dark:bg-gray-600 shadow-md text-green-600 dark:text-green-400'
                      : 'text-gray-600 dark:text-gray-400'
                  }`}
                >
                  <FaVideo /> Basic Video
                </button>
              </div>

              {/* Module Video Form */}
              {activeTab === 'module-video' && (
                <form onSubmit={handleModuleVideoUpload} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Select Module *
                    </label>
                    <select
                      value={selectedModule}
                      onChange={(e) => setSelectedModule(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      required
                    >
                      <option value="">Choose a module</option>
                      {modules.map(module => (
                        <option key={module.id} value={module.id}>{module.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Video Title *
                    </label>
                    <input
                      type="text"
                      value={videoTitle}
                      onChange={(e) => setVideoTitle(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      placeholder="e.g., Introduction to Machine Learning"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Duration *
                    </label>
                    <input
                      type="text"
                      value={videoDuration}
                      onChange={(e) => setVideoDuration(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      placeholder="e.g., 15:30"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Video File *
                    </label>
                    <input
                      type="file"
                      accept="video/*"
                      onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                      className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      required
                    />
                  </div>

                  <motion.button
                    type="submit"
                    disabled={uploading}
                    whileHover={{ scale: uploading ? 1 : 1.02 }}
                    whileTap={{ scale: uploading ? 1 : 0.98 }}
                    className="w-full bg-gradient-to-r from-primary-600 to-primary-700 text-white py-3 rounded-xl font-medium shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {uploading ? (
                      <>
                        <FaSpinner className="animate-spin" /> Uploading...
                      </>
                    ) : (
                      <>
                        <FaUpload /> Upload Module Video
                      </>
                    )}
                  </motion.button>
                </form>
              )}

              {/* Module PPT Form */}
              {activeTab === 'module-ppt' && (
                <form onSubmit={handleModulePPTUpload} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Select Module *
                    </label>
                    <select
                      value={pptModule}
                      onChange={(e) => setPptModule(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-secondary-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      required
                    >
                      <option value="">Choose a module</option>
                      {modules.map(module => (
                        <option key={module.id} value={module.id}>{module.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Presentation Title *
                    </label>
                    <input
                      type="text"
                      value={pptTitle}
                      onChange={(e) => setPptTitle(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-secondary-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      placeholder="e.g., AI Fundamentals - Part 1"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Number of Slides/Pages *
                    </label>
                    <input
                      type="number"
                      value={pptSlides}
                      onChange={(e) => setPptSlides(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-secondary-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      placeholder="e.g., 45"
                      required
                      min="1"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Presentation File (PPT or PDF) *
                    </label>
                    <input
                      type="file"
                      accept=".ppt,.pptx,.pdf,application/pdf,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation"
                      onChange={(e) => setPptFile(e.target.files?.[0] || null)}
                      className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-secondary-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      required
                    />
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Accepted formats: .ppt, .pptx, .pdf</p>
                  </div>

                  <motion.button
                    type="submit"
                    disabled={uploading}
                    whileHover={{ scale: uploading ? 1 : 1.02 }}
                    whileTap={{ scale: uploading ? 1 : 0.98 }}
                    className="w-full bg-gradient-to-r from-secondary-600 to-secondary-700 text-white py-3 rounded-xl font-medium shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {uploading ? (
                      <>
                        <FaSpinner className="animate-spin" /> Uploading...
                      </>
                    ) : (
                      <>
                        <FaUpload /> Upload Presentation
                      </>
                    )}
                  </motion.button>
                </form>
              )}

              {/* Basic Video Form */}
              {activeTab === 'basic-video' && (
                <form onSubmit={handleBasicVideoUpload} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Video Title *
                    </label>
                    <input
                      type="text"
                      value={basicVideoTitle}
                      onChange={(e) => setBasicVideoTitle(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      placeholder="e.g., What is Artificial Intelligence?"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Duration *
                    </label>
                    <input
                      type="text"
                      value={basicVideoDuration}
                      onChange={(e) => setBasicVideoDuration(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      placeholder="e.g., 8:30"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Video File *
                    </label>
                    <input
                      type="file"
                      accept="video/*"
                      onChange={(e) => setBasicVideoFile(e.target.files?.[0] || null)}
                      className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      required
                    />
                  </div>

                  <motion.button
                    type="submit"
                    disabled={uploading}
                    whileHover={{ scale: uploading ? 1 : 1.02 }}
                    whileTap={{ scale: uploading ? 1 : 0.98 }}
                    className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-3 rounded-xl font-medium shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {uploading ? (
                      <>
                        <FaSpinner className="animate-spin" /> Uploading...
                      </>
                    ) : (
                      <>
                        <FaUpload /> Upload Basic Video
                      </>
                    )}
                  </motion.button>
                </form>
              )}
            </motion.div>
          </div>

          {/* Uploaded Content List */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg dark:shadow-gray-900/50 sticky top-24"
            >
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Uploaded Content</h3>
              
              {/* Error Message */}
              {error && (
                <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                  <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                </div>
              )}

              {/* Loading State */}
              {loading ? (
                <div className="flex flex-col items-center justify-center py-8">
                  <FaSpinner className="text-3xl text-primary-600 dark:text-primary-400 animate-spin mb-2" />
                  <p className="text-sm text-gray-600 dark:text-gray-400">Loading content...</p>
                </div>
              ) : (
                <>
                  {/* Videos */}
                  <div className="mb-6">
                <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                  <FaVideo className="text-primary-600 dark:text-primary-400" /> Videos ({uploadedVideos.length})
                </h4>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {uploadedVideos.length === 0 ? (
                    <p className="text-sm text-gray-500 dark:text-gray-400 italic">No videos uploaded yet</p>
                  ) : (
                    uploadedVideos.map(video => (
                      <div key={video.id} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 dark:text-white line-clamp-2">{video.title}</p>
                          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                            {video.type === 'basic' ? 'Basic Video' : modules.find(m => m.id === video.moduleId)?.name}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{video.duration}</p>
                        </div>
                        <button
                          onClick={() => handleDeleteVideo(video.id)}
                          className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 transition-colors"
                        >
                          <FaTrash className="text-sm" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* PPTs */}
              <div>
                <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                  <FaFilePowerpoint className="text-secondary-600 dark:text-secondary-400" /> Presentations ({uploadedPPTs.length})
                </h4>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {uploadedPPTs.length === 0 ? (
                    <p className="text-sm text-gray-500 dark:text-gray-400 italic">No presentations uploaded yet</p>
                  ) : (
                    uploadedPPTs.map(ppt => (
                      <div key={ppt.id} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 dark:text-white line-clamp-2">{ppt.title}</p>
                          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                            {modules.find(m => m.id === ppt.moduleId)?.name}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{ppt.slides} slides/pages</p>
                        </div>
                        <button
                          onClick={() => handleDeletePPT(ppt.id)}
                          className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 transition-colors"
                        >
                          <FaTrash className="text-sm" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
                </>
              )}
            </motion.div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })}
        onConfirm={confirmModal.onConfirm}
        title={confirmModal.title}
        message={confirmModal.message}
        type={confirmModal.type}
        confirmText="Delete"
        cancelText="Cancel"
      />
    </div>
  );
}

