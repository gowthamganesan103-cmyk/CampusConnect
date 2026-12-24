import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { seedApplicants, seedApplications, seedDirectory, seedInternships, seedJobs } from '../data/seed';
import { readStorage, writeStorage } from '../services/storageService';

const DemoContext = createContext(null);
const emptyProfile = {
  name: 'Alex Morgan',
  email: 'alex.morgan@campus.edu',
  school: 'University of California, Berkeley',
  major: 'Computer Science',
  graduation: '2026',
  bio: 'Curious computer science student who loves building thoughtful products and bringing ideas to life.',
  skills: ['React', 'JavaScript', 'Figma', 'Product thinking'],
  projects: 'Campus events discovery app · Open-source study planner',
  certifications: 'Google UX Design Certificate',
  resumeName: '',
};
const seedNotifications = [
  { id: 'note-1', title: 'Interview invitation', body: 'Vercel would like to meet you next week.', time: '2 hours ago', unread: true },
  { id: 'note-2', title: 'Profile tip', body: 'Add a project to make your profile stand out.', time: 'Yesterday', unread: true },
  { id: 'note-3', title: 'New roles for you', body: 'We found 3 new opportunities matching your skills.', time: '2 days ago', unread: false },
];

function applicationNoteForStatus(status) {
  const notes = {
    Applied: 'Application submitted successfully.',
    'In review': 'Your application is being reviewed by the hiring team.',
    Interview: 'The hiring team would like to invite you to an interview.',
    Shortlisted: 'The team would like to learn more about your application.',
    Rejected: 'The team decided to move forward with other candidates.',
  };
  return notes[status] || `Your application status changed to ${status}.`;
}

function getInitial(key, fallback) {
  return readStorage(key, fallback);
}

function getInitialProfilesByUser() {
  const profilesByUser = getInitial('cc-profiles-by-user', {});
  const validProfilesByUser = profilesByUser && typeof profilesByUser === 'object' && !Array.isArray(profilesByUser)
    ? Object.fromEntries(Object.entries(profilesByUser).filter(([, profile]) => profile && typeof profile === 'object' && !Array.isArray(profile)))
    : {};
  const storedLegacyProfile = getInitial('cc-profile', emptyProfile);
  const legacyProfile = storedLegacyProfile && typeof storedLegacyProfile === 'object' && !Array.isArray(storedLegacyProfile)
    ? storedLegacyProfile
    : emptyProfile;
  const legacyEmail = typeof legacyProfile.email === 'string' ? legacyProfile.email.trim().toLowerCase() : emptyProfile.email;
  if (!Object.prototype.hasOwnProperty.call(validProfilesByUser, legacyEmail)) {
    validProfilesByUser[legacyEmail] = legacyProfile;
  }
  return validProfilesByUser;
}

function getInitialNotificationsByUser() {
  const notificationsByUser = getInitial('cc-notifications-by-user', {});
  const validNotificationsByUser = notificationsByUser && typeof notificationsByUser === 'object' && !Array.isArray(notificationsByUser)
    ? Object.fromEntries(Object.entries(notificationsByUser).filter(([, notifications]) => Array.isArray(notifications)))
    : {};
  const legacyNotifications = getInitial('cc-notifications', seedNotifications);
  if (!Object.prototype.hasOwnProperty.call(validNotificationsByUser, emptyProfile.email)) {
    validNotificationsByUser[emptyProfile.email] = Array.isArray(legacyNotifications) ? legacyNotifications : [];
  }
  return validNotificationsByUser;
}

function getInitialSavedByUser() {
  const savedByUser = getInitial('cc-saved-by-user', {});
  const validSavedByUser = savedByUser && typeof savedByUser === 'object' && !Array.isArray(savedByUser)
    ? Object.fromEntries(Object.entries(savedByUser).filter(([, ids]) => Array.isArray(ids)))
    : {};
  const legacySavedIds = getInitial('cc-saved', ['job-1', 'intern-2']);
  if (!Object.prototype.hasOwnProperty.call(validSavedByUser, emptyProfile.email)) {
    validSavedByUser[emptyProfile.email] = Array.isArray(legacySavedIds) ? legacySavedIds : [];
  }
  return validSavedByUser;
}

