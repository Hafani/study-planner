import type { StudySession } from "../types";

// Sum of minutes across any list of sessions
export function totalMinutes(sessions: StudySession[]): number {
  return sessions.reduce((sum, s) => sum + s.durationMinutes, 0);
}

//function that returns the total minutes spent on one topic
export function minutesForTopic(sessions: StudySession[], topicId: number) : number{
    const topic = sessions.filter((s) => s.topicId === topicId);

    return totalMinutes(topic);
}

// Average confidence of rated sessions, or null if none are rated
export function averageConfidence(sessions: StudySession[]): number | null {
  const rated = sessions.filter((s) => s.confidence !== undefined);
  if (rated.length === 0) return null;
  const total = rated.reduce((sum, s) => sum + (s.confidence ?? 0), 0);
  return total / rated.length;
}