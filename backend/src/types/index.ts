export interface User {
  id: string;
  login42: string;
  display_name: string;
  email?: string;
  avatar_url?: string;
  stars: number;
  role: 'user' | 'master' | 'admin';
  created_at: Date;
  updated_at: Date;
}

export interface Whitelist {
  id: string;
  login42: string;
  added_by_admin?: string;
  added_at: Date;
}

export interface Project {
  id: string;
  title: string;
  description?: string;
  subject_markdown?: string;
  star_reward: number;
  created_by?: string;
  created_at: Date;
  updated_at: Date;
}

export interface Submission {
  id: string;
  user_id: string;
  project_id: string;
  status: 'submitted' | 'validated' | 'rejected';
  validated_by?: string;
  stars_earned: number;
  submission_date: Date;
  validation_date?: Date;
  feedback?: string;
}

export interface Feedback {
  id: string;
  submission_id: string;
  master_id: string;
  comment: string;
  created_at: Date;
}

export interface OAuth42User {
  id: number;
  email: string;
  login: string;
  first_name: string;
  last_name: string;
  usual_full_name: string;
  usual_first_name?: string;
  url: string;
  phone: string;
  displayname: string;
  kind: string;
  image: {
    link: string;
    versions: {
      large: string;
      medium: string;
      small: string;
      micro: string;
    };
  };
  staff?: boolean;
  correction_point: number;
  pool_month: string;
  pool_year: string;
  location: string | null;
  wallet: number;
  anonymize_date: string;
  data_erasure_date: string | null;
  alumni?: boolean;
  active?: boolean;
}

export interface JWTPayload {
  userId: string;
  login42: string;
  role: string;
}
