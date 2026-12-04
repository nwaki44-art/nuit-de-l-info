export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

type TableDef<Row, Insert = Partial<Row>, Update = Partial<Row>, Relationships = []> = {
  Row: Row
  ComputedFields: never
  Insert: Insert
  Update: Update
  Relationships: Relationships
}

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      explorers: {
        Row: {
          bookmarked_rooms: string[]
          completed_objectives: string[]
          created_at: string
          display_name: string
          last_era: string
          last_portal: string
          last_room_id: string
          preferred_language: string
          saved_discoveries: string[]
          unlocked_anomalies: string[]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bookmarked_rooms?: string[]
          completed_objectives?: string[]
          created_at?: string
          display_name?: string
          last_era?: string
          last_portal?: string
          last_room_id?: string
          preferred_language?: string
          saved_discoveries?: string[]
          unlocked_anomalies?: string[]
          updated_at?: string
          user_id: string
        }
        Update: {
          bookmarked_rooms?: string[]
          completed_objectives?: string[]
          created_at?: string
          display_name?: string
          last_era?: string
          last_portal?: string
          last_room_id?: string
          preferred_language?: string
          saved_discoveries?: string[]
          unlocked_anomalies?: string[]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      museum_rooms: TableDef<{
        id: string
        index_code: string
        slug: string
        title: string
        subtitle: string
        domain: string
        horizon_year: string
        room_type: string
        cinematic_target_id: string | null
        motif: string
        theme_color: string
        secondary_color: string | null
        hero_image: string | null
        secondary_image: string | null
        overview: string
        curator_brief: string | null
        verified_fact: string | null
        citation: string | null
        interactive_lab_title: string | null
        exhibit_ids: string[]
        ambient_freq: number
        camera_default_pos: Json
        camera_default_target: Json
        secret_discovery: Json | null
        sort_order: number
        created_at: string
        updated_at: string
      }>
      museum_installations: TableDef<{
        id: string
        room_id: string
        code: string
        title: string
        category: string
        subtitle: string
        position: Json
        camera_offset: Json
        what_is_it: string
        how_it_works: string
        problem_solved: string
        impact_2046: string
        diagram: Json
        specs: Json
        sort_order: number
        created_at: string
        updated_at: string
      }>
      museum_archives: TableDef<{
        id: string
        accession_number: string
        era: string
        year_label: string
        title: string
        domain: string
        contributors: string
        summary: string
        scientific_basis: string
        impact: string
        source_citation: string
        accent_hex: string
        room_id: string | null
        sort_order: number
        created_at: string
        updated_at: string
      }>
      digital_anomalies: TableDef<{
        id: string
        code: string
        title: string
        frequency: string
        origin_era: string
        linked_room_id: string | null
        target_frequency_val: number
        transmission_text: string
        cipher_hint: string
        decoded_insight: string
        sort_order: number
        created_at: string
      }>
      visitor_progress: TableDef<{
        id: string
        user_id: string | null
        session_id: string
        room_id: string
        era: string
        visited_count: number
        lab_state: Json
        completed: boolean
        first_visited_at: string
        last_visited_at: string
        created_at: string
        updated_at: string
      }>
      visitor_discoveries: TableDef<{
        id: string
        user_id: string | null
        session_id: string
        discovery_type: string
        target_id: string
        metadata: Json
        discovered_at: string
      }>
      ai_conversations: TableDef<{
        id: string
        user_id: string | null
        session_id: string
        room_id: string | null
        era: string | null
        language: string
        title: string
        created_at: string
        updated_at: string
      }>
      ai_messages: TableDef<{
        id: string
        conversation_id: string
        role: string
        content: string
        model: string | null
        room_context: Json
        created_at: string
      }>
      challenges: TableDef<{
        id: string
        index_code: string
        slug: string
        title: string
        tagline: string
        partner: string
        edition: string
        source_url: string
        category: string
        difficulty: string
        duration: string
        points: number
        accent_hex: string
        overview: string
        scenario: string
        objectives: Json
        constraints: Json
        deliverables: Json
        recommended_stack: Json
        sort_order: number
        created_at: string
        updated_at: string
      }>
      challenge_submissions: TableDef<{
        id: string
        submission_code: string
        challenge_id: string
        user_id: string | null
        session_id: string | null
        author_name: string
        author_email: string | null
        solution_url: string
        approach_summary: string
        stack: string[]
        ai_review: string | null
        created_at: string
      }>
      showcase_projects: TableDef<{
        id: string
        title: string
        category: string
        description: string
        image: string
        metric: string
        tech: string[]
        sort_order: number
        created_at: string
        updated_at: string
      }>
      contact_requests: TableDef<{
        id: string
        reference_code: string
        name: string
        email: string
        company: string
        service: string
        package_tier: string
        budget: string
        requirements: string
        status: string
        created_at: string
        updated_at: string
      }>
      platform_config: TableDef<{
        id: string
        whatsapp_number: string
        whatsapp_default_message: string
        assistant_welcome: string
        updated_at: string
      }>
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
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
