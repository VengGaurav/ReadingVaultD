export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type BookShelfStatus = 'currently_reading' | 'completed' | 'want_to_read' | 'abandoned'
export type ReviewMood = 'happy' | 'sad' | 'mindblown' | null
export type ReviewLanguage = 'english' | 'hindi' | 'marathi'
export type LifePhaseTag = 'college' | 'career' | 'difficult_phase' | 'happy_phase' | string

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string | null
          avatar_url: string | null
          genres: string[] | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          avatar_url?: string | null
          genres?: string[] | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          avatar_url?: string | null
          genres?: string[] | null
          created_at?: string
          updated_at?: string
        }
      }
      reviews: {
        Row: {
          id: string
          user_id: string
          book_title: string
          author: string
          genre: string
          book_language: ReviewLanguage
          review_language: ReviewLanguage
          rating: number
          review_text: string
          memory_notes: string | null
          mood: ReviewMood
          date_start: string | null
          date_finish: string | null
          is_public: boolean
          shelf_status: BookShelfStatus
          life_phase_tags: string[] | null
          re_read_notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          book_title: string
          author: string
          genre: string
          book_language?: ReviewLanguage
          review_language?: ReviewLanguage
          rating: number
          review_text: string
          memory_notes?: string | null
          mood?: ReviewMood
          date_start?: string | null
          date_finish?: string | null
          is_public?: boolean
          shelf_status?: BookShelfStatus
          life_phase_tags?: string[] | null
          re_read_notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          user_id?: string
          book_title?: string
          author?: string
          genre?: string
          book_language?: ReviewLanguage
          review_language?: ReviewLanguage
          rating?: number
          review_text?: string
          memory_notes?: string | null
          mood?: ReviewMood
          date_start?: string | null
          date_finish?: string | null
          is_public?: boolean
          shelf_status?: BookShelfStatus
          life_phase_tags?: string[] | null
          re_read_notes?: string | null
          updated_at?: string
        }
      }
      quotes: {
        Row: {
          id: string
          review_id: string
          user_id: string
          quote_text: string
          created_at: string
        }
        Insert: {
          id?: string
          review_id: string
          user_id: string
          quote_text: string
          created_at?: string
        }
        Update: {
          quote_text?: string
        }
      }
      collections: {
        Row: {
          id: string
          user_id: string
          name: string
          slug: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          slug: string
          created_at?: string
        }
        Update: {
          name?: string
          slug?: string
        }
      }
      collection_reviews: {
        Row: {
          collection_id: string
          review_id: string
          created_at: string
        }
        Insert: {
          collection_id: string
          review_id: string
          created_at?: string
        }
        Update: never
      }
      public_likes: {
        Row: {
          id: string
          review_id: string
          user_id: string
          created_at: string
        }
        Insert: {
          id?: string
          review_id: string
          user_id: string
          created_at?: string
        }
        Update: never
      }
      public_bookmarks: {
        Row: {
          id: string
          review_id: string
          user_id: string
          created_at: string
        }
        Insert: {
          id?: string
          review_id: string
          user_id: string
          created_at?: string
        }
        Update: never
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
  }
}

export type Profile = Database['public']['Tables']['profiles']['Row']
export type Review = Database['public']['Tables']['reviews']['Row']
export type ReviewInsert = Database['public']['Tables']['reviews']['Insert']
export type ReviewUpdate = Database['public']['Tables']['reviews']['Update']
export type Quote = Database['public']['Tables']['quotes']['Row']
export type Collection = Database['public']['Tables']['collections']['Row']
export type PublicLike = Database['public']['Tables']['public_likes']['Row']
export type PublicBookmark = Database['public']['Tables']['public_bookmarks']['Row']
