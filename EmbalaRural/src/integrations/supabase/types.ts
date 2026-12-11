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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      admin_invites: {
        Row: {
          created_at: string
          email: string
          id: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          used_at?: string | null
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          metadata: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          metadata?: NonNullable<Json>
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          metadata?: NonNullable<Json>
        }
        Relationships: []
      }
      badge_definitions: {
        Row: {
          criteria: string
          description: string
          id: string
          name: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          criteria: string
          description: string
          id: string
          name: string
          sort_order: number
        }
        Update: {
          criteria?: string
          description?: string
          id?: string
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      coupon_redemptions: {
        Row: {
          code: string
          coupon_id: string
          discount_amount: number | null
          id: string
          redeemed_at: string
          seals_spent: number
          status: Database["public"]["Enums"]["redemption_status"]
          used_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code?: string
          coupon_id: string
          discount_amount?: number | null
          id?: string
          redeemed_at?: string
          seals_spent: number
          status?: Database["public"]["Enums"]["redemption_status"]
          used_at?: string | null
          user_id: string
        }
        Update: {
          code?: string
          coupon_id?: string
          discount_amount?: number | null
          id?: string
          redeemed_at?: string
          seals_spent?: number
          status?: Database["public"]["Enums"]["redemption_status"]
          used_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "coupon_redemptions_coupon_id_fkey"
            columns: ["coupon_id"]
            isOneToOne: false
            referencedRelation: "coupons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coupon_redemptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      coupons: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          created_by: string
          description: string
          discount_type: Database["public"]["Enums"]["discount_type"]
          discount_value: number
          id: string
          minimum_purchase: number | null
          per_user_limit: number
          seals_required: number
          status: Database["public"]["Enums"]["coupon_status"]
          supplier_id: string
          terms: string
          title: string
          usage_limit: number | null
          valid_until: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          created_by: string
          description?: string
          discount_type: Database["public"]["Enums"]["discount_type"]
          discount_value: number
          id?: string
          minimum_purchase?: number | null
          per_user_limit?: number
          seals_required: number
          status?: Database["public"]["Enums"]["coupon_status"]
          supplier_id: string
          terms?: string
          title: string
          usage_limit?: number | null
          valid_until: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          created_by?: string
          description?: string
          discount_type?: Database["public"]["Enums"]["discount_type"]
          discount_value?: number
          id?: string
          minimum_purchase?: number | null
          per_user_limit?: number
          seals_required?: number
          status?: Database["public"]["Enums"]["coupon_status"]
          supplier_id?: string
          terms?: string
          title?: string
          usage_limit?: number | null
          valid_until?: string
        }
        Relationships: [
          {
            foreignKeyName: "coupons_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "partner_suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      eco_rules: {
        Row: {
          id: boolean
          points_per_purchase: number
          recurrence_bonus: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          id?: boolean
          points_per_purchase?: number
          recurrence_bonus?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          id?: boolean
          points_per_purchase?: number
          recurrence_bonus?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      eco_transactions: {
        Row: {
          amount: number
          created_at: string
          created_by: string | null
          description: string
          id: string
          kind: string
          purchase_id: string | null
          redemption_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          created_by?: string | null
          description: string
          id?: string
          kind: string
          purchase_id?: string | null
          redemption_id?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string | null
          description?: string
          id?: string
          kind?: string
          purchase_id?: string | null
          redemption_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "eco_transactions_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: true
            referencedRelation: "purchases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "eco_transactions_redemption_id_fkey"
            columns: ["redemption_id"]
            isOneToOne: true
            referencedRelation: "coupon_redemptions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "eco_transactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      eco_wallets: {
        Row: {
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "eco_wallets_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          id: string
          order_id: string
          package_label: string
          product_id: string
          product_name: string
          quantity: number
          unit_price: number | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          order_id: string
          package_label?: string
          product_id: string
          product_name: string
          quantity: number
          unit_price?: number | null
        }
        Update: {
          id?: string
          order_id?: string
          package_label?: string
          product_id?: string
          product_name?: string
          quantity?: number
          unit_price?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          created_at: string
          id: string
          kind: Database["public"]["Enums"]["order_kind"]
          notes: string
          order_number: number
          status: Database["public"]["Enums"]["order_status"]
          supplier_id: string
          total: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kind: Database["public"]["Enums"]["order_kind"]
          notes?: string
          order_number?: never
          status?: Database["public"]["Enums"]["order_status"]
          supplier_id: string
          total?: number | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          kind?: Database["public"]["Enums"]["order_kind"]
          notes?: string
          order_number?: never
          status?: Database["public"]["Enums"]["order_status"]
          supplier_id?: string
          total?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "partner_suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_suppliers: {
        Row: {
          about: string
          address: string | null
          club_status: string
          created_at: string
          data_verified: boolean
          email: string | null
          id: string
          is_local: boolean
          is_visible: boolean
          location: string | null
          logo_url: string | null
          name: string
          phone: string | null
          slug: string
          website: string | null
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          about?: string
          address?: string | null
          club_status?: string
          created_at?: string
          data_verified?: boolean
          email?: string | null
          id?: string
          is_local?: boolean
          is_visible?: boolean
          location?: string | null
          logo_url?: string | null
          name: string
          phone?: string | null
          slug: string
          website?: string | null
          whatsapp?: string | null
        }
        Update: {
          about?: string
          address?: string | null
          club_status?: string
          created_at?: string
          data_verified?: boolean
          email?: string | null
          id?: string
          is_local?: boolean
          is_visible?: boolean
          location?: string | null
          logo_url?: string | null
          name?: string
          phone?: string | null
          slug?: string
          website?: string | null
          whatsapp?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          business_name: string
          created_at: string
          full_name: string
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_name?: string
          created_at?: string
          full_name?: string
          id: string
          updated_at?: string
        }
        Update: {
          business_name?: string
          created_at?: string
          full_name?: string
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      purchases: {
        Row: {
          amount: number
          created_at: string
          id: string
          invoice_number: string | null
          proof_path: string
          purchased_at: string
          review_note: string | null
          reviewed_at: string | null
          reviewer_id: string | null
          status: Database["public"]["Enums"]["purchase_status"]
          supplier_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          id?: string
          invoice_number?: string | null
          proof_path: string
          purchased_at: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewer_id?: string | null
          status?: Database["public"]["Enums"]["purchase_status"]
          supplier_id: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          invoice_number?: string | null
          proof_path?: string
          purchased_at?: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewer_id?: string | null
          status?: Database["public"]["Enums"]["purchase_status"]
          supplier_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchases_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "partner_suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchases_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_invites: {
        Row: {
          created_at: string
          created_by: string | null
          email: string
          id: string
          supplier_id: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          email: string
          id?: string
          supplier_id: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          email?: string
          id?: string
          supplier_id?: string
          used_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "supplier_invites_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "partner_suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_members: {
        Row: {
          created_at: string
          id: string
          supplier_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          supplier_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          supplier_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "supplier_members_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "partner_suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_badges: {
        Row: {
          awarded_at: string | null
          badge_id: string
          id: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          awarded_at?: string | null
          badge_id: string
          id?: string
          status?: string
          user_id: string
        }
        Update: {
          awarded_at?: string | null
          badge_id?: string
          id?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_badges_badge_id_fkey"
            columns: ["badge_id"]
            isOneToOne: false
            referencedRelation: "badge_definitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_badges_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      claim_admin_invite: { Args: Record<PropertyKey, never>; Returns: boolean }
      claim_supplier_invites: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_supplier_member: {
        Args: { _supplier_id: string; _user_id: string }
        Returns: boolean
      }
      redeem_coupon: { Args: { p_coupon_id: string }; Returns: Json }
      review_coupon: {
        Args: { p_approve: boolean; p_coupon_id: string }
        Returns: boolean
      }
      review_purchase: {
        Args: { p_approve: boolean; p_note?: string; p_purchase_id: string }
        Returns: Json
      }
      use_redemption: { Args: { p_redemption_id: string }; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "supplier" | "entrepreneur"
      coupon_status: "draft" | "approved" | "suspended"
      discount_type: "percentage" | "fixed"
      order_kind: "quote" | "purchase"
      order_status:
        | "submitted"
        | "in_review"
        | "confirmed"
        | "completed"
        | "cancelled"
      purchase_status: "pending" | "approved" | "rejected"
      redemption_status: "active" | "used" | "expired" | "cancelled"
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
    Enums: {
      app_role: ["admin", "supplier", "entrepreneur"],
      coupon_status: ["draft", "approved", "suspended"],
      discount_type: ["percentage", "fixed"],
      order_kind: ["quote", "purchase"],
      order_status: [
        "submitted",
        "in_review",
        "confirmed",
        "completed",
        "cancelled",
      ],
      purchase_status: ["pending", "approved", "rejected"],
      redemption_status: ["active", "used", "expired", "cancelled"],
    },
  },
} as const
