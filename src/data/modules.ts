export interface Video {
  id: string;
  title: string;
  duration: string;
  thumbnail: string;
  url: string;
}

export interface PPT {
  id: string;
  title: string;
  slides: number;
  url: string;
}

export interface Module {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  iconColor: string;
  videos: Video[];
  ppts: PPT[];
}

export const modules: Module[] = [
  {
    id: 'ai-fundamentals',
    title: 'AI Fundamentals',
    description: 'Learn the core concepts and foundations of Artificial Intelligence',
    icon: 'brain',
    color: 'from-blue-600 via-blue-500 to-cyan-500',
    iconColor: 'text-cyan-100',
    videos: [
      { id: 'v1', title: 'Introduction to AI', duration: '12:30', thumbnail: '', url: 'https://example.com/video1' },
      { id: 'v2', title: 'Machine Learning Basics', duration: '15:45', thumbnail: '', url: 'https://example.com/video2' },
      { id: 'v3', title: 'Neural Networks Overview', duration: '18:20', thumbnail: '', url: 'https://example.com/video3' },
    ],
    ppts: [
      { id: 'p1', title: 'AI Fundamentals - Part 1', slides: 45, url: 'https://example.com/ppt1' },
      { id: 'p2', title: 'AI Fundamentals - Part 2', slides: 38, url: 'https://example.com/ppt2' },
    ],
  },
  {
    id: 'ai-insurance',
    title: 'AI in Insurance',
    description: 'Explore how AI is transforming the insurance industry',
    icon: 'shield',
    color: 'from-purple-600 via-pink-500 to-rose-500',
    iconColor: 'text-pink-100',
    videos: [
      { id: 'v1', title: 'AI Applications in Insurance', duration: '14:15', thumbnail: '', url: 'https://example.com/video1' },
      { id: 'v2', title: 'Risk Assessment with AI', duration: '16:30', thumbnail: '', url: 'https://example.com/video2' },
      { id: 'v3', title: 'Claims Processing Automation', duration: '13:45', thumbnail: '', url: 'https://example.com/video3' },
    ],
    ppts: [
      { id: 'p1', title: 'AI in Insurance Overview', slides: 52, url: 'https://example.com/ppt1' },
      { id: 'p2', title: 'Case Studies & Best Practices', slides: 41, url: 'https://example.com/ppt2' },
    ],
  },
  {
    id: 'ai-compliance',
    title: 'AI in Compliance',
    description: 'Understanding regulatory compliance in AI implementation',
    icon: 'check',
    color: 'from-emerald-600 via-green-500 to-teal-500',
    iconColor: 'text-teal-100',
    videos: [
      { id: 'v1', title: 'Regulatory Landscape', duration: '17:20', thumbnail: '', url: 'https://example.com/video1' },
      { id: 'v2', title: 'Data Privacy & AI', duration: '15:55', thumbnail: '', url: 'https://example.com/video2' },
      { id: 'v3', title: 'Compliance Monitoring', duration: '14:40', thumbnail: '', url: 'https://example.com/video3' },
    ],
    ppts: [
      { id: 'p1', title: 'Compliance Framework', slides: 48, url: 'https://example.com/ppt1' },
      { id: 'p2', title: 'Risk Management', slides: 36, url: 'https://example.com/ppt2' },
    ],
  },
  {
    id: 'ai-ethics',
    title: 'AI Ethics & Responsibility',
    description: 'Navigate the ethical considerations in AI development and deployment',
    icon: 'balance',
    color: 'from-orange-600 via-amber-500 to-yellow-500',
    iconColor: 'text-yellow-100',
    videos: [
      { id: 'v1', title: 'Ethics in AI', duration: '16:10', thumbnail: '', url: 'https://example.com/video1' },
      { id: 'v2', title: 'Bias & Fairness', duration: '18:35', thumbnail: '', url: 'https://example.com/video2' },
      { id: 'v3', title: 'Responsible AI Practices', duration: '15:20', thumbnail: '', url: 'https://example.com/video3' },
    ],
    ppts: [
      { id: 'p1', title: 'Ethical Framework', slides: 44, url: 'https://example.com/ppt1' },
      { id: 'p2', title: 'Case Studies in AI Ethics', slides: 39, url: 'https://example.com/ppt2' },
    ],
  },
  {
    id: 'ai-implementation',
    title: 'AI Implementation Strategies',
    description: 'Practical strategies for implementing AI in your organization',
    icon: 'rocket',
    color: 'from-indigo-600 via-violet-500 to-purple-500',
    iconColor: 'text-violet-100',
    videos: [
      { id: 'v1', title: 'Getting Started with AI', duration: '14:50', thumbnail: '', url: 'https://example.com/video1' },
      { id: 'v2', title: 'Building AI Teams', duration: '16:25', thumbnail: '', url: 'https://example.com/video2' },
      { id: 'v3', title: 'Scaling AI Solutions', duration: '17:40', thumbnail: '', url: 'https://example.com/video3' },
    ],
    ppts: [
      { id: 'p1', title: 'Implementation Roadmap', slides: 50, url: 'https://example.com/ppt1' },
      { id: 'p2', title: 'Success Metrics', slides: 42, url: 'https://example.com/ppt2' },
    ],
  },
];

export const basicVideos: Video[] = [
  { id: 'b1', title: 'What is Artificial Intelligence?', duration: '8:30', thumbnail: '', url: 'https://example.com/basic1' },
  { id: 'b2', title: 'How Does Machine Learning Work?', duration: '10:15', thumbnail: '', url: 'https://example.com/basic2' },
  { id: 'b3', title: 'Understanding Neural Networks', duration: '9:45', thumbnail: '', url: 'https://example.com/basic3' },
  { id: 'b4', title: 'AI vs ML vs Deep Learning', duration: '7:20', thumbnail: '', url: 'https://example.com/basic4' },
  { id: 'b5', title: 'Real-World AI Applications', duration: '11:30', thumbnail: '', url: 'https://example.com/basic5' },
  { id: 'b6', title: 'Natural Language Processing Basics', duration: '10:50', thumbnail: '', url: 'https://example.com/basic6' },
  { id: 'b7', title: 'Computer Vision Explained', duration: '9:15', thumbnail: '', url: 'https://example.com/basic7' },
  { id: 'b8', title: 'AI in Everyday Life', duration: '8:40', thumbnail: '', url: 'https://example.com/basic8' },
  { id: 'b9', title: 'The Future of AI', duration: '12:00', thumbnail: '', url: 'https://example.com/basic9' },
  { id: 'b10', title: 'Getting Started with AI', duration: '10:25', thumbnail: '', url: 'https://example.com/basic10' },
];

