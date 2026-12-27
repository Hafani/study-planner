import { describe, expect, it} from "vitest";
import type { StudySession} from "../types";
import { averageConfidence, minutesForTopic, totalMinutes } from "./stats";

const sessions: StudySession[] = [
  { id: 1, topicId: 2, startedAt: "2026-12-08T09:00:00", durationMinutes: 45, confidence: 3 },
  { id: 2, topicId: 2, startedAt: "2026-12-08T14:00:00", durationMinutes: 30 },   // unrated
  { id: 3, topicId: 1, startedAt: "2026-12-07T10:00:00", durationMinutes: 60, confidence: 5 },
];

describe("totalMinutes", () => {
    it("adds up every session", () => {
        expect(totalMinutes(sessions)).toBe(135);
    });
    it("is 0 for no sessions", () => {
        expect(totalMinutes([])).toBe(0);
    });
});

describe("minutesForTopic", () => {
    it("only counts for chosen topic", () => {
        expect(minutesForTopic(sessions, 2)).toBe(75);
    });
    it("is 0 for a topic with no sessions", () => {
        expect(minutesForTopic(sessions, 99)).toBe(0);
    });
});

describe("averageConfidence", () => {
    it("ignores unrated sessions", () => {
        expect(averageConfidence(sessions)).toBe(4);
    });
    it("is null when nothing is rated", () => {
        expect(averageConfidence([sessions[1]])).toBeNull();
    });
    it("averages only rated sessions, however many unrated ones there are", () => {
        // Two sessions rated 5, plus three unrated ones
        const mixed: StudySession[] = [
            { id: 1, topicId: 1, startedAt: "2026-12-01T09:00:00", durationMinutes: 30, confidence: 5 },
            { id: 2, topicId: 1, startedAt: "2026-12-02T09:00:00", durationMinutes: 30, confidence: 5 },
            { id: 3, topicId: 1, startedAt: "2026-12-03T09:00:00", durationMinutes: 30 },
            { id: 4, topicId: 1, startedAt: "2026-12-04T09:00:00", durationMinutes: 30 },
            { id: 5, topicId: 1, startedAt: "2026-12-05T09:00:00", durationMinutes: 30 },
        ];
        // The only correct answer: (5 + 5) / 2 = 5
        expect(averageConfidence(mixed)).toBe(5);
    });
});