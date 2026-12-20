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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      admin_accounts: {
        Row: {
          auth_user_id: string | null
          created_at: string
          id: string
          password_hash: string
          username: string
        }
        ComputedFields: never
        Insert: {
          auth_user_id?: string | null
          created_at?: string
          id?: string
          password_hash: string
          username: string
        }
        Update: {
          auth_user_id?: string | null
          created_at?: string
          id?: string
          password_hash?: string
          username?: string
        }
        Relationships: []
      }
      customer_accounts: {
        Row: {
          auth_user_id: string | null
          created_at: string
          data: NonNullable<Json>
          id: string
          password_hash: string
          username: string
        }
        ComputedFields: never
        Insert: {
          auth_user_id?: string | null
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          password_hash: string
          username: string
        }
        Update: {
          auth_user_id?: string | null
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          password_hash?: string
          username?: string
        }
        Relationships: []
      }
      customer_orders: {
        Row: {
          created_at: string
          customer_id: string | null
          data: NonNullable<Json>
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_id?: string | null
          data: NonNullable<Json>
          id?: string
        }
        Update: {
          created_at?: string
          customer_id?: string | null
          data?: NonNullable<Json>
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_orders_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customer_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      otp_session_claims: {
        Row: {
          created_at: string
          expires_at: string
          proof_hash: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          proof_hash: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          proof_hash?: string
        }
        Relationships: []
      }
      product_costs: {
        Row: {
          buying_price: number
          product_id: string
        }
        ComputedFields: never
        Insert: {
          buying_price?: number
          product_id: string
        }
        Update: {
          buying_price?: number
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_costs_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: true
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          base_name: string | null
          category: string | null
          description: string | null
          id: string
          image_url: string | null
          in_stock: boolean
          name: string
          parent_id: string | null
          price: number
          size_image_url: string | null
          sort_order: number
          updated_at: string
          variant_label: string | null
        }
        ComputedFields: never
        Insert: {
          base_name?: string | null
          category?: string | null
          description?: string | null
          id: string
          image_url?: string | null
          in_stock?: boolean
          name: string
          parent_id?: string | null
          price?: number
          size_image_url?: string | null
          sort_order?: number
          updated_at?: string
          variant_label?: string | null
        }
        Update: {
          base_name?: string | null
          category?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          in_stock?: boolean
          name?: string
          parent_id?: string | null
          price?: number
          size_image_url?: string | null
          sort_order?: number
          updated_at?: string
          variant_label?: string | null
        }
        Relationships: []
      }
      shop_data: {
        Row: {
          data: NonNullable<Json>
          key: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          data?: NonNullable<Json>
          key: string
          updated_at?: string
        }
        Update: {
          data?: NonNullable<Json>
          key?: string
          updated_at?: string
        }
        Relationships: []
      }
      shop_sessions: {
        Row: {
          admin_username: string | null
          customer_id: string | null
          expires_at: string
          is_admin: boolean
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          admin_username?: string | null
          customer_id?: string | null
          expires_at: string
          is_admin?: boolean
          token_hash: string
        }
        Update: {
          admin_username?: string | null
          customer_id?: string | null
          expires_at?: string
          is_admin?: boolean
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "shop_sessions_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customer_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      site_visitors: {
        Row: {
          admin_attempt_count: number
          customer_account_id: string | null
          device: string
          first_seen: string
          id: string
          last_admin_attempt: string | null
          last_admin_result: string | null
          last_admin_username: string | null
          last_seen: string
          visit_count: number
        }
        ComputedFields: never
        Insert: {
          admin_attempt_count?: number
          customer_account_id?: string | null
          device?: string
          first_seen?: string
          id: string
          last_admin_attempt?: string | null
          last_admin_result?: string | null
          last_admin_username?: string | null
          last_seen?: string
          visit_count?: number
        }
        Update: {
          admin_attempt_count?: number
          customer_account_id?: string | null
          device?: string
          first_seen?: string
          id?: string
          last_admin_attempt?: string | null
          last_admin_result?: string | null
          last_admin_username?: string | null
          last_seen?: string
          visit_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "site_visitors_customer_account_id_fkey"
            columns: ["customer_account_id"]
            isOneToOne: false
            referencedRelation: "customer_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      storefront_settings: {
        Row: {
          data: NonNullable<Json>
          key: string
        }
        ComputedFields: never
        Insert: {
          data?: NonNullable<Json>
          key: string
        }
        Update: {
          data?: NonNullable<Json>
          key?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          role: string
          user_id: string
        }
        Update: {
          role?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      account_exists: { Args: { account_email: string }; Returns: boolean }
      account_user_id: { Args: { account_email: string }; Returns: string }
      apply_product_changes: {
        Args: { removed_ids: string[]; upserts: Json }
        Returns: undefined
      }
      checkout_order: { Args: { request: Json }; Returns: Json }
      connect_customer: { Args: Record<PropertyKey, never>; Returns: Json }
      has_role: { Args: { _role: string; _user_id: string }; Returns: boolean }
      list_admins: { Args: Record<PropertyKey, never>; Returns: Json }
      manage_admin: {
        Args: { admin_email: string; grant_access: boolean }
        Returns: undefined
      }
      public_product_reviews: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      read_customer_orders: { Args: Record<PropertyKey, never>; Returns: Json }
      record_admin_login_attempt: {
        Args: {
          attempt_result: string
          attempted_username: string
          device_info: string
          visitor_id: string
        }
        Returns: undefined
      }
      record_site_visit: {
        Args: { device_info: string; new_visit: boolean; visitor_id: string }
        Returns: undefined
      }
      safe_customer_order: { Args: { value: Json }; Returns: Json }
      set_customer_username: { Args: { new_username: string }; Returns: string }
      submit_order_review: {
        Args: {
          order_id: string
          product_id: string
          review_text: string
          stars: number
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
