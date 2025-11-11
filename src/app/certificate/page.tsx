"use client";

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { FaAward, FaDownload, FaArrowLeft, FaStar, FaCheckCircle, FaMoon, FaSun, FaSpinner } from 'react-icons/fa';
import { useAuth } from '@/contexts/AuthContext';
import { useProgress } from '@/contexts/ProgressContext';
import { useTheme } from '@/contexts/ThemeContext';
import Link from 'next/link';
import { toast } from 'react-toastify';

export default function CertificatePage() {
  const { user, isAuthenticated } = useAuth();
  const { isAllModulesComplete, getTotalProgress, loadUserProgress } = useProgress();
  const { isDarkMode, toggleDarkMode } = useTheme();
  const router = useRouter();
  const certificateRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);

  // Load user-specific progress when component mounts or user changes
  useEffect(() => {
    if (user?.id) {
      loadUserProgress(user.id);
    }
  }, [user?.id, loadUserProgress]);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/');
    } else if (!isAllModulesComplete()) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, isAllModulesComplete, router]);

  const handleDownload = async () => {
    if (!certificateRef.current) return;

    setDownloading(true);
    
    try {
      // Dynamically import libraries to reduce initial bundle size
      const html2canvas = (await import('html2canvas')).default;
      const { jsPDF } = await import('jspdf');

      // Get the element
      const element = certificateRef.current;

      // Convert the certificate div to canvas with high quality settings
      const canvas = await html2canvas(element, {
        scale: 4, // Very high quality
        backgroundColor: '#ffffff',
        logging: false,
        useCORS: true,
        allowTaint: true,
        foreignObjectRendering: false,
        imageTimeout: 0,
      });

      // Create PDF - A4 landscape
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
      });

      // A4 landscape dimensions in mm
      const pageWidth = 297;
      const pageHeight = 210;
      
      // Convert canvas to image with maximum quality (PNG for better gradients)
      const imgData = canvas.toDataURL('image/png', 1.0);
      
      // Calculate dimensions to fit the page with minimal padding
      const padding = 15; // 15mm padding
      const maxWidth = pageWidth - (padding * 2);
      const maxHeight = pageHeight - (padding * 2);
      
      // Calculate aspect ratio
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const imgAspectRatio = imgWidth / imgHeight;
      
      let finalWidth = maxWidth;
      let finalHeight = maxWidth / imgAspectRatio;
      
      // If height exceeds max, scale by height instead
      if (finalHeight > maxHeight) {
        finalHeight = maxHeight;
        finalWidth = maxHeight * imgAspectRatio;
      }
      
      // Center the image
      const x = (pageWidth - finalWidth) / 2;
      const y = (pageHeight - finalHeight) / 2;
      
      // Add white background to PDF first
      pdf.setFillColor(255, 255, 255);
      pdf.rect(0, 0, pageWidth, pageHeight, 'F');
      
      // Add image to PDF with high quality
      pdf.addImage(imgData, 'PNG', x, y, finalWidth, finalHeight, undefined, 'FAST');
      
      // Download the PDF
      const fileName = `Comply_Training_Certificate_${user?.firstName}_${user?.lastName}.pdf`;
      pdf.save(fileName);
    } catch (error) {
      console.error('Error generating certificate:', error);
      toast.error('Failed to download certificate. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  if (!isAuthenticated || !isAllModulesComplete()) {
    return null;
  }

  const currentDate = new Date().toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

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
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-all text-gray-600 dark:text-gray-300"
              aria-label="Toggle dark mode"
            >
              {isDarkMode ? <FaSun className="text-xl" /> : <FaMoon className="text-xl" />}
            </button>
            <motion.button
              whileHover={{ scale: downloading ? 1 : 1.05 }}
              whileTap={{ scale: downloading ? 1 : 0.95 }}
              onClick={handleDownload}
              disabled={downloading}
              className="flex items-center gap-2 bg-gradient-to-r from-primary-600 to-secondary-600 text-white px-6 py-2 rounded-xl font-medium shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {downloading ? (
                <>
                  <FaSpinner className="animate-spin" /> Generating PDF...
                </>
              ) : (
                <>
                  <FaDownload /> Download Certificate
                </>
              )}
            </motion.button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Celebration Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", duration: 0.6 }}
            className="inline-block"
          >
            <div className="relative">
              <FaAward className="text-9xl text-yellow-500 mx-auto mb-4" />
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="absolute -top-4 -right-4"
              >
                <FaStar className="text-4xl text-yellow-400" />
              </motion.div>
            </div>
          </motion.div>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent mb-4">
            Congratulations!
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            You've successfully completed all training modules. Here's your certificate of completion.
          </p>
        </motion.div>

        {/* Certificate */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="max-w-4xl mx-auto"
        >
          <div
            ref={certificateRef}
            className="bg-white rounded-3xl shadow-2xl p-16 border-8"
            style={{
              background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
              borderColor: '#0ea5e9',
              borderStyle: 'solid',
              width: '100%',
              minHeight: '600px',
            }}
          >
            {/* Certificate Header */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-2xl mb-4">
                <FaAward className="text-white text-4xl" />
              </div>
              <h2 className="text-5xl font-bold text-gray-900 mb-2">Certificate of Completion</h2>
              <div className="w-24 h-1 bg-gradient-to-r from-primary-500 to-secondary-500 mx-auto rounded-full" />
            </div>

            {/* Certificate Body */}
            <div className="text-center space-y-6 my-12">
              <p className="text-lg text-gray-600">This is to certify that</p>
              
              <div className="py-4">
                <h3 className="text-4xl font-bold bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
                  {user?.firstName} {user?.lastName}
                </h3>
                <div className="w-64 h-0.5 bg-gray-300 mx-auto mt-2" />
              </div>

              <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
                has successfully completed the comprehensive training program in
              </p>

              <h4 className="text-3xl font-bold text-gray-900">
                AI & Compliance Fundamentals
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto mt-8">
                <div className="bg-gradient-to-br from-primary-50 to-primary-100 rounded-xl p-4">
                  <FaCheckCircle className="text-primary-600 text-2xl mx-auto mb-2" />
                  <p className="font-semibold text-gray-900">5 Modules Completed</p>
                </div>
                <div className="bg-gradient-to-br from-secondary-50 to-secondary-100 rounded-xl p-4">
                  <FaStar className="text-secondary-600 text-2xl mx-auto mb-2" />
                  <p className="font-semibold text-gray-900">100% Achievement</p>
                </div>
              </div>

              <p className="text-gray-600 mt-8">
                demonstrating proficiency in AI Fundamentals, AI in Insurance,
                AI in Compliance, AI Ethics & Responsibility, and AI Implementation Strategies
              </p>
            </div>

            {/* Certificate Footer */}
            <div className="flex items-end justify-between mt-12 pt-8 border-t-2 border-gray-200">
              <div className="text-left">
                <p className="text-sm text-gray-600 mb-1">Date of Completion</p>
                <p className="font-semibold text-gray-900">{currentDate}</p>
              </div>
              
              <div className="text-center">
                <div className="w-48 border-t-2 border-gray-400 mb-2" />
                <p className="font-semibold text-gray-900">Authorized Signature</p>
                <p className="text-sm text-gray-600">Comply Training Platform</p>
              </div>
              
              <div className="text-right">
                <p className="text-sm text-gray-600 mb-1">Certificate ID</p>
                <p className="font-semibold text-gray-900 font-mono">CT-{Date.now()}</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Share Section */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="text-center mt-12"
        >
          <p className="text-gray-600 mb-4">Share your achievement with the world!</p>
          <div className="flex justify-center gap-4">
            <button className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all">
              Share on LinkedIn
            </button>
            <button className="px-6 py-3 bg-gray-800 text-white rounded-xl hover:bg-gray-900 transition-all">
              Share on Twitter
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}