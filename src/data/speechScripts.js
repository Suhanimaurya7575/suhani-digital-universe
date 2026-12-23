
import { PLANET_INFO, PROFILE } from "./portfolioData";

// Turns written text into text that text-to-speech reads naturally.
export function speakable(text = "") {
  return String(text ?? "")
    .replace(/\s*\(([^)]*)\)/g, (_, inner) =>
      /^[A-Z]{2,6}$/.test(inner) ? "" : ` ${inner}`
    )
    .replace(/(\w)–(\w)/g, "$1 to $2")
    .replace(/\s–\s/g, ", ")
    .replace(/Class XII\b/g, "Class twelve")
    .replace(/Class X\b/g, "Class ten")
    .replace(/Pvt\. Ltd\./g, "Private Limited")
    .replace(/\b(BCA|HDCA|TCS|AIIT|CCC|CGPA|MERN|IT)\b/g, (m) =>
      m.split("").join(" ")
    )
    .replace(/\bAPIs\b/g, "A P Is")
    .replace(/\bAPI\b/g, "A P I")
    .replace(/\s{2,}/g, " ")
    .trim();
}

// One sentence: text is shown in the caption, say is what voice reads.
const S = (text, say) => ({
  text,
  say: say ?? speakable(text),
});

const sentencesOf = (paragraph = "") =>
  String(paragraph ?? "").split(/(?<=[.!?])\s+/).filter(Boolean);

const joinList = (items = []) =>
  items.length <= 1
    ? items[0] ?? ""
    : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;

const spell = (value = "") => String(value).split("").join(" ");

const ORDINALS = ["First", "Second", "Third", "Fourth", "Fifth"];

const builders = {
  sun: () => [
    S("Welcome to Suhani Maurya's Solar Universe."),
    S(
      `Suhani is a ${PROFILE.title.replace("|", "and")} based in ${PROFILE.location}.`
    ),
    S(
      "Currently a BCA student at Integral University, Suhani has completed a Full Stack Development internship and built projects including an e-commerce application, an authentication system and a GitHub profile finder."
    ),
    S("Every planet in this universe holds one part of the professional profile."),
    S("Click any planet to explore it."),
  ],

  mercury: () => {
    const info = PLANET_INFO.mercury;
    const cats = PLANET_INFO.saturn.categories.filter(
      (c) => c.name !== "Core Concepts"
    );

    return [
      S("Mercury. Technical Skills."),
      S(`A toolkit of ${info.skills.length} technologies.`),
      ...cats.map((c) => S(`${c.name}: ${joinList(c.items)}.`)),
    ];
  },

  venus: () => {
    const info = PLANET_INFO.venus;
    const out = [S("Venus. Education.")];

    info.entries.forEach((e) => {
      out.push(S(`${e.level}, ${e.place}, ${e.year}.`));
      if (e.highlight) out.push(S(`${e.highlight}.`));
    });

    return out;
  },

  earth: () => {
    const info = PLANET_INFO.earth;
    const out = [
      S("Earth. Projects."),
      S(`There are ${info.projects.length} live projects.`),
    ];

    info.projects.forEach((p, i) => {
      out.push(S(`${ORDINALS[i] ?? "Next"} project: ${p.title}.`));
      sentencesOf(p.description).forEach((line) => out.push(S(line)));
      out.push(S(`Built with ${joinList(p.tech)}.`));
    });

    out.push(S("Each project has a live link in the panel."));
    return out;
  },

  mars: () => {
    const info = PLANET_INFO.mars;

    return [
      S("Mars. Internship."),
      S(`${info.role} at ${info.company}, ${info.period}.`),
      ...info.points.map((p) => S(p)),
    ];
  },

  jupiter: () => {
    const info = PLANET_INFO.jupiter;

    return [
      S("Jupiter. Certifications and Achievements."),
      S(`${info.items.length} milestones are stored here.`),
      ...info.items.map((item) =>
        S(item.endsWith(".") ? item : `${item}.`)
      ),
    ];
  },

  saturn: () => {
    const info = PLANET_INFO.saturn;

    return [
      S("Saturn. The Technology Universe."),
      S("Use the ring tabs to explore each category."),
      ...info.categories.map((c) =>
        S(`${c.name}: ${joinList(c.items)}.`)
      ),
    ];
  },

  uranus: () => [
    S("Uranus. Professional Profile."),
    ...sentencesOf(PLANET_INFO.uranus.summary).map((line) => S(line)),
  ],

  neptune: () => {
    const email = PROFILE.email || "";
    const emailSay = email
      .replace("@", " at ")
      .replace(/\./g, " dot ")
      .replace(/\d+/g, (m) => ` ${spell(m)} `);

    // Telegram replaces the old phone contact.
    const telegram = PROFILE.telegram || "@suhani_shine";

    return [
      S("Neptune. Contact."),
      S(`Based in ${PROFILE.location}.`),
      S(`Email: ${email}`, `Email: ${emailSay}.`),
      S(`Telegram: ${telegram}.`),
      S(
        "LinkedIn and GitHub links, and a resume download button, are available in the panel."
      ),
    ];
  },
};

const cache = {};

export function getScript(id) {
  const key = builders[id] ? id : "sun";

  if (!cache[key]) {
    cache[key] = {
      id: key,
      sentences: builders[key](),
    };
  }

  return cache[key];
}
