export interface TeamMemberProfile {
  id: string;
  name: string;
  role: string;
  badge: string;
  bio: string;
  photoUrl: string;
  avatarObjectClass: string;
  color: string;
}

export const TEAM_MEMBERS: TeamMemberProfile[] = [
  {
    id: 'ashutosh-pandey',
    name: 'Ashutosh Pandey',
    role: 'Lead AI & Systems Engineer',
    badge: 'Core Systems',
    bio: 'Architected the in-browser MediaPipe inference pipelines, Web Audio DSP synthesis engine, and privacy-first local state orchestration.',
    photoUrl: '/images/team/ashutosh-pandey.jpg',
    avatarObjectClass: 'object-cover object-top',
    color: '#38bdf8'
  },
  {
    id: 'anshika-gupta',
    name: 'Anshika Gupta',
    role: 'UI/UX & Creative Engineering Lead',
    badge: 'Product Design',
    bio: 'Designed the glassmorphic dark purple visual design system, authentic Indian cultural assets, and seamless responsive navigation.',
    photoUrl: '/images/team/anshika-gupta.jpg',
    avatarObjectClass: 'object-cover object-top',
    color: '#ec4899'
  },
  {
    id: 'arin-badgujar',
    name: 'Arin Badgujar',
    role: 'Full Stack & Vision Architect',
    badge: 'Computer Vision',
    bio: 'Implemented kinematic joint angle calculation algorithms, custom gesture geometry classifier, and real-time canvas visualization.',
    photoUrl: '/images/team/arin-badgujar.jpg',
    avatarObjectClass: 'object-cover object-[50%_18%] scale-[1.6]',
    color: '#a855f7'
  }
];
