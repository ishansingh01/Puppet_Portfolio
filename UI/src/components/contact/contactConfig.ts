/** Single source of truth for contact details used across the site. */
export const CONTACT = {
  email: 'ishansingh453@gmail.com',
  location: 'Greater Noida, India',
  timezone: 'IST (UTC+5:30)',
  links: {
    github: 'https://github.com/ishansingh01',
    // TODO: replace with your real profile URLs.
    linkedin: 'https://www.linkedin.com/in/',
    leetcode: 'https://leetcode.com/u/',
    // Drop your resume at UI/public/resume.pdf.
    resume: '/resume.pdf',
  },
} as const;
