export const PROFILE = {
  name: "Suhani Maurya",
  title: "Web Developer | Full Stack Developer",
  location: "Lucknow, Uttar Pradesh",
  telegram: "@suhani_shine",
  email: "suhanimaurya4468@gmail.com",
  linkedin: "https://www.linkedin.com/in/suhani-maurya-877916379/",
  github: "https://github.com/Suhanimaurya7575",
  resume: "/resume/suhanimaurya_resume.pdf",
  summary:
    "BCA student and aspiring Web Developer with hands-on experience building responsive web applications using the MERN stack. Familiar with frontend development, REST API integration, authentication, database operations and version control. Completed a Full Stack Development internship and developed projects including an e-commerce application, authentication system and GitHub profile finder. Eager to contribute to a development team and strengthen problem-solving and software engineering skills.",
};

// Top navigation shortcuts. target = planet id, or "home" to return to the full solar system.
export const QUICK_LINKS = [
  { label: "Explore Universe", target: "home" },
  { label: "About", target: "uranus" },
  { label: "Skills", target: "mercury" },
  { label: "Projects", target: "earth" },
  { label: "Experience", target: "mars" },
  { label: "Contact", target: "neptune" },
];

const skills = [
  "JavaScript", "Python", "Java (fundamentals)", "HTML5", "CSS3", "React.js",
  "Bootstrap", "Tailwind CSS", "Vite", "Node.js", "Express.js", "REST APIs",
  "MongoDB", "MySQL", "Git", "GitHub", "VS Code", "Postman",
];

const certifications = [
  "TCS iON Career Edge – Young Professional",
  "Front End Development – Skilllearn",
  "Applied Data Science with Python – Integral University",
  "HDCA – AIIT Computer Institute",
  "Course on Computer Concepts (CCC)",
  "Recognition in essay and story writing activities",
];

// Technical categories — Mercury and Uranus ke liye
export const TECH_CATEGORIES = [
  {
    name: "Programming",
    items: ["JavaScript", "Python", "Java (fundamentals)"],
  },
  {
    name: "Frontend",
    items: [
      "HTML5",
      "CSS3",
      "React.js",
      "Bootstrap",
      "Tailwind CSS",
      "Vite",
    ],
  },
  {
    name: "Backend",
    items: ["Node.js", "Express.js", "REST APIs"],
  },
  {
    name: "Database",
    items: ["MongoDB", "MySQL"],
  },
  {
    name: "Tools",
    items: ["Git", "GitHub", "VS Code", "Postman"],
  },
  {
    name: "Core Concepts",
    items: [
      "Responsive Design",
      "CRUD Operations",
      "Authentication",
      "API Integration",
    ],
  },
];

