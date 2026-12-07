import { tool } from "langchain";
import * as z from "zod";

export const universityInformation = [
  { topic: "attendance", information: "Students must maintain a minimum attendance of 75%." },
  { topic: "examination", information: "End-term examinations begin on December 15." },
  { topic: "fees", information: "The semester fee payment deadline is December 5." },
  { topic: "library", information: "The library is open from 8 AM to 10 PM." },
  { topic: "assignments", information: "Late submissions carry a penalty of 10% per day." },
  {
    topic: "scholarship",
    information: "Students with a CGPA above 9 are eligible to apply for a merit scholarship.",
  },
];

const TOPIC_ALIASES = {
  exam: "examination",
  exams: "examination",
  examinations: "examination",
  fee: "fees",
  tuition: "fees",
  assignment: "assignments",
  homework: "assignments",
  scholarships: "scholarship",
  merit: "scholarship",
};

/**
 * Looks up university information by topic (case-insensitive, handles simple plurals/aliases).
 */
export function lookupUniversityInformation(topic) {
  if (typeof topic !== "string" || !topic.trim()) {
    return {
      found: false,
      topic: "",
      message: "Topic must be a non-empty string.",
    };
  }

  const normalized = topic.trim().toLowerCase();
  const canonical = TOPIC_ALIASES[normalized] || normalized;

  const exactMatch = universityInformation.find((entry) => entry.topic === canonical);
  if (exactMatch) {
    return {
      found: true,
      topic: exactMatch.topic,
      information: exactMatch.information,
    };
  }

  // Fallback: match when query contains a known topic keyword (e.g., "library hours"),
  // requiring >= 4 chars before reverse-substring matching to avoid false positives like "a".
  const keywordMatch = universityInformation.find(
    (entry) =>
      canonical.includes(entry.topic) ||
      (canonical.length >= 4 && entry.topic.includes(canonical))
  );
  if (keywordMatch) {
    return {
      found: true,
      topic: keywordMatch.topic,
      information: keywordMatch.information,
    };
  }

  return {
    found: false,
    topic: normalized,
    availableTopics: universityInformation.map((entry) => entry.topic),
    message: `No university information found for topic "${normalized}".`,
  };
}

export const universityInfoSchema = z.object({
  topic: z
    .string()
    .trim()
    .min(1, "Topic must be a non-empty string")
    .describe(
      "The university policy topic to look up, such as attendance, examination, fees, library, assignments, or scholarship."
    ),
});

export const getUniversityInformationTool = tool(
  async ({ topic }) => {
    console.log("[Helpdesk Tool Called] get_university_information:", JSON.stringify({ topic }));
    const result = lookupUniversityInformation(topic);
    return JSON.stringify(result);
  },
  {
    name: "get_university_information",
    description:
      "Retrieve official internal university policy information for a given topic (attendance, examination, fees, library, assignments, scholarship).",
    schema: universityInfoSchema,
  }
);
