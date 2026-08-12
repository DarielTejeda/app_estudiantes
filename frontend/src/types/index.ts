export type UserRole = 'STUDENT' | 'TEACHER' | 'ADMIN';

export interface StudentProfile {
  student_code: string;
  career: string;
  enrollment_year: number;
}

export interface TeacherProfile {
  employee_code: string;
  department_name: string;
  specialty: string;
}

export interface User {
  id: number;
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  full_name: string;
  role: UserRole;
  avatar: string | null;
  bio: string;
  phone: string;
  student_profile?: StudentProfile;
  teacher_profile?: TeacherProfile;
}

export interface AcademicTerm {
  id: number;
  name: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
}

export interface Department {
  id: number;
  code: string;
  name: string;
}

export interface Course {
  id: number;
  code: string;
  name: string;
  description: string;
  department: number;
  department_name: string;
  credits: number;
  syllabus_file: string | null;
  cover_image: string | null;
  created_at: string;
}

export interface Section {
  id: number;
  course: number;
  course_code: string;
  course_name: string;
  term: number;
  term_name: string;
  section_number: string;
  teacher: User | null;
  access_code: string;
  capacity: number;
  schedule_description: string;
  enrolled_count: number;
}

export interface Enrollment {
  id: number;
  student: User;
  section: Section;
  enrolled_at: string;
  status: 'ACTIVE' | 'DROPPED' | 'COMPLETED';
  final_score: number | null;
}

export interface ModuleItem {
  id: number;
  module: number;
  title: string;
  item_type: 'PAGE' | 'FILE' | 'EXTERNAL_LINK' | 'ASSIGNMENT_REF';
  content_text: string;
  file_attachment: string | null;
  external_url: string;
  order: number;
  is_published: boolean;
  is_completed?: boolean;
}

export interface CourseModule {
  id: number;
  section: number;
  title: string;
  description: string;
  order: number;
  is_published: boolean;
  unlock_date: string | null;
  items: ModuleItem[];
}

export interface RubricCriterion {
  id: number;
  description: string;
  max_points: number;
  order: number;
}

export interface Rubric {
  id: number;
  title: string;
  total_points: number;
  criteria: RubricCriterion[];
}

export interface SubmissionFile {
  id: number;
  filename: string;
  file_url: string;
  uploaded_at: string;
}

export interface Grade {
  id: number;
  grader: number;
  grader_name: string;
  score: number;
  feedback_text: string;
  graded_at: string;
}

export interface Submission {
  id: number;
  assignment: number;
  assignment_title: string;
  student: User;
  submitted_at: string;
  attempt_number: number;
  submission_text: string;
  submission_url: string;
  status: 'SUBMITTED' | 'GRADED' | 'LATE' | 'RESUBMITTED';
  files: SubmissionFile[];
  grade: Grade | null;
}

export interface Assignment {
  id: number;
  section: number;
  section_code: string;
  section_name: string;
  module: number | null;
  title: string;
  description: string;
  due_date: string;
  max_score: number;
  submission_type: 'FILE' | 'TEXT' | 'URL';
  allowed_extensions: string;
  max_attempts: number;
  is_published: boolean;
  created_at: string;
  rubric: Rubric | null;
  user_submission: Submission | null;
}

export interface StudentGradeSummary {
  section_id: number;
  course_code: string;
  course_name: string;
  teacher_name: string;
  assignments_completed: number;
  total_assignments: number;
  total_obtained: number;
  total_possible: number;
  percentage: number;
  letter_grade: string;
}

export interface CalendarEvent {
  id: number;
  title: string;
  description: string;
  event_type: 'ASSIGNMENT_DUE' | 'EXAM' | 'LECTURE' | 'HOLIDAY' | 'PERSONAL';
  start_time: string;
  end_time: string | null;
  section: number | null;
  section_code?: string;
  created_by: number;
  created_by_name: string;
}

export interface Notification {
  id: number;
  title: string;
  message: string;
  notification_type: 'GRADE_POSTED' | 'ANNOUNCEMENT' | 'DUE_DATE_REMINDER' | 'FORUM_REPLY' | 'DIRECT_MESSAGE';
  target_url: string;
  is_read: boolean;
  created_at: string;
}

export interface ForumPost {
  id: number;
  topic: number;
  author: User;
  parent_post: number | null;
  content: string;
  created_at: string;
  replies: ForumPost[];
  reactions_count: number;
}

export interface ForumTopic {
  id: number;
  section: number;
  module: number | null;
  author: User;
  title: string;
  content: string;
  is_pinned: boolean;
  is_locked: boolean;
  created_at: string;
  posts_count: number;
}

export interface Message {
  id: number;
  conversation: number;
  sender: User;
  content: string;
  attachment: string | null;
  is_read: boolean;
  created_at: string;
}

export interface Conversation {
  id: number;
  participants: User[];
  updated_at: string;
  last_message: Message | null;
}

export interface SystemStats {
  total_students: number;
  total_teachers: number;
  total_courses: number;
  total_sections: number;
  total_enrollments: number;
  total_submissions: number;
  pass_rate_percentage: number;
}
