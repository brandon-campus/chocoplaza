// Tipos de la base de Choco Plaza, generados desde Supabase (esquema public) el 1 dic 2026.
// No editar a mano: regenerar después de cada migración con
//   npx supabase gen types typescript --project-id bvhenwmvqkfzlhhewnld --schema public > src/lib/database.types.ts
// (o con la herramienta generate_typescript_types del conector de Supabase).

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Permite instanciar createClient<Database> con las opciones correctas
  __InternalSupabase: {
    PostgrestVersion: '14.18';
  };
  public: {
    Tables: {
      addresses: {
        Row: { created_at: string; id: string; is_default: boolean; label: string; line: string; reference: string; user_id: string };
        ComputedFields: never;
        Insert: { created_at?: string; id?: string; is_default?: boolean; label?: string; line: string; reference?: string; user_id: string };
        Update: { created_at?: string; id?: string; is_default?: boolean; label?: string; line?: string; reference?: string; user_id?: string };
        Relationships: [
          { foreignKeyName: 'addresses_user_id_fkey'; columns: ['user_id']; isOneToOne: false; referencedRelation: 'profiles'; referencedColumns: ['id'] },
        ];
      };
      assistant_conversations: {
        Row: { created_at: string; id: string; user_id: string };
        ComputedFields: never;
        Insert: { created_at?: string; id?: string; user_id: string };
        Update: { created_at?: string; id?: string; user_id?: string };
        Relationships: [
          { foreignKeyName: 'assistant_conversations_user_id_fkey'; columns: ['user_id']; isOneToOne: false; referencedRelation: 'profiles'; referencedColumns: ['id'] },
        ];
      };
      assistant_messages: {
        Row: {
          content: NonNullable<Json>;
          conversation_id: string;
          created_at: string;
          id: number;
          input_tokens: number | null;
          output_tokens: number | null;
          role: string;
        };
        ComputedFields: never;
        Insert: {
          content: NonNullable<Json>;
          conversation_id: string;
          created_at?: string;
          id?: never;
          input_tokens?: number | null;
          output_tokens?: number | null;
          role: string;
        };
        Update: {
          content?: NonNullable<Json>;
          conversation_id?: string;
          created_at?: string;
          id?: never;
          input_tokens?: number | null;
          output_tokens?: number | null;
          role?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'assistant_messages_conversation_id_fkey';
            columns: ['conversation_id'];
            isOneToOne: false;
            referencedRelation: 'assistant_conversations';
            referencedColumns: ['id'];
          },
        ];
      };
      businesses: {
        Row: {
          address: string;
          category: string;
          cover_url: string | null;
          created_at: string;
          delivery_time: string | null;
          description: string;
          gallery: string[];
          hours: string;
          id: string;
          is_open: boolean;
          name: string;
          owner_id: string | null;
          phone: string;
          plan: Database['public']['Enums']['business_plan'];
          sale_unit: string;
          slug: string;
          subcategory: string;
          updated_at: string;
          verification: Database['public']['Enums']['verification_status'];
          zone: string;
        };
        ComputedFields: never;
        Insert: {
          address?: string;
          category: string;
          cover_url?: string | null;
          created_at?: string;
          delivery_time?: string | null;
          description?: string;
          gallery?: string[];
          hours?: string;
          id?: string;
          is_open?: boolean;
          name: string;
          owner_id?: string | null;
          phone?: string;
          plan?: Database['public']['Enums']['business_plan'];
          sale_unit?: string;
          slug: string;
          subcategory?: string;
          updated_at?: string;
          verification?: Database['public']['Enums']['verification_status'];
          zone?: string;
        };
        Update: {
          address?: string;
          category?: string;
          cover_url?: string | null;
          created_at?: string;
          delivery_time?: string | null;
          description?: string;
          gallery?: string[];
          hours?: string;
          id?: string;
          is_open?: boolean;
          name?: string;
          owner_id?: string | null;
          phone?: string;
          plan?: Database['public']['Enums']['business_plan'];
          sale_unit?: string;
          slug?: string;
          subcategory?: string;
          updated_at?: string;
          verification?: Database['public']['Enums']['verification_status'];
          zone?: string;
        };
        Relationships: [
          { foreignKeyName: 'businesses_category_fkey'; columns: ['category']; isOneToOne: false; referencedRelation: 'categories'; referencedColumns: ['slug'] },
          { foreignKeyName: 'businesses_owner_id_fkey'; columns: ['owner_id']; isOneToOne: true; referencedRelation: 'profiles'; referencedColumns: ['id'] },
        ];
      };
      cart_items: {
        Row: { added_at: string; qty: number; user_id: string; variant_id: string };
        ComputedFields: never;
        Insert: { added_at?: string; qty: number; user_id: string; variant_id: string };
        Update: { added_at?: string; qty?: number; user_id?: string; variant_id?: string };
        Relationships: [
          { foreignKeyName: 'cart_items_user_id_fkey'; columns: ['user_id']; isOneToOne: false; referencedRelation: 'profiles'; referencedColumns: ['id'] },
          { foreignKeyName: 'cart_items_variant_id_fkey'; columns: ['variant_id']; isOneToOne: false; referencedRelation: 'product_variants'; referencedColumns: ['id'] },
        ];
      };
      categories: {
        Row: { checkout: boolean; description: string; name: string; slug: string; sort: number };
        ComputedFields: never;
        Insert: { checkout: boolean; description?: string; name: string; slug: string; sort?: number };
        Update: { checkout?: boolean; description?: string; name?: string; slug?: string; sort?: number };
        Relationships: [];
      };
      conversations: {
        Row: { business_id: string; buyer_id: string; buyer_name: string; created_at: string; id: string; last_message_at: string; order_id: string | null };
        ComputedFields: never;
        Insert: {
          business_id: string;
          buyer_id: string;
          buyer_name?: string;
          created_at?: string;
          id?: string;
          last_message_at?: string;
          order_id?: string | null;
        };
        Update: {
          business_id?: string;
          buyer_id?: string;
          buyer_name?: string;
          created_at?: string;
          id?: string;
          last_message_at?: string;
          order_id?: string | null;
        };
        Relationships: [
          { foreignKeyName: 'conversations_business_id_fkey'; columns: ['business_id']; isOneToOne: false; referencedRelation: 'businesses'; referencedColumns: ['id'] },
          { foreignKeyName: 'conversations_buyer_id_fkey'; columns: ['buyer_id']; isOneToOne: false; referencedRelation: 'profiles'; referencedColumns: ['id'] },
          { foreignKeyName: 'conversations_order_id_fkey'; columns: ['order_id']; isOneToOne: false; referencedRelation: 'orders'; referencedColumns: ['id'] },
        ];
      };
      couriers: {
        Row: {
          document_id: string;
          is_available: boolean;
          plate: string | null;
          profile_id: string;
          updated_at: string;
          vehicle: string;
          verification: Database['public']['Enums']['verification_status'];
        };
        ComputedFields: never;
        Insert: {
          document_id?: string;
          is_available?: boolean;
          plate?: string | null;
          profile_id: string;
          updated_at?: string;
          vehicle?: string;
          verification?: Database['public']['Enums']['verification_status'];
        };
        Update: {
          document_id?: string;
          is_available?: boolean;
          plate?: string | null;
          profile_id?: string;
          updated_at?: string;
          vehicle?: string;
          verification?: Database['public']['Enums']['verification_status'];
        };
        Relationships: [
          { foreignKeyName: 'couriers_profile_id_fkey'; columns: ['profile_id']; isOneToOne: true; referencedRelation: 'profiles'; referencedColumns: ['id'] },
        ];
      };
      job_posts: {
        Row: {
          business_id: string;
          created_at: string;
          description: string;
          id: string;
          job_type: string;
          pay: string;
          status: Database['public']['Enums']['job_status'];
          title: string;
        };
        ComputedFields: never;
        Insert: {
          business_id: string;
          created_at?: string;
          description?: string;
          id?: string;
          job_type?: string;
          pay?: string;
          status?: Database['public']['Enums']['job_status'];
          title: string;
        };
        Update: {
          business_id?: string;
          created_at?: string;
          description?: string;
          id?: string;
          job_type?: string;
          pay?: string;
          status?: Database['public']['Enums']['job_status'];
          title?: string;
        };
        Relationships: [
          { foreignKeyName: 'job_posts_business_id_fkey'; columns: ['business_id']; isOneToOne: false; referencedRelation: 'businesses'; referencedColumns: ['id'] },
        ];
      };
      loyalty_ledger: {
        Row: { created_at: string; id: number; order_id: string | null; points: number; reason: string; user_id: string };
        ComputedFields: never;
        Insert: { created_at?: string; id?: never; order_id?: string | null; points: number; reason: string; user_id: string };
        Update: { created_at?: string; id?: never; order_id?: string | null; points?: number; reason?: string; user_id?: string };
        Relationships: [
          { foreignKeyName: 'loyalty_ledger_order_id_fkey'; columns: ['order_id']; isOneToOne: false; referencedRelation: 'orders'; referencedColumns: ['id'] },
          { foreignKeyName: 'loyalty_ledger_user_id_fkey'; columns: ['user_id']; isOneToOne: false; referencedRelation: 'profiles'; referencedColumns: ['id'] },
        ];
      };
      messages: {
        Row: { body: string; conversation_id: string; created_at: string; id: number; image_url: string | null; read_at: string | null; sender_id: string };
        ComputedFields: never;
        Insert: {
          body?: string;
          conversation_id: string;
          created_at?: string;
          id?: never;
          image_url?: string | null;
          read_at?: string | null;
          sender_id: string;
        };
        Update: {
          body?: string;
          conversation_id?: string;
          created_at?: string;
          id?: never;
          image_url?: string | null;
          read_at?: string | null;
          sender_id?: string;
        };
        Relationships: [
          { foreignKeyName: 'messages_conversation_id_fkey'; columns: ['conversation_id']; isOneToOne: false; referencedRelation: 'conversations'; referencedColumns: ['id'] },
          { foreignKeyName: 'messages_sender_id_fkey'; columns: ['sender_id']; isOneToOne: false; referencedRelation: 'profiles'; referencedColumns: ['id'] },
        ];
      };
      order_events: {
        Row: {
          actor_id: string | null;
          created_at: string;
          id: number;
          note: string | null;
          order_id: string;
          status: Database['public']['Enums']['order_status'];
        };
        ComputedFields: never;
        Insert: {
          actor_id?: string | null;
          created_at?: string;
          id?: never;
          note?: string | null;
          order_id: string;
          status: Database['public']['Enums']['order_status'];
        };
        Update: {
          actor_id?: string | null;
          created_at?: string;
          id?: never;
          note?: string | null;
          order_id?: string;
          status?: Database['public']['Enums']['order_status'];
        };
        Relationships: [
          { foreignKeyName: 'order_events_actor_id_fkey'; columns: ['actor_id']; isOneToOne: false; referencedRelation: 'profiles'; referencedColumns: ['id'] },
          { foreignKeyName: 'order_events_order_id_fkey'; columns: ['order_id']; isOneToOne: false; referencedRelation: 'orders'; referencedColumns: ['id'] },
        ];
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: string | null;
          product_name: string;
          qty: number;
          unit_price: number;
          variant_id: string | null;
          variant_label: string;
        };
        ComputedFields: never;
        Insert: {
          id?: string;
          order_id: string;
          product_id?: string | null;
          product_name: string;
          qty: number;
          unit_price: number;
          variant_id?: string | null;
          variant_label: string;
        };
        Update: {
          id?: string;
          order_id?: string;
          product_id?: string | null;
          product_name?: string;
          qty?: number;
          unit_price?: number;
          variant_id?: string | null;
          variant_label?: string;
        };
        Relationships: [
          { foreignKeyName: 'order_items_order_id_fkey'; columns: ['order_id']; isOneToOne: false; referencedRelation: 'orders'; referencedColumns: ['id'] },
          { foreignKeyName: 'order_items_product_id_fkey'; columns: ['product_id']; isOneToOne: false; referencedRelation: 'products'; referencedColumns: ['id'] },
          { foreignKeyName: 'order_items_variant_id_fkey'; columns: ['variant_id']; isOneToOne: false; referencedRelation: 'product_variants'; referencedColumns: ['id'] },
        ];
      };
      orders: {
        Row: {
          address: NonNullable<Json>;
          business_id: string;
          buyer_id: string;
          code: string;
          commission: number;
          commission_rate: number;
          courier_id: string | null;
          created_at: string;
          customer_name: string;
          customer_phone: string | null;
          delivered_at: string | null;
          delivery_fee: number;
          id: string;
          notes: string | null;
          paid_at: string | null;
          payment_method: string | null;
          status: Database['public']['Enums']['order_status'];
          subtotal: number;
          total: number;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          address: NonNullable<Json>;
          business_id: string;
          buyer_id: string;
          code?: string;
          commission: number;
          commission_rate: number;
          courier_id?: string | null;
          created_at?: string;
          customer_name?: string;
          customer_phone?: string | null;
          delivered_at?: string | null;
          delivery_fee: number;
          id?: string;
          notes?: string | null;
          paid_at?: string | null;
          payment_method?: string | null;
          status?: Database['public']['Enums']['order_status'];
          subtotal: number;
          total: number;
          updated_at?: string;
        };
        Update: {
          address?: NonNullable<Json>;
          business_id?: string;
          buyer_id?: string;
          code?: string;
          commission?: number;
          commission_rate?: number;
          courier_id?: string | null;
          created_at?: string;
          customer_name?: string;
          customer_phone?: string | null;
          delivered_at?: string | null;
          delivery_fee?: number;
          id?: string;
          notes?: string | null;
          paid_at?: string | null;
          payment_method?: string | null;
          status?: Database['public']['Enums']['order_status'];
          subtotal?: number;
          total?: number;
          updated_at?: string;
        };
        Relationships: [
          { foreignKeyName: 'orders_business_id_fkey'; columns: ['business_id']; isOneToOne: false; referencedRelation: 'businesses'; referencedColumns: ['id'] },
          { foreignKeyName: 'orders_buyer_id_fkey'; columns: ['buyer_id']; isOneToOne: false; referencedRelation: 'profiles'; referencedColumns: ['id'] },
          { foreignKeyName: 'orders_courier_id_fkey'; columns: ['courier_id']; isOneToOne: false; referencedRelation: 'profiles'; referencedColumns: ['id'] },
        ];
      };
      payments: {
        Row: {
          amount: number;
          created_at: string;
          id: string;
          method: string | null;
          order_id: string;
          provider: string;
          provider_ref: string | null;
          raw: Json | null;
          status: Database['public']['Enums']['payment_status'];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          amount: number;
          created_at?: string;
          id?: string;
          method?: string | null;
          order_id: string;
          provider: string;
          provider_ref?: string | null;
          raw?: Json | null;
          status?: Database['public']['Enums']['payment_status'];
          updated_at?: string;
        };
        Update: {
          amount?: number;
          created_at?: string;
          id?: string;
          method?: string | null;
          order_id?: string;
          provider?: string;
          provider_ref?: string | null;
          raw?: Json | null;
          status?: Database['public']['Enums']['payment_status'];
          updated_at?: string;
        };
        Relationships: [
          { foreignKeyName: 'payments_order_id_fkey'; columns: ['order_id']; isOneToOne: false; referencedRelation: 'orders'; referencedColumns: ['id'] },
        ];
      };
      payout_items: {
        Row: { order_id: string; payout_id: string };
        ComputedFields: never;
        Insert: { order_id: string; payout_id: string };
        Update: { order_id?: string; payout_id?: string };
        Relationships: [
          { foreignKeyName: 'payout_items_order_id_fkey'; columns: ['order_id']; isOneToOne: true; referencedRelation: 'orders'; referencedColumns: ['id'] },
          { foreignKeyName: 'payout_items_payout_id_fkey'; columns: ['payout_id']; isOneToOne: false; referencedRelation: 'payouts'; referencedColumns: ['id'] },
        ];
      };
      payouts: {
        Row: {
          business_id: string;
          commission: number;
          created_at: string;
          gross: number;
          id: string;
          net: number;
          paid_at: string | null;
          period_end: string;
          period_start: string;
          receipt_url: string | null;
          status: Database['public']['Enums']['payout_status'];
        };
        ComputedFields: never;
        Insert: {
          business_id: string;
          commission: number;
          created_at?: string;
          gross: number;
          id?: string;
          net: number;
          paid_at?: string | null;
          period_end: string;
          period_start: string;
          receipt_url?: string | null;
          status?: Database['public']['Enums']['payout_status'];
        };
        Update: {
          business_id?: string;
          commission?: number;
          created_at?: string;
          gross?: number;
          id?: string;
          net?: number;
          paid_at?: string | null;
          period_end?: string;
          period_start?: string;
          receipt_url?: string | null;
          status?: Database['public']['Enums']['payout_status'];
        };
        Relationships: [
          { foreignKeyName: 'payouts_business_id_fkey'; columns: ['business_id']; isOneToOne: false; referencedRelation: 'businesses'; referencedColumns: ['id'] },
        ];
      };
      plans: {
        Row: {
          has_metrics: boolean;
          id: Database['public']['Enums']['business_plan'];
          listing_priority: number;
          monthly_price_cop: number | null;
          name: string;
          product_limit: number | null;
        };
        ComputedFields: never;
        Insert: {
          has_metrics?: boolean;
          id: Database['public']['Enums']['business_plan'];
          listing_priority: number;
          monthly_price_cop?: number | null;
          name: string;
          product_limit?: number | null;
        };
        Update: {
          has_metrics?: boolean;
          id?: Database['public']['Enums']['business_plan'];
          listing_priority?: number;
          monthly_price_cop?: number | null;
          name?: string;
          product_limit?: number | null;
        };
        Relationships: [];
      };
      product_variants: {
        Row: { id: string; is_active: boolean; label: string; old_price: number | null; price: number; product_id: string; sort: number };
        ComputedFields: never;
        Insert: { id?: string; is_active?: boolean; label: string; old_price?: number | null; price: number; product_id: string; sort?: number };
        Update: { id?: string; is_active?: boolean; label?: string; old_price?: number | null; price?: number; product_id?: string; sort?: number };
        Relationships: [
          { foreignKeyName: 'product_variants_product_id_fkey'; columns: ['product_id']; isOneToOne: false; referencedRelation: 'products'; referencedColumns: ['id'] },
        ];
      };
      products: {
        Row: {
          base_price: number | null;
          business_id: string;
          created_at: string;
          description: string;
          id: string;
          image_url: string | null;
          is_active: boolean;
          name: string;
          option_name: string;
          price_from: boolean;
          sort: number;
          unit: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          base_price?: number | null;
          business_id: string;
          created_at?: string;
          description?: string;
          id?: string;
          image_url?: string | null;
          is_active?: boolean;
          name: string;
          option_name?: string;
          price_from?: boolean;
          sort?: number;
          unit?: string | null;
          updated_at?: string;
        };
        Update: {
          base_price?: number | null;
          business_id?: string;
          created_at?: string;
          description?: string;
          id?: string;
          image_url?: string | null;
          is_active?: boolean;
          name?: string;
          option_name?: string;
          price_from?: boolean;
          sort?: number;
          unit?: string | null;
          updated_at?: string;
        };
        Relationships: [
          { foreignKeyName: 'products_business_id_fkey'; columns: ['business_id']; isOneToOne: false; referencedRelation: 'businesses'; referencedColumns: ['id'] },
        ];
      };
      profiles: {
        Row: {
          avatar_url: string | null;
          created_at: string;
          full_name: string;
          id: string;
          phone: string | null;
          role: Database['public']['Enums']['user_role'];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          avatar_url?: string | null;
          created_at?: string;
          full_name?: string;
          id: string;
          phone?: string | null;
          role: Database['public']['Enums']['user_role'];
          updated_at?: string;
        };
        Update: {
          avatar_url?: string | null;
          created_at?: string;
          full_name?: string;
          id?: string;
          phone?: string | null;
          role?: Database['public']['Enums']['user_role'];
          updated_at?: string;
        };
        Relationships: [];
      };
      stories: {
        Row: {
          business_id: string;
          caption: string;
          created_at: string;
          expires_at: string;
          id: string;
          image_url: string;
          is_featured: boolean;
          is_hidden: boolean;
        };
        ComputedFields: never;
        Insert: {
          business_id: string;
          caption?: string;
          created_at?: string;
          expires_at?: string;
          id?: string;
          image_url: string;
          is_featured?: boolean;
          is_hidden?: boolean;
        };
        Update: {
          business_id?: string;
          caption?: string;
          created_at?: string;
          expires_at?: string;
          id?: string;
          image_url?: string;
          is_featured?: boolean;
          is_hidden?: boolean;
        };
        Relationships: [
          { foreignKeyName: 'stories_business_id_fkey'; columns: ['business_id']; isOneToOne: false; referencedRelation: 'businesses'; referencedColumns: ['id'] },
        ];
      };
      story_views: {
        Row: { story_id: string; viewed_at: string; viewer_id: string };
        ComputedFields: never;
        Insert: { story_id: string; viewed_at?: string; viewer_id: string };
        Update: { story_id?: string; viewed_at?: string; viewer_id?: string };
        Relationships: [
          { foreignKeyName: 'story_views_story_id_fkey'; columns: ['story_id']; isOneToOne: false; referencedRelation: 'stories'; referencedColumns: ['id'] },
          { foreignKeyName: 'story_views_viewer_id_fkey'; columns: ['viewer_id']; isOneToOne: false; referencedRelation: 'profiles'; referencedColumns: ['id'] },
        ];
      };
      subscriptions: {
        Row: {
          business_id: string | null;
          created_at: string;
          current_period_end: string | null;
          id: string;
          kind: Database['public']['Enums']['subscription_kind'];
          plan: Database['public']['Enums']['business_plan'] | null;
          status: Database['public']['Enums']['subscription_status'];
          user_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          business_id?: string | null;
          created_at?: string;
          current_period_end?: string | null;
          id?: string;
          kind: Database['public']['Enums']['subscription_kind'];
          plan?: Database['public']['Enums']['business_plan'] | null;
          status?: Database['public']['Enums']['subscription_status'];
          user_id?: string | null;
        };
        Update: {
          business_id?: string | null;
          created_at?: string;
          current_period_end?: string | null;
          id?: string;
          kind?: Database['public']['Enums']['subscription_kind'];
          plan?: Database['public']['Enums']['business_plan'] | null;
          status?: Database['public']['Enums']['subscription_status'];
          user_id?: string | null;
        };
        Relationships: [
          { foreignKeyName: 'subscriptions_business_id_fkey'; columns: ['business_id']; isOneToOne: false; referencedRelation: 'businesses'; referencedColumns: ['id'] },
          { foreignKeyName: 'subscriptions_user_id_fkey'; columns: ['user_id']; isOneToOne: false; referencedRelation: 'profiles'; referencedColumns: ['id'] },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      order_courier: {
        Args: { p_order_id: string };
        Returns: { full_name: string; phone: string; plate: string; vehicle: string }[];
      };
      place_orders: {
        Args: { p_address_id: string; p_items: Json; p_payment_method: string };
        Returns: { o_code: string; o_id: string }[];
      };
      set_order_status: {
        Args: { p_order_id: string; p_status: Database['public']['Enums']['order_status'] };
        Returns: undefined;
      };
    };
    Enums: {
      business_plan: 'basico' | 'medio' | 'premium';
      job_status: 'activa' | 'cerrada';
      order_status: 'pendiente_pago' | 'pagado' | 'en_preparacion' | 'listo' | 'asignado' | 'en_camino' | 'entregado' | 'cancelado' | 'reembolsado';
      payment_status: 'pendiente' | 'aprobado' | 'rechazado' | 'reversado';
      payout_status: 'pendiente' | 'pagada';
      subscription_kind: 'pro' | 'negocio';
      subscription_status: 'prueba' | 'activa' | 'vencida' | 'cancelada';
      user_role: 'comprador' | 'negocio' | 'domiciliario' | 'admin';
      verification_status: 'pendiente' | 'verificado' | 'rechazado' | 'suspendido';
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

// Ayudantes simplificados (el archivo generado completo trae versiones con soporte multi-esquema)
type PublicSchema = Database['public'];
export type Tables<T extends keyof PublicSchema['Tables']> = PublicSchema['Tables'][T]['Row'];
export type TablesInsert<T extends keyof PublicSchema['Tables']> = PublicSchema['Tables'][T]['Insert'];
export type TablesUpdate<T extends keyof PublicSchema['Tables']> = PublicSchema['Tables'][T]['Update'];
export type Enums<T extends keyof PublicSchema['Enums']> = PublicSchema['Enums'][T];
