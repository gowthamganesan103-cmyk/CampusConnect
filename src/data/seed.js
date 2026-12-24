export const seedJobs = [
  { id: 'job-1', title: 'Product Designer', company: 'Linear', category: 'Design', type: 'Full-time', location: 'Remote', salary: '$92k – $120k', posted: '2 days ago', featured: true, description: 'Help shape thoughtful, intuitive product experiences for teams around the world.', skills: ['Figma', 'Prototyping', 'Design systems'], logo: 'L', color: 'violet' },
  { id: 'job-2', title: 'Frontend Engineer', company: 'Vercel', category: 'Engineering', type: 'Full-time', location: 'San Francisco, CA', salary: '$115k – $150k', posted: '1 day ago', featured: true, description: 'Build high-performance interfaces and tooling that make the web better for everyone.', skills: ['React', 'TypeScript', 'CSS'], logo: 'V', color: 'ink' },
  { id: 'job-3', title: 'Growth Marketing Associate', company: 'Notion', category: 'Marketing', type: 'Full-time', location: 'New York, NY', salary: '$70k – $92k', posted: '3 days ago', featured: false, description: 'Help more people discover the tools that make their work feel less like work.', skills: ['Growth', 'Analytics', 'Storytelling'], logo: 'N', color: 'orange' },
  { id: 'job-4', title: 'Data Analyst', company: 'Figma', category: 'Data', type: 'Full-time', location: 'Remote', salary: '$88k – $112k', posted: '4 days ago', featured: false, description: 'Turn product signals into clear insights that inform better decisions.', skills: ['SQL', 'Python', 'Looker'], logo: 'F', color: 'rose' },
  { id: 'job-5', title: 'Associate Product Manager', company: 'Webflow', category: 'Product', type: 'Full-time', location: 'Austin, TX', salary: '$95k – $125k', posted: '5 days ago', featured: false, description: 'Work with a curious team to make visual development accessible to everyone.', skills: ['Roadmapping', 'Research', 'Communication'], logo: 'W', color: 'blue' },
  { id: 'job-6', title: 'UX Researcher', company: 'Airtable', category: 'Design', type: 'Contract', location: 'Remote', salary: '$55 – $75 / hr', posted: '1 week ago', featured: false, description: 'Bring customer voices into the room and uncover opportunities for our product.', skills: ['Interviews', 'Usability testing', 'Synthesis'], logo: 'A', color: 'yellow' },
];

export const seedInternships = [
  { id: 'intern-1', title: 'Software Engineering Intern', company: 'Stripe', category: 'Engineering', type: 'Internship', location: 'Remote', salary: '$42 / hr', posted: 'Today', featured: true, description: 'Ship meaningful product improvements alongside a kind and ambitious engineering team.', skills: ['JavaScript', 'React', 'Problem solving'], logo: 'S', color: 'violet' },
  { id: 'intern-2', title: 'Visual Design Intern', company: 'Dropbox', category: 'Design', type: 'Internship', location: 'Seattle, WA', salary: '$32 / hr', posted: '1 day ago', featured: true, description: 'Explore how visual craft can make collaboration feel simple and delightful.', skills: ['Figma', 'Visual design', 'Curiosity'], logo: 'D', color: 'blue' },
  { id: 'intern-3', title: 'Business Operations Intern', company: 'Ramp', category: 'Business', type: 'Internship', location: 'New York, NY', salary: '$30 / hr', posted: '3 days ago', featured: false, description: 'Help an operating team solve high-impact, ambiguous problems with data.', skills: ['Excel', 'Communication', 'Analysis'], logo: 'R', color: 'ink' },
  { id: 'intern-4', title: 'Product Marketing Intern', company: 'Canva', category: 'Marketing', type: 'Internship', location: 'Remote', salary: '$28 / hr', posted: '5 days ago', featured: false, description: 'Bring product stories to life for a global community of creators.', skills: ['Writing', 'Research', 'Creativity'], logo: 'C', color: 'rose' },
];

