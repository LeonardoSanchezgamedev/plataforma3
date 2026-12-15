export type Role = 'admin' | 'editor' | 'usuario';
export type ContentStatus = 'draft' | 'published';
export type ParticipationStatus = 'registered' | 'attended';

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          avatar_url: string | null;
          role: Role;
          bio: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          avatar_url?: string | null;
          role?: Role;
          bio?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string | null;
          avatar_url?: string | null;
          role?: Role;
          bio?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      areas: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          color_accent: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string | null;
          color_accent?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          description?: string | null;
          color_accent?: string | null;
          created_at?: string;
        };
      };
      content_items: {
        Row: {
          id: string;
          title: string;
          slug: string;
          content: string | null;
          area_id: string | null;
          tags: string[] | null;
          media_url: string | null;
          status: ContentStatus;
          author_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          slug: string;
          content?: string | null;
          area_id?: string | null;
          tags?: string[] | null;
          media_url?: string | null;
          status?: ContentStatus;
          author_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          slug?: string;
          content?: string | null;
          area_id?: string | null;
          tags?: string[] | null;
          media_url?: string | null;
          status?: ContentStatus;
          author_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      events: {
        Row: {
          id: string;
          title: string;
          description: string | null;
          date: string | null;
          location: string | null;
          area_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description?: string | null;
          date?: string | null;
          location?: string | null;
          area_id?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string | null;
          date?: string | null;
          location?: string | null;
          area_id?: string | null;
          created_at?: string;
        };
      };
      participants: {
        Row: {
          id: string;
          event_id: string;
          user_id: string;
          status: ParticipationStatus;
          created_at: string;
        };
        Insert: {
          id?: string;
          event_id: string;
          user_id: string;
          status?: ParticipationStatus;
          created_at?: string;
        };
        Update: {
          id?: string;
          event_id?: string;
          user_id?: string;
          status?: ParticipationStatus;
          created_at?: string;
        };
      };
      donors: {
        Row: {
          id: string;
          name: string;
          email: string | null;
          amount: number | null;
          donation_date: string;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          email?: string | null;
          amount?: number | null;
          donation_date?: string;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          email?: string | null;
          amount?: number | null;
          donation_date?: string;
          notes?: string | null;
          created_at?: string;
        };
      };
      impact_metrics: {
        Row: {
          id: string;
          area_id: string;
          metric_name: string;
          value: number | null;
          unit: string | null;
          updated_at: string;
        };
        Insert: {
          id?: string;
          area_id: string;
          metric_name: string;
          value?: number | null;
          unit?: string | null;
          updated_at?: string;
        };
        Update: {
          id?: string;
          area_id?: string;
          metric_name?: string;
          value?: number | null;
          unit?: string | null;
          updated_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
  };
}
