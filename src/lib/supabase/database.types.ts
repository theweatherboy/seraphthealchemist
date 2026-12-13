import type { LiveEntry } from '@/lib/tiktok-live';
// Keep aligned with supabase/migrations/202609060001_accounts.sql.
// Replace with CLI-generated types when the hosted migration is applied.
export type Database = {
  public: {
    Tables: {
      live_menu: {
        Row: { id: string; title: string; price: number; duration_minutes: number | null; note: string; sort_order: number };
        Insert: { id: string; title: string; price: number; duration_minutes?: number | null; note?: string; sort_order: number };
        Update: { title?: string; price?: number; duration_minutes?: number | null; note?: string };
        Relationships: [];
      };
      tiktok_live_queue: { Row: LiveEntry; Insert: never; Update: { status?: 'waiting' | 'completed' | 'removed'; payment_status?: 'unverified' | 'verified'; donated_amount?: number; payment_method?: string }; Relationships: [] };
      birth_profiles: {
        Row: { user_id: string; birth_date: string; birth_time: string; place_label: string; latitude: number; longitude: number; timezone: string; storage_consent: boolean; consent_version: string; consent_granted_at: string; updated_at: string };
        Insert: { user_id: string; birth_date: string; birth_time: string; place_label: string; latitude: number; longitude: number; timezone: string; storage_consent: boolean; consent_version: string; consent_granted_at?: string; updated_at?: string };
        Update: { birth_date?: string; birth_time?: string; place_label?: string; latitude?: number; longitude?: number; timezone?: string; storage_consent?: boolean; consent_version?: string; consent_granted_at?: string; updated_at?: string };
        Relationships: [];
      };
      navigation_visibility: {
        Row: { href: string; label: string; is_visible: boolean; sort_order: number; updated_at: string };
        Insert: { href: string; label: string; is_visible?: boolean; sort_order: number; updated_at?: string };
        Update: { href?: string; label?: string; is_visible?: boolean; sort_order?: number; updated_at?: string };
        Relationships: [];
      };
      service_catalog: {
        Row: { slug: string; title: string; subtitle: string; description: string; price: number; duration: string; category: 'seer' | 'healer' | 'alchemist' | 'oracle' | 'journey' | null; category_label: string | null; who_it_is_for: string | null; approach: string | null; what_to_expect: string | null; preparation: string | null; deliverables: string[] | null; realm_id: string | null; chakra: string | null; color: string | null; is_active: boolean; is_deleted: boolean };
        Insert: { slug: string; title: string; subtitle: string; description: string; price: number; duration: string; category?: 'seer' | 'healer' | 'alchemist' | 'oracle' | 'journey' | null; category_label?: string | null; who_it_is_for?: string | null; approach?: string | null; what_to_expect?: string | null; preparation?: string | null; deliverables?: string[] | null; realm_id?: string | null; chakra?: string | null; color?: string | null; is_active?: boolean; is_deleted?: boolean };
        Update: { title?: string; subtitle?: string; description?: string; price?: number; duration?: string; category?: 'seer' | 'healer' | 'alchemist' | 'oracle' | 'journey' | null; category_label?: string | null; who_it_is_for?: string | null; approach?: string | null; what_to_expect?: string | null; preparation?: string | null; deliverables?: string[] | null; realm_id?: string | null; chakra?: string | null; color?: string | null; is_active?: boolean; is_deleted?: boolean };
        Relationships: [];
      };
      profiles: {
        Row: { id: string; public_id: string; display_name: string; created_at: string; updated_at: string };
        Insert: { id: string; public_id?: string; display_name?: string; created_at?: string; updated_at?: string };
        Update: { display_name?: string };
        Relationships: [];
      };
      admin_memberships: {
        Row: { user_id: string; created_at: string };
        Insert: { user_id: string; created_at?: string };
        Update: never;
        Relationships: [];
      };
      service_instances: {
        Row: { id: string; customer_id: string; service_slug: string; service_title: string; completed_at: string; verification_note: string | null; verified_by: string; revoked_at: string | null; created_at: string };
        Insert: { id?: string; customer_id: string; service_slug: string; service_title: string; completed_at?: string; verification_note?: string | null; verified_by: string; revoked_at?: string | null; created_at?: string };
        Update: { customer_id?: string; service_slug?: string; service_title?: string; completed_at?: string; verification_note?: string | null; verified_by?: string; revoked_at?: string | null };
        Relationships: [];
      };
      service_requests: {
        Row: { ai_notes_opt_in: boolean; recording_opt_in: boolean; marketing_email_opt_in: boolean; marketing_sms_opt_in: boolean; preferences_recorded_at: string | null; preferences_version: string | null; id: string; customer_id: string; service_slug: string; service_title: string; payment_method: 'cash_app' | 'paypal' | 'venmo' | 'stripe'; payment_reference: string; payment_status: 'awaiting_verification' | 'verified' | 'declined' | 'refunded'; note: string | null; contact_email: string | null; contact_phone: string | null; preferred_date: string | null; preferred_time: string | null; timezone: string; scheduled_at: string | null; scheduled_end_at: string | null; status: 'pending' | 'contacted' | 'scheduled' | 'completed' | 'declined' | 'canceled'; admin_note: string | null; reviewed_by: string | null; reviewed_at: string | null; updated_at: string; created_at: string };
        Insert: { id?: string; customer_id: string; service_slug: string; service_title: string; payment_method: 'cash_app' | 'paypal' | 'venmo' | 'stripe'; payment_reference: string; payment_status?: 'awaiting_verification' | 'verified' | 'declined' | 'refunded'; note?: string | null; contact_email?: string | null; contact_phone?: string | null; preferred_date?: string | null; preferred_time?: string | null; timezone?: string; scheduled_at?: string | null; scheduled_end_at?: string | null; status?: 'pending' | 'contacted' | 'scheduled' | 'completed' | 'declined' | 'canceled'; admin_note?: string | null; reviewed_by?: string | null; reviewed_at?: string | null; updated_at?: string; created_at?: string };
        Update: { status?: 'pending' | 'contacted' | 'scheduled' | 'completed' | 'declined' | 'canceled'; payment_status?: 'awaiting_verification' | 'verified' | 'declined' | 'refunded'; admin_note?: string | null; reviewed_by?: string | null; reviewed_at?: string | null; scheduled_at?: string | null; scheduled_end_at?: string | null; timezone?: string; updated_at?: string };
        Relationships: [];
      };
      scheduling_availability: {
        Row: { id: string; weekday: number; starts_at: string; ends_at: string; timezone: string; is_enabled: boolean; created_at: string; updated_at: string };
        Insert: { id?: string; weekday: number; starts_at: string; ends_at: string; timezone?: string; is_enabled?: boolean; created_at?: string; updated_at?: string };
        Update: { weekday?: number; starts_at?: string; ends_at?: string; timezone?: string; is_enabled?: boolean; updated_at?: string };
        Relationships: [];
      };
      scheduling_blocks: {
        Row: { id: string; starts_at: string; ends_at: string; reason: string; created_by: string; created_at: string };
        Insert: { id?: string; starts_at: string; ends_at: string; reason?: string; created_by: string; created_at?: string };
        Update: { starts_at?: string; ends_at?: string; reason?: string };
        Relationships: [];
      };
      service_schedule_policies: {
        Row: { service_slug: string; duration_minutes: number; buffer_minutes: number; max_per_day: number | null; max_per_week: number | null; max_per_month: number | null; is_bookable: boolean; updated_by: string | null; updated_at: string };
        Insert: { service_slug: string; duration_minutes: number; buffer_minutes?: number; max_per_day?: number | null; max_per_week?: number | null; max_per_month?: number | null; is_bookable?: boolean; updated_by?: string | null; updated_at?: string };
        Update: { duration_minutes?: number; buffer_minutes?: number; max_per_day?: number | null; max_per_week?: number | null; max_per_month?: number | null; is_bookable?: boolean; updated_by?: string | null; updated_at?: string };
        Relationships: [];
      };
      guest_reviews: {
        Row: { id: string; first_name: string; last_name: string; service_title: string | null; rating: number; body: string; status: 'pending' | 'approved' | 'rejected'; created_at: string; moderated_at: string | null };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      reviews: {
        Row: { id: string; service_instance_id: string; customer_id: string; rating: number; status: 'pending' | 'approved' | 'rejected' | 'withdrawn' | 'hidden'; approved_revision_id: string | null; created_at: string; updated_at: string };
        Insert: { id?: string; service_instance_id: string; customer_id: string; rating?: number; status?: 'pending' | 'approved' | 'rejected' | 'withdrawn' | 'hidden'; approved_revision_id?: string | null; created_at?: string; updated_at?: string };
        Update: { status?: 'pending' | 'approved' | 'rejected' | 'withdrawn' | 'hidden'; approved_revision_id?: string | null; updated_at?: string };
        Relationships: [];
      };
      review_revisions: {
        Row: { id: string; review_id: string; author_id: string; body: string; moderation_status: 'pending' | 'approved' | 'rejected'; moderation_note: string | null; moderated_by: string | null; created_at: string };
        Insert: { id?: string; review_id: string; author_id: string; body: string; moderation_status?: 'pending' | 'approved' | 'rejected'; moderation_note?: string | null; moderated_by?: string | null; created_at?: string };
        Update: { body?: string; moderation_status?: 'pending' | 'approved' | 'rejected'; moderation_note?: string | null; moderated_by?: string | null };
        Relationships: [];
      };
      moderation_events: {
        Row: { id: string; review_id: string; revision_id: string | null; actor_id: string; decision: string; reason: string | null; created_at: string };
        Insert: { id?: string; review_id: string; revision_id?: string | null; actor_id: string; decision: string; reason?: string | null; created_at?: string };
        Update: { reason?: string | null };
        Relationships: [];
      };
    };
    Views: {
      public_review_services: {
        Row: { review_id: string; service_title: string };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      public_profile_names: {
        Row: { id: string; public_id: string; display_name: string };
        Insert: never;
        Update: never;
        Relationships: [];
      };
    };
    Functions: {
      record_live_stripe_payment: { Args: { stripe_event_id: string; stripe_session_id: string; live_request_id: string; amount_cents: number; payment_currency: string }; Returns: string };
      submit_tiktok_live: { Args: { request_id: string; contact_name: string; contact_email: string; selected_services: string[]; extra_time: boolean; selected_payment: string; payment_reference: string; accepted_terms: boolean; accepted_privacy: boolean; confirmed: boolean; entry_source?: string }; Returns: string };
      join_tiktok_live: { Args: { request_id: string; first_name: string; last_name: string; selected_payment: string; accepted_terms: boolean; accepted_privacy: boolean; entry_source?: string }; Returns: string };
      join_tiktok_live_offerings: { Args: { request_id: string; first_name: string; last_name: string; selected_payment: string; accepted_terms: boolean; accepted_privacy: boolean; selected_offerings: string[]; entry_source?: string }; Returns: string };
      join_tiktok_live_details: { Args: { request_id: string; first_name: string; last_name: string; selected_payment: string; accepted_terms: boolean; accepted_privacy: boolean; selected_offerings: string[]; birth_details: { date: string; time: string; place: { label: string; lat: number; lon: number } | null }; entry_source?: string }; Returns: string };
      submit_guest_review: { Args: { guest_first_name: string; guest_last_name: string; guest_service_title: string; guest_rating: number; guest_body: string }; Returns: string };
      moderate_guest_review: { Args: { target_review: string; decision: string }; Returns: undefined };
      submit_review: { Args: { instance_id: string; review_body: string; review_rating?: number }; Returns: string };
      moderate_review: { Args: { target_review: string; target_revision: string; decision: string; reason?: string | null }; Returns: undefined };
      create_scheduling_block: { Args: { starts_local: string; ends_local: string; schedule_timezone: string; block_reason: string }; Returns: string };
      schedule_service_request: { Args: { target_request: string; next_status: string; scheduled_local?: string | null; schedule_timezone?: string; next_admin_note?: string | null; next_payment_status?: string | null }; Returns: undefined };
      available_booking_slots: { Args: { target_service: string; from_day?: string; number_of_days?: number }; Returns: Array<{ slot_start: string; slot_end: string; slot_timezone: string }> };
      book_service_request: { Args: { target_service: string; target_title: string; selected_start: string; selected_timezone: string; selected_payment_method: string; selected_payment_reference: string; selected_note?: string | null; selected_phone?: string | null }; Returns: string };
      book_service_request_with_preferences: { Args: { target_service: string; target_title: string; selected_start: string; selected_timezone: string; selected_payment_method: string; selected_payment_reference: string; selected_note?: string | null; selected_phone?: string | null; allow_recording?: boolean; allow_ai_notes?: boolean; allow_marketing_email?: boolean; allow_marketing_sms?: boolean }; Returns: string };
      ensure_my_profile: { Args: Record<string, never>; Returns: undefined };
      withdraw_marketing_consent: { Args: Record<string, never>; Returns: undefined };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
