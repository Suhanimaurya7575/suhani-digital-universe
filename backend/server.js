
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import { PROFILE, PLANET_INFO } from "../src/data/portfolioData.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:4173",
  "https://suhani-digital-universe.vercel.app",
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
  })
);

app.use(express.json());

// Backend health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Suhani Portfolio AI Backend is running!"
  });
});

// Portfolio Assistant
function getPortfolioAnswer(message) {
  const question = message.toLowerCase();

  // Skills
  if (question.includes("skill") || question.includes("technology") || question.includes("tech stack")) {
    return {
      answer: `Suhani knows these technologies: ${PLANET_INFO.mercury.skills.join(", ")}.`,
      planet: "mercury"
    };
  }

  // Projects
  if (question.includes("project") || question.includes("work")) {
    const projects = PLANET_INFO.earth.projects;

    const details = projects.map(project =>
      `${project.title}: ${project.description} Live link: ${project.live}`
    ).join("\n\n");

    return {
      answer: `Here are Suhani's projects:\n\n${details}`,
      planet: "earth"
    };
  }

  // Education
  if (question.includes("education") || question.includes("college") || question.includes("cgpa") || question.includes("study")) {
    const education = PLANET_INFO.venus.entries;

    const details = education.map(item =>
      `${item.level} - ${item.place} (${item.year}) ${item.highlight || ""}`
    ).join("\n");

    return {
      answer: `Suhani's education details:\n${details}`,
      planet: "venus"
    };
  }

  // Internship
  if (question.includes("internship") || question.includes("experience")) {
    const internship = PLANET_INFO.mars;

    return {
      answer: `${internship.role} at ${internship.company}. Period: ${internship.period}. Technology: ${internship.stack}. Status: ${internship.status}.`,
      planet: "mars"
    };
  }

  // Certifications
  if (question.includes("certificate") || question.includes("certification") || question.includes("achievement")) {
    return {
      answer: `Suhani's certifications and achievements:\n${PLANET_INFO.jupiter.items.join("\n")}`,
      planet: "jupiter"
    };
  }

  // About
  if (question.includes("about") || question.includes("who is") || question.includes("profile")) {
    return {
      answer: `${PROFILE.name} is a ${PROFILE.title} based in ${PROFILE.location}. ${PROFILE.summary}`,
      planet: "uranus"
    };
  }

  // Contact
  if (question.includes("contact") || question.includes("email") || question.includes("linkedin") || question.includes("github")) {
    return {
      answer: `You can connect with Suhani through:\nEmail: ${PROFILE.email}\nLinkedIn: ${PROFILE.linkedin}\nGitHub: ${PROFILE.github}`,
      planet: "neptune"
    };
  }

  // Greeting
  if (question.includes("hello") || question.includes("hi") || question.includes("hey")) {
    return {
      answer: "Hello! Welcome to Suhani's Solar Universe. Ask me about her skills, education, projects, internship or certifications.",
      planet: "sun"
    };
  }

  return {
    answer: "I can help you explore Suhani's portfolio. Ask me about her skills, education, projects, internship, certifications or contact details.",
    planet: null
  };
}

// Chat API
app.post("/api/chat", (req, res) => {
  const { message } = req.body;

  if (!message || typeof message !== "string" || !message.trim()) {
    return res.status(400).json({
      success: false,
      message: "Please enter a question."
    });
  }

  const result = getPortfolioAnswer(message);

  res.json({
    success: true,
    reply: result.answer,
    suggestedPlanet: result.planet
  });
});

app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});