export const seedApplications = [
  { id: 'app-1', jobId: 'job-2', studentEmail: 'alex.morgan@campus.edu', title: 'Frontend Engineer', company: 'Vercel', type: 'Job', status: 'Interview', appliedAt: '2026-12-14', updatedAt: '2026-12-19', interviewAt: '2027-01-08', note: 'Technical conversation scheduled for next week.' },
  { id: 'app-2', jobId: 'intern-1', studentEmail: 'alex.morgan@campus.edu', title: 'Software Engineering Intern', company: 'Stripe', type: 'Internship', status: 'In review', appliedAt: '2026-12-12', updatedAt: '2026-12-18', note: 'Your application is being reviewed by the hiring team.' },
  { id: 'app-3', jobId: 'job-1', studentEmail: 'alex.morgan@campus.edu', title: 'Product Designer', company: 'Linear', type: 'Job', status: 'Applied', appliedAt: '2026-12-10', updatedAt: '2026-12-10', note: 'Application submitted successfully.' },
  { id: 'app-4', jobId: 'intern-2', studentEmail: 'alex.morgan@campus.edu', title: 'Visual Design Intern', company: 'Dropbox', type: 'Internship', status: 'Shortlisted', appliedAt: '2026-12-07', updatedAt: '2026-12-15', note: 'The team would like to learn more about your portfolio.' },
  { id: 'app-5', jobId: 'job-4', studentEmail: 'alex.morgan@campus.edu', title: 'Data Analyst', company: 'Figma', type: 'Job', status: 'Rejected', appliedAt: '2026-11-30', updatedAt: '2026-12-06', note: 'The team decided to move forward with other candidates.' },
];

export const seedApplicants = [
  { id: 'student-1', name: 'Jordan Lee', email: 'jordan.lee@campus.edu', school: 'Northwestern University', major: 'Computer Science', year: '2026', skills: ['React', 'TypeScript', 'Figma'], role: 'student', status: 'Applied', appliedTo: 'Frontend Engineer', appliedAt: '2026-12-18T10:00:00.000Z' },
  { id: 'student-2', name: 'Avery Chen', email: 'avery.chen@campus.edu', school: 'University of Michigan', major: 'Human-Computer Interaction', year: '2025', skills: ['Figma', 'Research', 'Prototyping'], role: 'student', status: 'Shortlisted', appliedTo: 'Product Designer', appliedAt: '2026-12-22T10:00:00.000Z' },
  { id: 'student-3', name: 'Sam Rivera', email: 'sam.rivera@campus.edu', school: 'UCLA', major: 'Statistics', year: '2026', skills: ['Python', 'SQL', 'Tableau'], role: 'student', status: 'Applied', appliedTo: 'Data Analyst', appliedAt: '2026-12-12T10:00:00.000Z' },
  { id: 'student-4', name: 'Taylor Morgan', email: 'taylor.morgan@campus.edu', school: 'NYU', major: 'Marketing', year: '2025', skills: ['Content', 'Analytics', 'Research'], role: 'student', status: 'Rejected', appliedTo: 'Growth Marketing Associate', appliedAt: '2026-12-15T10:00:00.000Z' },
];

export const seedDirectory = [
  { id: 'directory-1', name: 'Jordan Lee', email: 'jordan.lee@campus.edu', school: 'Northwestern University', role: 'Student', status: 'Active' },
  { id: 'directory-2', name: 'Avery Chen', email: 'avery.chen@campus.edu', school: 'University of Michigan', role: 'Student', status: 'Active' },
  { id: 'directory-3', name: 'Sam Rivera', email: 'sam.rivera@campus.edu', school: 'UCLA', role: 'Student', status: 'Active' },
  { id: 'directory-4', name: 'Taylor Morgan', email: 'taylor.morgan@campus.edu', school: 'NYU', role: 'Student', status: 'Pending' },
  { id: 'directory-5', name: 'Morgan Patel', email: 'morgan@linear.app', school: 'Linear', role: 'Recruiter', status: 'Active' },
  { id: 'directory-6', name: 'Casey Brooks', email: 'casey@vercel.com', school: 'Vercel', role: 'Recruiter', status: 'Pending' },
];