export function DemoProvider({ children }) {
  const [user, setUser] = useState(() => getInitial('cc-user', null));
  const [profilesByUser, setProfilesByUser] = useState(getInitialProfilesByUser);
  const [jobs, setJobs] = useState(() => getInitial('cc-jobs', seedJobs));
  const [internships, setInternships] = useState(() => getInitial('cc-internships', seedInternships));
  const [applications, setApplications] = useState(() => getInitial('cc-applications', seedApplications)
    .map((application) => ({ ...application, studentEmail: application.studentEmail || emptyProfile.email })));
  const [savedByUser, setSavedByUser] = useState(getInitialSavedByUser);
  const [directory, setDirectory] = useState(() => getInitial('cc-directory', seedDirectory));
  const [applicants, setApplicants] = useState(() => getInitial('cc-applicants', seedApplicants));
  const [notificationsByUser, setNotificationsByUser] = useState(getInitialNotificationsByUser);
  const activeEmail = user?.email?.trim().toLowerCase() || emptyProfile.email;
  const profile = profilesByUser[activeEmail] || { ...emptyProfile, name: user?.name || emptyProfile.name, email: activeEmail };
  const notifications = notificationsByUser[activeEmail] || [];

  const persist = useCallback((key, setter, value) => {
    setter(value);
    writeStorage(key, value);
  }, []);

  const login = useCallback(({ email, role }) => {
    const normalizedEmail = email.trim().toLowerCase();
    const nameFromEmail = normalizedEmail.split('@')[0].split(/[._-]/).map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(' ');
    const nextUser = {
      name: role === 'student' && normalizedEmail === emptyProfile.email ? emptyProfile.name : nameFromEmail || 'Demo User',
      email: normalizedEmail,
      role,
      company: role === 'recruiter' ? 'Acme Studio' : undefined,
    };
    persist('cc-user', setUser, nextUser);
    return nextUser;
  }, [persist]);

  const register = useCallback(({ name, email, role, company }) => {
    const nextUser = { name: name.trim(), email: email.trim().toLowerCase(), role, company: company?.trim() || undefined };
    persist('cc-user', setUser, nextUser);
    if (role === 'student') {
      persist('cc-profiles-by-user', setProfilesByUser, {
        ...profilesByUser,
        [nextUser.email]: { ...emptyProfile, name: nextUser.name, email: nextUser.email },
      });
    }
    const row = { id: `directory-${Date.now()}`, name: nextUser.name, email: nextUser.email, school: company || 'New member', role: role === 'student' ? 'Student' : 'Recruiter', status: 'Pending' };
    persist('cc-directory', setDirectory, [row, ...directory]);
    return nextUser;
  }, [directory, persist, profilesByUser]);

  const logout = useCallback(() => persist('cc-user', setUser, null), [persist]);
  const updateProfile = useCallback((updates) => {
    const updatedEmail = typeof updates.email === 'string' && updates.email.trim()
      ? updates.email.trim().toLowerCase()
      : activeEmail;
    const next = { ...profile, ...updates, email: updatedEmail };
    const nextProfiles = { ...profilesByUser, [updatedEmail]: next };
    if (updatedEmail !== activeEmail) delete nextProfiles[activeEmail];
    persist('cc-profiles-by-user', setProfilesByUser, nextProfiles);
    if (user) {
      const nextUser = { ...user, name: next.name, email: updatedEmail };
      persist('cc-user', setUser, nextUser);
    }
    return next;
  }, [activeEmail, persist, profile, profilesByUser, user]);

  const toggleSaved = useCallback((id) => {
    const email = user?.email?.trim().toLowerCase() || emptyProfile.email;
    const currentSavedIds = savedByUser[email] || [];
    const next = currentSavedIds.includes(id) ? currentSavedIds.filter((item) => item !== id) : [id, ...currentSavedIds];
    persist('cc-saved-by-user', setSavedByUser, { ...savedByUser, [email]: next });
    return next.includes(id);
  }, [persist, savedByUser, user]);

  const apply = useCallback((item, type) => {
    const studentEmail = (user?.email || profile.email).trim().toLowerCase();
    const existing = applications.find((application) => application.jobId === item.id
      && application.studentEmail?.toLowerCase() === studentEmail);
    if (existing) return { applied: false, application: existing };
    const applicationId = `app-${Date.now()}`;
    const appliedAt = new Date().toISOString();
    const nextApplication = {
      id: applicationId,
      jobId: item.id,
      studentEmail,
      title: item.title,
      company: item.company,
      type,
      status: 'Applied',
      appliedAt,
      updatedAt: appliedAt,
      note: 'Application submitted successfully.',
    };
    persist('cc-applications', setApplications, [nextApplication, ...applications]);
    const nextApplicant = {
      id: `candidate-${applicationId}`,
      applicationId,
      jobId: item.id,
      name: profile.name || user?.name || 'CampusConnect student',
      email: profile.email || user?.email || '',
      school: profile.school || '',
      major: profile.major || '',
      year: profile.graduation || '',
      skills: profile.skills || [],
      role: 'student',
      status: 'Applied',
      appliedTo: item.title,
    };
    persist('cc-applicants', setApplicants, [nextApplicant, ...applicants]);
    return { applied: true, application: nextApplication };
  }, [applications, applicants, persist, profile, user]);

  const savePosting = useCallback((item, type) => {
    const key = type === 'Internship' ? 'cc-internships' : 'cc-jobs';
    const setter = type === 'Internship' ? setInternships : setJobs;
    const current = type === 'Internship' ? internships : jobs;
    const next = item.id ? current.map((posting) => posting.id === item.id ? { ...posting, ...item } : posting) : [{ ...item, id: `${type.toLowerCase()}-${Date.now()}`, posted: 'Just now', featured: false }, ...current];
    persist(key, setter, next);
    return next[0];
  }, [internships, jobs, persist]);

  const deletePosting = useCallback((id, type) => {
    const key = type === 'Internship' ? 'cc-internships' : 'cc-jobs';
    const setter = type === 'Internship' ? setInternships : setJobs;
    const current = type === 'Internship' ? internships : jobs;
    persist(key, setter, current.filter((posting) => posting.id !== id));
  }, [internships, jobs, persist]);

  const updateApplication = useCallback((id, status) => {
    const updatedAt = new Date().toISOString();
    const next = applications.map((application) => application.id === id
      ? { ...application, status, updatedAt, note: applicationNoteForStatus(status) }
      : application);
    persist('cc-applications', setApplications, next);
    const nextApplicants = applicants.map((person) => person.applicationId === id ? { ...person, status } : person);
    if (nextApplicants.some((person, index) => person !== applicants[index])) {
      persist('cc-applicants', setApplicants, nextApplicants);
    }
  }, [applications, applicants, persist]);

  const updateDirectoryStatus = useCallback((id, status) => {
    persist('cc-directory', setDirectory, directory.map((person) => person.id === id ? { ...person, status } : person));
  }, [directory, persist]);

  const updateApplicantStatus = useCallback((id, status) => {
    const updatedAt = new Date().toISOString();
    const applicant = applicants.find((person) => person.id === id);
    persist('cc-applicants', setApplicants, applicants.map((person) => person.id === id ? { ...person, status } : person));
    if (applicant?.applicationId) {
      persist('cc-applications', setApplications, applications.map((application) => application.id === applicant.applicationId ? { ...application, status, updatedAt } : application));
    }
  }, [applicants, applications, persist]);

  const markNotificationsRead = useCallback(() => {
    const next = notifications.map((note) => ({ ...note, unread: false }));
    persist('cc-notifications-by-user', setNotificationsByUser, { ...notificationsByUser, [activeEmail]: next });
  }, [activeEmail, notifications, notificationsByUser, persist]);

  const savedIds = savedByUser[activeEmail] || [];

  const visibleApplications = user?.role === 'student'
    ? applications.filter((application) => application.studentEmail?.toLowerCase() === user.email.toLowerCase())
    : applications;

  const value = useMemo(() => ({
    user, profile, jobs, internships, applications: visibleApplications, savedIds, directory, applicants, notifications,
    login, register, logout, updateProfile, toggleSaved, apply, savePosting,
    deletePosting, updateApplication, updateDirectoryStatus, updateApplicantStatus, markNotificationsRead,
  }), [user, profile, jobs, internships, applications, visibleApplications, savedIds, directory, applicants, notifications, login, register, logout, updateProfile, toggleSaved, apply, savePosting, deletePosting, updateApplication, updateDirectoryStatus, updateApplicantStatus, markNotificationsRead]);

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const value = useContext(DemoContext);
  if (!value) throw new Error('useDemo must be used within DemoProvider');
  return value;
}
