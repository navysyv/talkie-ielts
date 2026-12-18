export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      daily_streaks: {
        Row: {
          created_at: string
          id: string
          practice_date: string
          session_id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          practice_date?: string
          session_id?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          practice_date?: string
          session_id?: string
          user_id?: string | null
        }
        Relationships: []
      }
      guest_mock_sessions: {
        Row: {
          claimed_by: string | null
          completed: boolean
          created_at: string
          id: string
          results: NonNullable<Json>
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          claimed_by?: string | null
          completed?: boolean
          created_at?: string
          id?: string
          results?: NonNullable<Json>
          token_hash: string
        }
        Update: {
          claimed_by?: string | null
          completed?: boolean
          created_at?: string
          id?: string
          results?: NonNullable<Json>
          token_hash?: string
        }
        Relationships: []
      }
      listening_attempts: {
        Row: {
          ai_explanation: string | null
          answers: Json | null
          band_score: number | null
          created_at: string
          id: string
          mistakes: Json | null
          score: number
          session_id: string
          submission_id: string | null
          test_id: string
          total: number
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          ai_explanation?: string | null
          answers?: Json | null
          band_score?: number | null
          created_at?: string
          id?: string
          mistakes?: Json | null
          score?: number
          session_id: string
          submission_id?: string | null
          test_id: string
          total?: number
          user_id?: string | null
        }
        Update: {
          ai_explanation?: string | null
          answers?: Json | null
          band_score?: number | null
          created_at?: string
          id?: string
          mistakes?: Json | null
          score?: number
          session_id?: string
          submission_id?: string | null
          test_id?: string
          total?: number
          user_id?: string | null
        }
        Relationships: []
      }
      mock_results: {
        Row: {
          created_at: string
          id: string
          listening_band: number | null
          overall_band: number | null
          reading_band: number | null
          report: Json | null
          session_id: string
          speaking_band: number | null
          user_id: string | null
          writing_band: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          listening_band?: number | null
          overall_band?: number | null
          reading_band?: number | null
          report?: Json | null
          session_id: string
          speaking_band?: number | null
          user_id?: string | null
          writing_band?: number | null
        }
        Update: {
          created_at?: string
          id?: string
          listening_band?: number | null
          overall_band?: number | null
          reading_band?: number | null
          report?: Json | null
          session_id?: string
          speaking_band?: number | null
          user_id?: string | null
          writing_band?: number | null
        }
        Relationships: []
      }
      practice_submissions: {
        Row: {
          charged: boolean
          created_at: string
          credit_cost: number
          exercise_id: string
          id: string
          request_hash: string
          response: Json | null
          section: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          charged?: boolean
          created_at?: string
          credit_cost?: number
          exercise_id: string
          id: string
          request_hash: string
          response?: Json | null
          section: string
          status?: string
          user_id: string
        }
        Update: {
          charged?: boolean
          created_at?: string
          credit_cost?: number
          exercise_id?: string
          id?: string
          request_hash?: string
          response?: Json | null
          section?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      prediction_answer_keys: {
        Row: {
          answers: NonNullable<Json>
          exercise_id: string
          transcript: string | null
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          exercise_id: string
          transcript?: string | null
        }
        Update: {
          answers?: NonNullable<Json>
          exercise_id?: string
          transcript?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "prediction_answer_keys_exercise_id_fkey"
            columns: ["exercise_id"]
            isOneToOne: true
            referencedRelation: "prediction_exercises"
            referencedColumns: ["id"]
          },
        ]
      }
      prediction_exercises: {
        Row: {
          attribution: string
          content: NonNullable<Json>
          created_at: string
          difficulty: string
          id: string
          question_type: string
          reference_url: string | null
          section: string
          topic: string
        }
        ComputedFields: never
        Insert: {
          attribution: string
          content: NonNullable<Json>
          created_at?: string
          difficulty: string
          id: string
          question_type: string
          reference_url?: string | null
          section: string
          topic: string
        }
        Update: {
          attribution?: string
          content?: NonNullable<Json>
          created_at?: string
          difficulty?: string
          id?: string
          question_type?: string
          reference_url?: string | null
          section?: string
          topic?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string | null
          id: string
          is_premium: boolean
          premium_until: string | null
          target_band: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string | null
          id?: string
          is_premium?: boolean
          premium_until?: string | null
          target_band?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          id?: string
          is_premium?: boolean
          premium_until?: string | null
          target_band?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      reading_attempts: {
        Row: {
          ai_explanation: string | null
          answers: Json | null
          band_score: number | null
          created_at: string
          id: string
          mistakes: Json | null
          passage_id: string
          score: number
          session_id: string
          submission_id: string | null
          total: number
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          ai_explanation?: string | null
          answers?: Json | null
          band_score?: number | null
          created_at?: string
          id?: string
          mistakes?: Json | null
          passage_id: string
          score?: number
          session_id: string
          submission_id?: string | null
          total?: number
          user_id?: string | null
        }
        Update: {
          ai_explanation?: string | null
          answers?: Json | null
          band_score?: number | null
          created_at?: string
          id?: string
          mistakes?: Json | null
          passage_id?: string
          score?: number
          session_id?: string
          submission_id?: string | null
          total?: number
          user_id?: string | null
        }
        Relationships: []
      }
      speaking_attempts: {
        Row: {
          band_score: number | null
          created_at: string
          fluency_feedback: string | null
          grammar_feedback: string | null
          id: string
          improved_answer: string | null
          part: number
          pronunciation_feedback: string | null
          question_text: string
          session_id: string
          submission_id: string | null
          suggestions: string[] | null
          transcript: string | null
          user_id: string | null
          vocabulary_feedback: string | null
        }
        ComputedFields: never
        Insert: {
          band_score?: number | null
          created_at?: string
          fluency_feedback?: string | null
          grammar_feedback?: string | null
          id?: string
          improved_answer?: string | null
          part: number
          pronunciation_feedback?: string | null
          question_text: string
          session_id?: string
          submission_id?: string | null
          suggestions?: string[] | null
          transcript?: string | null
          user_id?: string | null
          vocabulary_feedback?: string | null
        }
        Update: {
          band_score?: number | null
          created_at?: string
          fluency_feedback?: string | null
          grammar_feedback?: string | null
          id?: string
          improved_answer?: string | null
          part?: number
          pronunciation_feedback?: string | null
          question_text?: string
          session_id?: string
          submission_id?: string | null
          suggestions?: string[] | null
          transcript?: string | null
          user_id?: string | null
          vocabulary_feedback?: string | null
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          cancel_at_period_end: boolean | null
          created_at: string
          current_period_end: string | null
          current_period_start: string | null
          environment: string
          id: string
          last_event_at: string | null
          paddle_customer_id: string
          paddle_subscription_id: string
          price_id: string
          product_id: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cancel_at_period_end?: boolean | null
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          environment?: string
          id?: string
          last_event_at?: string | null
          paddle_customer_id: string
          paddle_subscription_id: string
          price_id: string
          product_id: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          cancel_at_period_end?: boolean | null
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          environment?: string
          id?: string
          last_event_at?: string | null
          paddle_customer_id?: string
          paddle_subscription_id?: string
          price_id?: string
          product_id?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_credits: {
        Row: {
          balance: number
          last_grant_date: string
          lifetime_used: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          balance?: number
          last_grant_date?: string
          lifetime_used?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          balance?: number
          last_grant_date?: string
          lifetime_used?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_skills: {
        Row: {
          created_at: string
          id: string
          notes: string | null
          score: number | null
          session_id: string
          skill: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          notes?: string | null
          score?: number | null
          session_id: string
          skill: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string | null
          score?: number | null
          session_id?: string
          skill?: string
          user_id?: string | null
        }
        Relationships: []
      }
      writing_attempts: {
        Row: {
          band_score: number | null
          coherence: number | null
          created_at: string
          essay: string
          feedback: string | null
          grammar: number | null
          id: string
          improved_sample: string | null
          lexical: number | null
          prompt: string
          session_id: string
          submission_id: string | null
          task: number
          task_response: number | null
          user_id: string | null
          word_count: number | null
        }
        ComputedFields: never
        Insert: {
          band_score?: number | null
          coherence?: number | null
          created_at?: string
          essay: string
          feedback?: string | null
          grammar?: number | null
          id?: string
          improved_sample?: string | null
          lexical?: number | null
          prompt: string
          session_id: string
          submission_id?: string | null
          task: number
          task_response?: number | null
          user_id?: string | null
          word_count?: number | null
        }
        Update: {
          band_score?: number | null
          coherence?: number | null
          created_at?: string
          essay?: string
          feedback?: string | null
          grammar?: number | null
          id?: string
          improved_sample?: string | null
          lexical?: number | null
          prompt?: string
          session_id?: string
          submission_id?: string | null
          task?: number
          task_response?: number | null
          user_id?: string | null
          word_count?: number | null
        }
        Relationships: []
      }
    }
    Views: {
      personal_practice_history: {
        Row: {
          band_score: number | null
          created_at: string | null
          feedback: string | null
          id: string | null
          part: number | null
          score: number | null
          section: string | null
          task: number | null
          topic: string | null
          total: number | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      apply_verified_subscription: {
        Args: { _event_at: string; _row: Json }
        Returns: undefined
      }
      claim_guest_mock: {
        Args: { _hash: string; _user: string }
        Returns: boolean
      }
      consume_credits: {
        Args: { _cost: number; _user: string }
        Returns: {
          balance: number
          ok: boolean
        }[]
      }
      ensure_user_credits: {
        Args: { _user: string }
        Returns: {
          balance: number
          last_grant_date: string
          lifetime_used: number
          updated_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "user_credits"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      fail_practice_submission: {
        Args: { _id: string; _user: string }
        Returns: undefined
      }
      has_active_subscription: {
        Args: { check_env?: string; user_uuid: string }
        Returns: boolean
      }
      personal_analytics: { Args: Record<PropertyKey, never>; Returns: Json }
      reserve_practice_submission: {
        Args: {
          _cost: number
          _exercise: string
          _hash: string
          _id: string
          _section: string
          _user: string
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
