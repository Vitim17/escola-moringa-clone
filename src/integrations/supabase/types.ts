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
    PostgrestVersion: "13.0.4"
  }
  public: {
    Tables: {
      advertisements: {
        Row: {
          button_link: string | null
          button_text: string | null
          created_at: string | null
          description: string | null
          end_date: string | null
          id: string
          image_url: string | null
          is_active: boolean | null
          position: string
          start_date: string | null
          title: string
        }
        Insert: {
          button_link?: string | null
          button_text?: string | null
          created_at?: string | null
          description?: string | null
          end_date?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          position: string
          start_date?: string | null
          title: string
        }
        Update: {
          button_link?: string | null
          button_text?: string | null
          created_at?: string | null
          description?: string | null
          end_date?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          position?: string
          start_date?: string | null
          title?: string
        }
        Relationships: []
      }
      categories: {
        Row: {
          created_at: string | null
          description: string | null
          display_order: number | null
          id: string
          is_active: boolean | null
          module_id: string | null
          title: string
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean | null
          module_id?: string | null
          title: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean | null
          module_id?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "categories_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
        ]
      }
      ebooks: {
        Row: {
          category_id: string | null
          cover_image: string | null
          created_at: string | null
          description: string | null
          display_order: number | null
          file_url: string
          id: string
          is_active: boolean | null
          title: string
          updated_at: string | null
        }
        Insert: {
          category_id?: string | null
          cover_image?: string | null
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          file_url: string
          id?: string
          is_active?: boolean | null
          title: string
          updated_at?: string | null
        }
        Update: {
          category_id?: string | null
          cover_image?: string | null
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          file_url?: string
          id?: string
          is_active?: boolean | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ebooks_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      entitlements: {
        Row: {
          active: boolean
          expires_at: string | null
          id: string
          last_source: string
          product_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          active?: boolean
          expires_at?: string | null
          id?: string
          last_source?: string
          product_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          active?: boolean
          expires_at?: string | null
          id?: string
          last_source?: string
          product_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "entitlements_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "entitlements_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      modules: {
        Row: {
          course_id: string | null
          cover_image: string | null
          created_by: string | null
          created_at: string | null
          description: string | null
          display_order: number | null
          id: string
          is_active: boolean | null
          title: string
          updated_at: string | null
        }
        Insert: {
          course_id?: string | null
          cover_image?: string | null
          created_by?: string | null
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean
          title: string
          updated_at?: string | null
        }
        Update: {
          course_id?: string | null
          cover_image?: string | null
          created_by?: string | null
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "modules_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      courses: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          is_active: boolean
          thumbnail_storage_path: string | null
          thumbnail_url: string | null
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          thumbnail_storage_path?: string | null
          thumbnail_url?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          thumbnail_storage_path?: string | null
          thumbnail_url?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      lessons: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          display_order: number
          duration_seconds: number | null
          id: string
          is_active: boolean
          lesson_type: string
          material_storage_path: string | null
          material_type: string | null
          material_url: string | null
          module_id: string
          thumbnail_storage_path: string | null
          thumbnail_url: string | null
          title: string
          updated_at: string
          video_storage_path: string | null
          video_url: string | null
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          display_order?: number
          duration_seconds?: number | null
          id?: string
          is_active?: boolean
          lesson_type: string
          material_storage_path?: string | null
          material_type?: string | null
          material_url?: string | null
          module_id: string
          thumbnail_storage_path?: string | null
          thumbnail_url?: string | null
          title: string
          updated_at?: string
          video_storage_path?: string | null
          video_url?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          display_order?: number
          duration_seconds?: number | null
          id?: string
          is_active?: boolean
          lesson_type?: string
          material_storage_path?: string | null
          material_type?: string | null
          material_url?: string | null
          module_id?: string
          thumbnail_storage_path?: string | null
          thumbnail_url?: string | null
          title?: string
          updated_at?: string
          video_storage_path?: string | null
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lessons_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
        ]
      }
      enrollments: {
        Row: {
          completed_at: string | null
          course_id: string
          enrolled_at: string
          id: string
          status: string
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          course_id: string
          enrolled_at?: string
          id?: string
          status?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          course_id?: string
          enrolled_at?: string
          id?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "enrollments_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      lesson_progress: {
        Row: {
          completed: boolean
          completed_at: string | null
          content_type: string
          course_id: string | null
          created_at: string
          current_page: number | null
          duration_seconds: number | null
          id: string
          last_position_seconds: number
          lesson_id: string
          max_watched_seconds: number | null
          module_id: string | null
          progress_percent: number
          started_at: string
          total_pages: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          completed?: boolean
          completed_at?: string | null
          content_type?: string
          course_id?: string | null
          created_at?: string
          current_page?: number | null
          duration_seconds?: number | null
          id?: string
          last_position_seconds?: number
          lesson_id: string
          max_watched_seconds?: number | null
          module_id?: string | null
          progress_percent?: number
          started_at?: string
          total_pages?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          completed?: boolean
          completed_at?: string | null
          content_type?: string
          course_id?: string | null
          created_at?: string
          current_page?: number | null
          duration_seconds?: number | null
          id?: string
          last_position_seconds?: number
          lesson_id?: string
          max_watched_seconds?: number | null
          module_id?: string | null
          progress_percent?: number
          started_at?: string
          total_pages?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lesson_progress_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lesson_progress_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lesson_progress_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          approved_at: string | null
          buyer_email: string
          created_at: string
          id: string
          product_id: string
          raw_payload: Json | null
          status: string
        }
        Insert: {
          approved_at?: string | null
          buyer_email: string
          created_at?: string
          id: string
          product_id: string
          raw_payload?: Json | null
          status: string
        }
        Update: {
          approved_at?: string | null
          buyer_email?: string
          created_at?: string
          id?: string
          product_id?: string
          raw_payload?: Json | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_assets: {
        Row: {
          created_at: string
          file_url: string
          id: string
          product_id: string
          version: number
        }
        Insert: {
          created_at?: string
          file_url: string
          id?: string
          product_id: string
          version?: number
        }
        Update: {
          created_at?: string
          file_url?: string
          id?: string
          product_id?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "product_assets_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          checkout_url: string
          content: Json | null
          cover_url: string | null
          created_at: string
          description: string | null
          features: string[] | null
          id: string
          is_active: boolean | null
          kind: string | null
          name: string | null
          price: number
          sku: string
          slug: string
          title: string
          type: string
        }
        Insert: {
          checkout_url: string
          content?: Json | null
          cover_url?: string | null
          created_at?: string
          description?: string | null
          features?: string[] | null
          id: string
          is_active?: boolean | null
          kind?: string | null
          name?: string | null
          price: number
          sku: string
          slug: string
          title: string
          type: string
        }
        Update: {
          checkout_url?: string
          content?: Json | null
          cover_url?: string | null
          created_at?: string
          description?: string | null
          features?: string[] | null
          id?: string
          is_active?: boolean | null
          kind?: string | null
          name?: string | null
          price?: number
          sku?: string
          slug?: string
          title?: string
          type?: string
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          id: string
          user_id: string
          plan: string
          status: string
          price: number
          payment_link: string | null
          cakto_transaction_id: string | null
          starts_at: string | null
          expires_at: string | null
          email: string | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          plan?: string
          status?: string
          price?: number
          payment_link?: string | null
          cakto_transaction_id?: string | null
          starts_at?: string | null
          expires_at?: string | null
          email?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          plan?: string
          status?: string
          price?: number
          payment_link?: string | null
          cakto_transaction_id?: string | null
          starts_at?: string | null
          expires_at?: string | null
          email?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          bio: string | null
          community_role: "aluno" | "tutor" | null
          created_at: string
          email: string
          full_name: string | null
          id: string
          is_active: boolean | null
          role: Database["public"]["Enums"]["profile_role"] | null
          tutor_request_status: Database["public"]["Enums"]["tutor_request_status"] | null
          updated_at: string
          user_id: string
        }
        Insert: {
          bio?: string | null
          community_role?: "aluno" | "tutor" | null
          created_at?: string
          email: string
          full_name?: string | null
          id?: string
          is_active?: boolean | null
          role?: Database["public"]["Enums"]["profile_role"] | null
          tutor_request_status?: Database["public"]["Enums"]["tutor_request_status"] | null
          updated_at?: string
          user_id: string
        }
        Update: {
          bio?: string | null
          community_role?: "aluno" | "tutor" | null
          created_at?: string
          email?: string
          full_name?: string | null
          id?: string
          is_active?: boolean | null
          role?: Database["public"]["Enums"]["profile_role"] | null
          tutor_request_status?: Database["public"]["Enums"]["tutor_request_status"] | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      community_categories: {
        Row: {
          id: string
          name: string
          display_order: number | null
        }
        Insert: {
          id?: string
          name: string
          display_order?: number | null
        }
        Update: {
          id?: string
          name?: string
          display_order?: number | null
        }
        Relationships: []
      }
      community_channels: {
        Row: {
          id: string
          category_id: string | null
          slug: string
          name: string
          description: string | null
          is_private: boolean | null
          admin_only: boolean | null
        }
        Insert: {
          id?: string
          category_id?: string | null
          slug: string
          name: string
          description?: string | null
          is_private?: boolean | null
          admin_only?: boolean | null
        }
        Update: {
          id?: string
          category_id?: string | null
          slug?: string
          name?: string
          description?: string | null
          is_private?: boolean | null
          admin_only?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "community_channels_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "community_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      community_messages: {
        Row: {
          id: string
          channel_id: string
          user_id: string
          content: string
          image_url: string | null
          inserted_at: string
          deleted_at: string | null
        }
        Insert: {
          id?: string
          channel_id: string
          user_id: string
          content: string
          image_url?: string | null
          inserted_at?: string
          deleted_at?: string | null
        }
        Update: {
          id?: string
          channel_id?: string
          user_id?: string
          content?: string
          image_url?: string | null
          inserted_at?: string
          deleted_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "community_messages_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "community_channels"
            referencedColumns: ["id"]
          },
        ]
      }
      purchases: {
        Row: {
          amount: number
          cakto_transaction_id: string | null
          id: string
          product_id: string
          purchased_at: string
          status: string
          user_email: string
          webhook_data: Json | null
        }
        Insert: {
          amount: number
          cakto_transaction_id?: string | null
          id?: string
          product_id: string
          purchased_at?: string
          status?: string
          user_email: string
          webhook_data?: Json | null
        }
        Update: {
          amount?: number
          cakto_transaction_id?: string | null
          id?: string
          product_id?: string
          purchased_at?: string
          status?: string
          user_email?: string
          webhook_data?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "purchases_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      user_achievements: {
        Row: {
          achievement_key: string
          id: string
          metadata: Json
          unlocked_at: string
          user_id: string
        }
        Insert: {
          achievement_key: string
          id?: string
          metadata?: Json
          unlocked_at?: string
          user_id: string
        }
        Update: {
          achievement_key?: string
          id?: string
          metadata?: Json
          unlocked_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_activity: {
        Row: {
          activity_type: string
          course_id: string | null
          created_at: string
          description: string
          event_key: string | null
          id: string
          lesson_id: string | null
          metadata: Json
          user_id: string
        }
        Insert: {
          activity_type: string
          course_id?: string | null
          created_at?: string
          description: string
          event_key?: string | null
          id?: string
          lesson_id?: string | null
          metadata?: Json
          user_id: string
        }
        Update: {
          activity_type?: string
          course_id?: string | null
          created_at?: string
          description?: string
          event_key?: string | null
          id?: string
          lesson_id?: string | null
          metadata?: Json
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_activity_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_activity_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      user_content_access: {
        Row: {
          completed: boolean | null
          ebook_id: string | null
          granted_at: string | null
          id: string
          last_position: number | null
          updated_at: string | null
          user_id: string
          video_id: string | null
        }
        Insert: {
          completed?: boolean | null
          ebook_id?: string | null
          granted_at?: string | null
          id?: string
          last_position?: number | null
          updated_at?: string | null
          user_id: string
          video_id?: string | null
        }
        Update: {
          completed?: boolean | null
          ebook_id?: string | null
          granted_at?: string | null
          id?: string
          last_position?: number | null
          updated_at?: string | null
          user_id?: string
          video_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_content_access_ebook_id_fkey"
            columns: ["ebook_id"]
            isOneToOne: false
            referencedRelation: "ebooks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_content_access_video_id_fkey"
            columns: ["video_id"]
            isOneToOne: false
            referencedRelation: "videos"
            referencedColumns: ["id"]
          },
        ]
      }
      user_login_days: {
        Row: {
          id: string
          user_id: string
          login_date: string
          created_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          login_date: string
          created_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          login_date?: string
          created_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_login_days_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      user_entitlements: {
        Row: {
          active: boolean
          granted_at: string
          id: string
          product_id: string
          purchase_id: string | null
          revoked_at: string | null
          user_email: string
        }
        Insert: {
          active?: boolean
          granted_at?: string
          id?: string
          product_id: string
          purchase_id?: string | null
          revoked_at?: string | null
          user_email: string
        }
        Update: {
          active?: boolean
          granted_at?: string
          id?: string
          product_id?: string
          purchase_id?: string | null
          revoked_at?: string | null
          user_email?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_entitlements_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_entitlements_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "purchases"
            referencedColumns: ["id"]
          },
        ]
      }
      user_progress: {
        Row: {
          completed_at: string | null
          created_at: string
          id: string
          module_id: string
          product_id: string
          user_email: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          id?: string
          module_id: string
          product_id: string
          user_email: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          id?: string
          module_id?: string
          product_id?: string
          user_email?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_progress_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      users: {
        Row: {
          created_at: string
          email: string
          id: string
          name: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          name?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          name?: string | null
        }
        Relationships: []
      }
      videos: {
        Row: {
          category_id: string | null
          created_at: string | null
          description: string | null
          display_order: number | null
          duration_minutes: number | null
          id: string
          is_active: boolean | null
          thumbnail: string | null
          title: string
          updated_at: string | null
          video_url: string
        }
        Insert: {
          category_id?: string | null
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          duration_minutes?: number | null
          id?: string
          is_active?: boolean | null
          thumbnail?: string | null
          title: string
          updated_at?: string | null
          video_url: string
        }
        Update: {
          category_id?: string | null
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          duration_minutes?: number | null
          id?: string
          is_active?: boolean | null
          thumbnail?: string | null
          title?: string
          updated_at?: string | null
          video_url?: string
        }
        Relationships: [
          {
            foreignKeyName: "videos_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      assign_admin_role: { Args: never; Returns: undefined }
      get_user_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user" | "student"
      profile_role: "aluno" | "tutor" | "admin"
      tutor_request_status: "none" | "pending" | "approved" | "rejected"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      app_role: ["admin", "user", "student"],
      profile_role: ["aluno", "tutor", "admin"],
      tutor_request_status: ["none", "pending", "approved", "rejected"],
    },
  },
} as const
