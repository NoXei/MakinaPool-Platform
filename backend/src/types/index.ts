export interface User {
  id: string;
  login42: string;
  display_name: string;
  email?: string;
  avatar_url?: string;
  stars: number;
  role: 'visitor' | 'user' | 'master' | 'admin';
  first_login_completed: boolean;
  is_blocked?: boolean;
  blocked_until?: string | Date;
  blocked_reason?: string;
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
  created_by?: string;
  created_at: Date;
  updated_at: Date;
  modules?: Module[];
  is_completed?: boolean;
}

export interface Module {
  id: string;
  project_id: string;
  title: string;
  description_file_path: string;
  star_reward: number;
  display_order: number;
  created_at: Date;
  updated_at: Date;
  description_markdown?: string;
}

export interface ModuleSubscription {
  id: string;
  module_id: string;
  user_id: string;
  status: 'subscribed' | 'submitted' | 'not_submitted' | 'validated' | 'rejected';
  subscribed_at: Date;
  submitted_at?: Date;
  validated_at?: Date;
  validation_feedback?: string;
  user?: User;
  module?: Module;
}

export interface ProjectSubmission {
  id: string;
  project_id: string;
  status: 'incomplete' | 'pending_validation' | 'completed' | 'partially_completed';
  submitted_at: Date;
  validated_by?: string;
  validated_at?: Date;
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
