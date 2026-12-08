// "import type" brings in types only; they vanish when the code runs.
import type { Module, Topic, StudySession, TopicStatus } from "./types";

// ===== Some sample data =====

// The ": Module" label means TypeScript checks this object against the blueprint.
const cos314: Module = {
  id: 1,
  userId: 1,
  code: "COS 314",
  name: "Artificial Intelligence",
  semester: 1,
  examDate: null,
};

// "Topic[]" means "an array where every item is a Topic".
const topics: Topic[] = [
  { id: 1, moduleId: 1, title: "Search methods", difficulty: 2, status: "confident" },
  { id: 2, moduleId: 1, title: "Neural networks", difficulty: 4, status: "learning" },
  { id: 3, moduleId: 1, title: "Genetic algorithms", difficulty: 3, status: "not_started" },
];

const sessions: StudySession[] = [
  { id: 1, topicId: 2, startedAt: "2026-12-08T09:00:00", durationMinutes: 45, confidence: 3 },
  { id: 2, topicId: 2, startedAt: "2026-12-08T14:00:00", durationMinutes: 30 }, // not rated yet
  { id: 3, topicId: 1, startedAt: "2026-12-07T10:00:00", durationMinutes: 60, confidence: 5 },
];

// ===== Typed functions =====

// Parameters have types, and so does the return value (after the ")").
function totalMinutes(sessions: StudySession[]): number {
  // reduce walks the array, keeping a running total that starts at 0
  return sessions.reduce((sum, s) => sum + s.durationMinutes, 0);
}

// Using the TopicStatus type means callers can't pass a misspelled status.
function topicsByStatus(topics: Topic[], status: TopicStatus): Topic[] {
  return topics.filter((t) => t.status === status);
}

// Average confidence across sessions that HAVE a rating.
// Return null if none are rated (can't average nothing).
function averageConfidence(sessions: StudySession[]): number | null {

    const rated = sessions.filter((s) => s.confidence !== undefined);
    
    //if none of the sessions were rated
    if (rated.length === 0) return null;

    //total number of sessions rated
    //"?? 0" is needed because TypeScript doesn't realise
    // the filter above removed the undefined ones, so we reassure it.
    const tot = sessions.reduce((sum,s) => sum + (s.confidence ?? 0), 0);

    //average confidence rating
    return tot/rated.length;
}

//function that returns the total minutes spent on one topic
function minutesForTopic(sessions: StudySession[], topicId: number) : number{
    const topic = sessions.filter((s) => s.topicId === topicId);

    return totalMinutes(topic);
}


// ===== Try them out =====
console.log(`${cos314.code}: ${cos314.name}`);
console.log("Total minutes studied:", totalMinutes(sessions));
console.log("Still learning:", topicsByStatus(topics, "learning").map((t) => t.title));

console.log("Average confidence:", averageConfidence(sessions)); // should print 4

console.log("Total minutes spent on topic:", minutesForTopic(sessions, 2));
