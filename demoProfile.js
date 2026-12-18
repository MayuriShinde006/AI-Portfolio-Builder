/**
 * DEMO PROFILE FIXTURE
 * 
 * ISOLATION NOTICE (Requirement 16):
 * This demo profile fixture is strictly and exclusively used for the visual
 * product showcase mockup (PortfolioMockup.jsx) on the landing page.
 * 
 * It must NEVER be imported into or used by real user flows, CreatePortfolioPage,
 * DashboardPage, or PortfolioPreviewPage. Real user flows must dynamically derive
 * all profile state from the uploaded resume.
 */

export const DEMO_PREVIEW_PROFILE = {
  isDemoMode: true,
  name: 'Alex Rivera',
  initials: 'AR',
  badge: 'Pro',
  headline: 'Full-Stack AI Engineer & Cloud Architect',
  location: 'San Francisco, CA • Building scalable intelligent apps',
  skills: [
    'React',
    'TypeScript',
    'Python',
    'Gemini AI',
    'Next.js',
    'Node.js',
    'PostgreSQL',
    'Tailwind CSS',
    'Docker'
  ],
  projects: [
    {
      title: 'NeuroFlow AI',
      description: 'LLM orchestration pipeline with real-time semantic caching and evaluation metrics.',
      tech: ['Python', 'Gemini'],
      stars: 480
    },
    {
      title: 'CloudPulse SDK',
      description: 'High-throughput telemetry monitor with predictive autoscaling algorithms.',
      tech: ['TypeScript', 'Node.js'],
      stars: 320
    }
  ]
};

export default DEMO_PREVIEW_PROFILE;
