export interface Staff {
  id: string;
  company_id: string;
  full_name: string;
  full_name_kanji?: string;
  nationality: string;
  residence_card_number?: string;
  residence_status: string;
  residence_expiry: string;
  date_of_birth?: string;
  gender?: string;
  address?: string;
  employment_date?: string;
  employment_status: "active" | "resigned";
  resignation_date?: string;
  job_title?: string;
  card_image_url?: string;
  created_at: string;
}

export interface Company {
  id: string;
  name: string;
  email: string;
  phone?: string;
  line_notify_token?: string;
  stripe_customer_id?: string;
  stripe_subscription_id?: string;
  plan: string;
  created_at: string;
}

export interface Alert {
  id: string;
  staff_id: string;
  company_id: string;
  alert_type: "90days" | "60days" | "30days";
  sent_at: string;
  channel: "email" | "line";
  status: "sent" | "failed";
  error_message?: string;
}

export interface ResidenceCardData {
  full_name: string;
  full_name_kanji: string;
  nationality: string;
  residence_status: string;
  residence_expiry: string;
  residence_card_number: string;
  date_of_birth: string;
  gender: string;
  confidence: number;
}
