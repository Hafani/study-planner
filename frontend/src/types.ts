//define fixed types for study planner 

//difficulty rating from 1-5
export type Rating = 1 | 2 | 3 | 4 | 5;

//ranges on topic covered and type of deadine for module
export type TopicStatus = "not_started" | "learning" | "confident";

export type DeadlineType = "assignment" | "class_test" | "practical" | "exam";

//Interface = describes the shape of an object : which fields it has and their types.
//export makesthe type usable in other files

export interface Module {
  id: number;
  userId: number;           // multi-user from day one: every module belongs to a user
  code: string;             // e.g. "COS 314"
  name: string;             // e.g. "Artificial Intelligence"
  semester: 1 | 2;
  examDate: string | null;  // "2027-06-10", or null if not known yet
}

export interface Topic {
  id: number;
  moduleId: number;         // which module this topic belongs to
  title: string;
  difficulty: Rating;
  status: TopicStatus;
}

export interface StudySession {
  id: number;
  topicId: number;
  startedAt: string;        // date + time, e.g. "2026-12-08T10:30:00"
  durationMinutes: number;
  confidence?: Rating;      // "?" = optional: missing until you rate the session
}

export interface Deadline {
  id: number;
  moduleId: number;
  title: string;
  type: DeadlineType;
  dueDate: string;
  weightPercent: number;    // how much it counts towards the module mark
}

//moduleId/ topicId act as foreignkeys

// What the "add module" form collects: a Module WITHOUT id and userId,
// because the app assigns those, not the user.
// Omit<Type, "keys"> builds a new type with those fields removed.
export type NewModule = Omit<Module, "id" | "userId">;

//logged-in user
export interface User{
  id: number;
  email: string;
}