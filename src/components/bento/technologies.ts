/* Logos in their own colours, in the dark-background version where there is one. Sources: src/assets/tech/SOURCES.md.
   They stand for the wider world of development tools, not for integrations or partners: Sage is fictional. */
const files = import.meta.glob<string>("../../assets/tech/*.svg", { eager: true, import: "default" });
const NAMES = {
  typescript: "TypeScript",
  javascript: "JavaScript",
  dart: "Dart",
  java: "Java",
  react: "React",
  flutter: "Flutter",
  android: "Android",
  html5: "HTML5",
  css3: "CSS3",
  nodejs: "Node.js",
  express: "Express",
  nextjs: "Next.js",
  prisma: "Prisma",
  aws: "AWS",
  postgresql: "PostgreSQL",
  firebase: "Firebase",
  nginx: "NGINX",
  vercel: "Vercel",
  testinglibrary: "Testing Library",
  jest: "Jest",
  cypress: "Cypress",
  docker: "Docker",
  git: "Git",
  jira: "Jira",
  github: "GitHub",
  gitlab: "GitLab",
  vscode: "Visual Studio Code",
  androidstudio: "Android Studio",
  sonarqube: "SonarQube",
  figma: "Figma",
};

export const TECHNOLOGIES = Object.values(NAMES);
export const LOGOS = Object.keys(NAMES).map((id) => files[`../../assets/tech/${id}.svg`]);