// Extra Curricular Activities — Saturn ke liye
const extracurricularActivities = [
  {
    name: "Social Work & NGO",
    items: [
      "Bharat Vikas Parishad — Assistant Social Worker",
      "NGO and Community Social Activities",
      "Free Education Activities for 50 Students",
    ],
  },
  {
    name: "Literary & Creative",
    items: [
      "Essay Writer",
      "Poetry Writer",
      "Story Writer",
      "Sketch Artist",
    ],
  },
  {
    name: "Leadership & Participation",
    items: [
      "Scout Guide Captain",
      "Class Representative",
      "Political Debate",
    ],
  },
  {
    name: "Sports & Discipline",
    items: [
      "Taekwondo",
    ],
  },
];
export const PLANET_INFO = {
  mercury: {
    title: "Technical Skills",
    subtitle: "Languages, frameworks, databases and tools",
    teaser: `${skills.length} technologies stored here`,
    skills,
  },
  venus: {
    title: "Education",
    subtitle: "Academic journey so far",
    teaser: "Degree, CGPA and school education",
    cgpa: 9.8,
    entries: [
      { level: "Bachelor of Computer Applications (BCA)", place: "Integral University, Lucknow", year: "2024–2027", highlight: "CGPA: 9.8" },
      { level: "Class XII", place: "Bright Career Inter College", year: "2023" },
      { level: "Class X", place: "Khun Khun Ji Girls Inter College", year: "2021" },
    ],
  },
  earth: {
    title: "Projects",
    subtitle: "Full-stack and frontend applications",
    teaser: "3 live projects stored here",
    projects: [
      {
        title: "ShopAura",
        subtitle: "E-commerce Web Application",
        description:
          "Built a MERN-stack e-commerce application with product browsing and shopping workflows. Implemented frontend pages and integrated backend APIs for core application functionality.",
        tech: ["MongoDB", "Express.js", "React.js", "Node.js", "Tailwind CSS"],
        live: "https://shop-aura-ecommerce.vercel.app/",
      },
      {
        title: "MERN Authentication System",
        subtitle: "Full-stack authentication app",
        description:
          "Developed a full-stack authentication application with a React frontend and Node.js/Express backend. Practised user authentication flow, API integration and database connectivity.",
        tech: ["MongoDB", "Express.js", "React.js", "Node.js"],
        live: "https://mern-authentication-system-phi.vercel.app/",
      },
      {
        title: "GitHub Profile Finder",
        subtitle: "GitHub user search app",
        description:
          "Created a web application to search GitHub users and display profile information using GitHub data.",
        tech: ["React.js", "JavaScript", "API Integration"],
        live: "https://git-hub-profile-finder-blond.vercel.app/",
      },
    ],
  },
  mars: {
    title: "Internship",
    subtitle: "Hands-on industry exposure",
    teaser: "Full Stack Development Internship",
    role: "Full Stack Development Intern",
    company: "Cognifyz IT Solutions Pvt. Ltd.",
    period: "May–June 2026",
    stack: "MERN stack",
    status: "Completed",
    points: [
      "Worked on full-stack web development tasks using the MERN stack.",
      "Practised building frontend interfaces and connecting application features with backend services.",
      "Gained practical exposure to application development workflows and debugging.",
    ],
  },
  jupiter: {
    title: "Certifications & Achievements",
    subtitle: "Learning milestones and recognition",
    teaser: `${certifications.length} certifications and achievements`,
    items: certifications,
  },
 saturn: {
  title: "Extra Curricular Activities",
  subtitle: "Social work, creativity, leadership and personal development",
  teaser: "Beyond academics — activities, interests and community contribution",
  categories: extracurricularActivities,
},
 uranus: {
  title: "Summary",
  subtitle: PROFILE.title,
  teaser: "My professional journey",

  summary: `I am a BCA student at Integral University with a strong passion for Full Stack Development and Software Engineering. I have hands-on experience in building web applications using the MERN stack, including React.js, Node.js, Express.js, and MongoDB.

I have developed projects such as ShopAura, a full-stack e-commerce platform, a MERN Authentication System, and a GitHub Profile Finder. These projects have helped me gain practical experience in frontend development, REST API integration, authentication, database management, and building responsive user interfaces.

During my Full Stack Development internship at Cognifyz IT Solutions, I gained exposure to professional development practices and strengthened my practical coding skills.

Beyond web development, I am continuously improving my Java programming, Data Structures and Algorithms, and problem-solving abilities. I enjoy exploring new technologies, learning through hands-on projects, and turning ideas into functional digital solutions.

My vision is to become a skilled software developer who builds efficient, scalable, and impactful applications while continuously growing with technology.`,

  facts: [
    // Keep your existing facts here
  ],
},
  neptune: {
    title: "Contact",
    subtitle: "Let's connect",
    teaser: "Email, phone, LinkedIn, GitHub and resume",
  },
};

// The Sun = the Welcome page. Numbers are counted from the data above (nothing invented).
const PLANET_IDS = ["mercury", "venus", "earth", "mars", "jupiter", "saturn", "uranus", "neptune"];

PLANET_INFO.sun = {
  title: "Welcome",
  subtitle: "Welcome to Suhani Maurya's Solar Universe",
  teaser: "Introduction & profile",
  greeting: "Welcome to Suhani Maurya's Solar Universe.",
  intro: PROFILE.summary.split(/(?<=\.)\s/)[0],
  stats: [
    { value: PLANET_INFO.earth.projects.length, label: "Live projects" },
    { value: skills.length, label: "Technologies" },
    { value: certifications.length, label: "Certifications" },
    { value: PLANET_INFO.venus.cgpa, decimals: 1, label: "CGPA" },
  ],
 legend: PLANET_IDS.map((id) => ({
  id,
  name: id.charAt(0).toUpperCase() + id.slice(1),
  stores: PLANET_INFO[id].title,
  description: PLANET_INFO[id].teaser,
})),
};