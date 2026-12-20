export type Language = 'en' | 'so' | 'am' | 'ar';

export type Role = 'admin' | 'teacher' | 'student';

export type ScreenId =
  | 'login'
  | 'home'
  | 'classes'
  | 'students'
  | 'attendance'
  | 'exams'
  | 'reminders'
  | 'teachers'
  | 'results'
  | 'accounts';

export type ClassLevel = 'KG' | 'Primary' | 'Secondary';

export type ShiftType = 'Morning' | 'Afternoon';

export type AttendanceStatus = 'P' | 'A' | 'L' | 'E';

export type ExamReminderType = 'Quiz' | 'Midterm' | 'Final' | 'Practical' | 'Other';

export interface Teacher {
  id: string;
  name: string;
  subject: string;
  phone: string;
  homeClassId: string;
}

export interface ClassItem {
  id: string;
  level: ClassLevel;
  grade: string; // e.g., "KG 1", "Grade 4", "Grade 8", "Grade 10"
  section: string; // "A", "B", "C"
  shift: ShiftType;
  teacherId: string;
}

export interface Student {
  id: string;
  code: string; // e.g., "FS-1041"
  fullName: string;
  gender: 'Female' | 'Male';
  birthDate: string; // YYYY-MM-DD
  classId: string;
  guardianName: string;
  guardianPhone: string;
}

// Record key: `${weekId}__${studentId}` -> { Mon: 'P', Tue: 'A', ... }
export type WeekdayKey = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri';

export type ScheduleDayKey = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat';

export type AttendanceRecord = Record<string, Record<WeekdayKey, AttendanceStatus>>;

// Record key: `${weekId}__${teacherId}` -> { Mon: 'P', Tue: 'A', ... } (Admin only)
export type TeacherAttendanceRecord = Record<string, Record<WeekdayKey, AttendanceStatus>>;

export interface TeacherScheduleSlot {
  id: string; // e.g., `${teacherId}__${day}__${period}`
  teacherId: string;
  day: ScheduleDayKey;
  period: number; // 1..6
  classId: string;
  subject: string;
  room?: string;
  notes?: string;
}

export interface ExamColumn {
  id: string;
  label: string;
  maxScore: number;
}

export interface ExamSheet {
  id: string;
  title: string;
  classId: string;
  status: 'draft' | 'published';
  date: string;
  columns: ExamColumn[];
  // marks[studentId][columnId] = numeric score (0..maxScore)
  marks: Record<string, Record<string, number>>;
}

export interface ExamReminder {
  id: string;
  title: string;
  subject: string;
  examType: ExamReminderType;
  classId: string; // specific class id or 'all'
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  endTime?: string; // HH:MM
  room?: string;
  notes?: string;
  published: boolean;
}

export interface Account {
  id: string;
  type: 'teacher' | 'student';
  personId: string;
  name: string;
  contextLabel: string; // class or department
  username: string; // 6 digits
  password: string; // 6 digits
  status: 'active' | 'disabled';
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  date: string;
  author: string;
}

export interface WeekOption {
  id: string;
  label: string;
  range: string;
}

export interface AdminEmailEntry {
  id: string;
  email: string;
  label: string;
  firebaseUid?: string;
  isPrimary?: boolean;
  status: 'active' | 'disabled';
}
