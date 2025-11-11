# Comply Training Platform

A modern, elegant web application for AI and Compliance training built with Next.js, Tailwind CSS, and Framer Motion.

## Features

- 🔐 **User Authentication** - Login and signup functionality
- 📚 **5 Training Modules**:
  - AI Fundamentals
  - AI in Insurance
  - AI in Compliance
  - AI Ethics & Responsibility
  - AI Implementation Strategies
- 🎥 **Top 10 Basics of AI** - Quick introductory videos
- 📊 **Progress Tracking** - Track completion of videos and presentations
- 🏆 **Certificate Generation** - Earn a certificate after completing all modules
- 📤 **Admin Panel** - Upload videos and presentations for modules and basic videos
- ✨ **Modern UI** - Beautiful, responsive design with scroll animations
- 🎨 **React Icons** - Elegant icons throughout the application

## Tech Stack

- **Framework**: Next.js 14
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Icons**: React Icons 5.5.0
- **Language**: TypeScript

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn installed

### Installation

1. Install dependencies:

```bash
npm install
```

2. Run the development server:

```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

### Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
src/
├── app/
│   ├── page.tsx                 # Home/Login page
│   ├── dashboard/
│   │   └── page.tsx            # Main dashboard
│   ├── module/[id]/
│   │   └── page.tsx            # Individual module page
│   ├── certificate/
│   │   └── page.tsx            # Certificate page
│   └── admin/
│       └── page.tsx            # Admin panel for uploading content
├── components/
│   └── LoginPage.tsx           # Login/Signup component
├── contexts/
│   ├── AuthContext.tsx         # Authentication state
│   └── ProgressContext.tsx     # Progress tracking state
└── data/
    └── modules.ts              # Training modules data
```

## Features Breakdown

### Authentication
- Simple login/signup interface
- User session management
- Protected routes

### Training Modules
Each module contains:
- Multiple video lessons
- Presentation materials (PPTs)
- Progress tracking
- Interactive content viewer

### Progress Tracking
- Individual module progress
- Overall completion percentage
- Local storage persistence
- Visual progress indicators

### Certificate
- Generated upon completion of all modules
- Professional design
- Downloadable (ready for PDF export implementation)
- Shareable

### Admin Panel
- Upload videos for specific modules
- Upload PowerPoint presentations
- Upload basic AI videos (Top 10 Basics)
- View and manage uploaded content
- Delete uploaded content

## Customization

### Adding More Modules
Edit `src/data/modules.ts` to add or modify training modules:

```typescript
{
  id: 'new-module',
  title: 'New Module',
  description: 'Description',
  icon: 'brain', // Options: brain, shield, check, balance, rocket
  color: 'from-blue-500 to-cyan-500',
  videos: [...],
  ppts: [...]
}
```

### Styling
Modify `tailwind.config.ts` to customize colors, animations, and theme.

## Future Enhancements

- [ ] Backend API integration
- [ ] Real video player integration
- [ ] PDF certificate generation
- [ ] Quiz system
- [ ] Discussion forums
- [ ] Admin dashboard
- [ ] Email notifications
- [ ] Social sharing integration

## License

MIT License - feel free to use this project for your own training platform.

