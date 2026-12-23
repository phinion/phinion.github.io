// Career, skills and contact details, shared by the home and contact pages.

export const experience = [
  {
    role: "Game Engineer",
    company: "Code Wizards",
    period: "July 2023 – Present",
    location: "Reading, UK",
    description:
      "Developing and supporting games across multiple platforms, from early prototyping through release and live support.",
    responsibilities: [
      "Designed and implemented gameplay systems and features using Unity and C#.",
      "Developed and optimised Unity applications for Nintendo Switch, PlayStation 5 and mobile.",
      "Worked across physics, UI, multiplayer, animation and audio systems.",
      "Built custom Unity Editor tools and contributed to performance optimisation.",
      "Supported CI/CD workflows using TeamCity for automated builds and deployments.",
      "Collaborated with clients on technical requirements and represented products at industry events."
    ],
    technologies: [
      "Unity",
      "Unreal",
      "C#",
      "C++",
      "Go",
      "Nintendo Switch",
      "PS5",
      "Mobile",
      "Azure",
      "Nakama",
      "PlayFab",
      "Pragma",
      "CI/CD"
    ]
  },
  {
    role: "Lead Programmer",
    company: "Fireslug Studios",
    period: "November 2020 – July 2023",
    location: "Remote",
    description:
      "Led a team of programmers developing a 3D action RPG in Unity.",
    responsibilities: [
      "Led and coordinated the programming team, delegating tasks and managing dependencies.",
      "Planned development milestones and translated requirements into actionable tasks.",
      "Designed and implemented gameplay systems and features using Unity and C#.",
      "Collaborated with other team leads on priorities and technical requirements.",
      "Conducted technical interviews and participated in recruitment."
    ],
    technologies: [
      "Unity",
      "C#",
      "Gameplay Systems",
      "Technical Leadership"
    ]
  }
];

export const skillGroups = [
  {
    title: "Game Development",
    skills: [
      "Unity", "C#", "Gameplay Architecture",
      "Physics", "Multiplayer", "UI",
      "Animation", "Audio", "Optimisation"
    ]
  },
  {
    title: "Programming",
    skills: [
      "C++", "Python", "HTML",
      "CSS", "GLSL", "Unity Editor Tools"
    ]
  },
  {
    title: "Tools & DevOps",
    skills: [
      "Git", "Rider", "Visual Studio",
      "TeamCity", "CI/CD", "AWS",
      "Azure", "Docker"
    ]
  }
];

export const education = [
  {
    period: "2017 – 2020",
    title: "Games Software Engineering",
    place: "Bournemouth University"
  },
  {
    period: "September 2026",
    title: "AWS Certified Developer – Associate",
    place: "Amazon Web Services"
  }
];

export const interests = [
  "Music & Guitar",
  "Dance",
  "Yoga",
  "Climbing",
  "Technology",
  "Board Games",
  "Game Design"
];
export const email = "yashvishwanath@yahoo.com";

export const contactLinks = [
  {
    title: "Email",
    description: "Send me a message",
    icon: "✉️",
    href: `mailto:${email}`,
    external: false
  },
  {
    title: "GitHub",
    description: "Explore my code and projects",
    icon: "💻",
    href: "https://github.com/phinion",
    external: true
  },
  {
    title: "LinkedIn",
    description: "Connect with me professionally",
    icon: "🔗",
    href: "https://www.linkedin.com/in/yash-vishwanath/",
    external: true
  },
  {
    title: "Download CV",
    description: "View my experience and technical skills",
    icon: "📄",
    href: "/files/Yash-Vishwanath-CV.pdf",
    external: false,
    download: true
  }
];
