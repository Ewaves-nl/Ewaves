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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      analytics_events: {
        Row: {
          country: string | null
          created_at: string
          event_type: string
          id: number
          meta: Json | null
          path: string | null
          product_slug: string | null
          quality: string
          session_id: string
          source: string | null
          value: number | null
          visitor_id: string
        }
        ComputedFields: never
        Insert: {
          country?: string | null
          created_at?: string
          event_type: string
          id?: number
          meta?: Json | null
          path?: string | null
          product_slug?: string | null
          quality?: string
          session_id: string
          source?: string | null
          value?: number | null
          visitor_id: string
        }
        Update: {
          country?: string | null
          created_at?: string
          event_type?: string
          id?: number
          meta?: Json | null
          path?: string | null
          product_slug?: string | null
          quality?: string
          session_id?: string
          source?: string | null
          value?: number | null
          visitor_id?: string
        }
        Relationships: []
      }
      blog_posts: {
        Row: {
          category: string
          content: string
          cover_image: string | null
          created_at: string
          excerpt: string | null
          id: string
          is_published: boolean
          published_at: string | null
          seo_description: string | null
          seo_title: string | null
          slug: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          content?: string
          cover_image?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          is_published?: boolean
          published_at?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          content?: string
          cover_image?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          is_published?: boolean
          published_at?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          phone: string | null
          topic: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          phone?: string | null
          topic?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          phone?: string | null
          topic?: string | null
        }
        Relationships: []
      }
      discount_attempts: {
        Row: {
          created_at: string
          id: number
          key: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          key: string
        }
        Update: {
          created_at?: string
          id?: number
          key?: string
        }
        Relationships: []
      }
      discount_codes: {
        Row: {
          applies_to: string[]
          code: string
          created_at: string
          description: string | null
          discount_type: string
          discount_value: number
          id: string
          is_active: boolean
          max_uses: number | null
          max_uses_per_customer: number | null
          minimum_order: number
          updated_at: string
          uses: number
          valid_from: string | null
          valid_until: string | null
        }
        ComputedFields: never
        Insert: {
          applies_to?: string[]
          code: string
          created_at?: string
          description?: string | null
          discount_type?: string
          discount_value?: number
          id?: string
          is_active?: boolean
          max_uses?: number | null
          max_uses_per_customer?: number | null
          minimum_order?: number
          updated_at?: string
          uses?: number
          valid_from?: string | null
          valid_until?: string | null
        }
        Update: {
          applies_to?: string[]
          code?: string
          created_at?: string
          description?: string | null
          discount_type?: string
          discount_value?: number
          id?: string
          is_active?: boolean
          max_uses?: number | null
          max_uses_per_customer?: number | null
          minimum_order?: number
          updated_at?: string
          uses?: number
          valid_from?: string | null
          valid_until?: string | null
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      faqs: {
        Row: {
          answer: string
          category: string
          created_at: string
          id: string
          is_visible: boolean
          question: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answer: string
          category?: string
          created_at?: string
          id?: string
          is_visible?: boolean
          question: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          answer?: string
          category?: string
          created_at?: string
          id?: string
          is_visible?: boolean
          question?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      invoice_items: {
        Row: {
          created_at: string
          description: string | null
          discount_amount: number
          discount_percent: number
          id: string
          invoice_id: string
          line_discount_total: number
          line_total: number
          position: number
          product_id: string | null
          product_name: string
          quantity: number
          unit_price: number
          vat_rate: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          discount_amount?: number
          discount_percent?: number
          id?: string
          invoice_id: string
          line_discount_total?: number
          line_total?: number
          position?: number
          product_id?: string | null
          product_name: string
          quantity?: number
          unit_price?: number
          vat_rate?: number
        }
        Update: {
          created_at?: string
          description?: string | null
          discount_amount?: number
          discount_percent?: number
          id?: string
          invoice_id?: string
          line_discount_total?: number
          line_total?: number
          position?: number
          product_id?: string | null
          product_name?: string
          quantity?: number
          unit_price?: number
          vat_rate?: number
        }
        Relationships: [
          {
            foreignKeyName: "invoice_items_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      invoices: {
        Row: {
          company_address: string | null
          company_btw: string | null
          company_city: string | null
          company_country: string | null
          company_email: string | null
          company_kvk: string | null
          company_logo_url: string | null
          company_name: string | null
          company_phone: string | null
          company_postal_code: string | null
          created_at: string
          customer_address: string | null
          customer_city: string | null
          customer_country: string | null
          customer_email: string | null
          customer_name: string
          customer_phone: string | null
          customer_postal_code: string | null
          discount_total: number
          due_date: string | null
          header_description: string | null
          id: string
          invoice_discount_type: string
          invoice_discount_value: number
          invoice_number: string
          issue_date: string
          notes: string | null
          order_id: string | null
          payment_instructions: string | null
          reverse_charge: boolean
          status: string
          subtotal: number
          total: number
          updated_at: string
          vat_total: number
        }
        ComputedFields: never
        Insert: {
          company_address?: string | null
          company_btw?: string | null
          company_city?: string | null
          company_country?: string | null
          company_email?: string | null
          company_kvk?: string | null
          company_logo_url?: string | null
          company_name?: string | null
          company_phone?: string | null
          company_postal_code?: string | null
          created_at?: string
          customer_address?: string | null
          customer_city?: string | null
          customer_country?: string | null
          customer_email?: string | null
          customer_name: string
          customer_phone?: string | null
          customer_postal_code?: string | null
          discount_total?: number
          due_date?: string | null
          header_description?: string | null
          id?: string
          invoice_discount_type?: string
          invoice_discount_value?: number
          invoice_number: string
          issue_date?: string
          notes?: string | null
          order_id?: string | null
          payment_instructions?: string | null
          reverse_charge?: boolean
          status?: string
          subtotal?: number
          total?: number
          updated_at?: string
          vat_total?: number
        }
        Update: {
          company_address?: string | null
          company_btw?: string | null
          company_city?: string | null
          company_country?: string | null
          company_email?: string | null
          company_kvk?: string | null
          company_logo_url?: string | null
          company_name?: string | null
          company_phone?: string | null
          company_postal_code?: string | null
          created_at?: string
          customer_address?: string | null
          customer_city?: string | null
          customer_country?: string | null
          customer_email?: string | null
          customer_name?: string
          customer_phone?: string | null
          customer_postal_code?: string | null
          discount_total?: number
          due_date?: string | null
          header_description?: string | null
          id?: string
          invoice_discount_type?: string
          invoice_discount_value?: number
          invoice_number?: string
          issue_date?: string
          notes?: string | null
          order_id?: string | null
          payment_instructions?: string | null
          reverse_charge?: boolean
          status?: string
          subtotal?: number
          total?: number
          updated_at?: string
          vat_total?: number
        }
        Relationships: [
          {
            foreignKeyName: "invoices_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      media_assets: {
        Row: {
          alt_text: string | null
          created_at: string
          folder: string
          id: string
          mime_type: string | null
          name: string
          size_bytes: number | null
          storage_path: string | null
          url: string
        }
        ComputedFields: never
        Insert: {
          alt_text?: string | null
          created_at?: string
          folder?: string
          id?: string
          mime_type?: string | null
          name: string
          size_bytes?: number | null
          storage_path?: string | null
          url: string
        }
        Update: {
          alt_text?: string | null
          created_at?: string
          folder?: string
          id?: string
          mime_type?: string | null
          name?: string
          size_bytes?: number | null
          storage_path?: string | null
          url?: string
        }
        Relationships: []
      }
      order_emails: {
        Row: {
          created_at: string
          kind: string
          order_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          kind: string
          order_id: string
        }
        Update: {
          created_at?: string
          kind?: string
          order_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_emails_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          access_token: string
          amount_charged_back: number
          amount_refunded: number
          authorized_at: string | null
          billing_address: string
          billing_city: string
          billing_country: string
          billing_postal_code: string
          capture_before: string | null
          created_at: string
          customer_email: string
          customer_name: string
          customer_phone: string
          discount_amount: number
          discount_code: string | null
          discount_counted: boolean
          discount_type: string | null
          discount_value: number | null
          id: string
          idempotency_key: string | null
          is_test: boolean
          items: NonNullable<Json>
          mollie_payment_id: string | null
          notes: string | null
          order_number: string
          paid_at: string | null
          payment_method: string
          payment_note: string | null
          payment_status: string | null
          shipping_cost: number
          status: string
          subtotal: number
          total: number
        }
        ComputedFields: never
        Insert: {
          access_token?: string
          amount_charged_back?: number
          amount_refunded?: number
          authorized_at?: string | null
          billing_address: string
          billing_city: string
          billing_country?: string
          billing_postal_code: string
          capture_before?: string | null
          created_at?: string
          customer_email: string
          customer_name: string
          customer_phone: string
          discount_amount?: number
          discount_code?: string | null
          discount_counted?: boolean
          discount_type?: string | null
          discount_value?: number | null
          id?: string
          idempotency_key?: string | null
          is_test?: boolean
          items: NonNullable<Json>
          mollie_payment_id?: string | null
          notes?: string | null
          order_number?: string
          paid_at?: string | null
          payment_method: string
          payment_note?: string | null
          payment_status?: string | null
          shipping_cost?: number
          status?: string
          subtotal: number
          total: number
        }
        Update: {
          access_token?: string
          amount_charged_back?: number
          amount_refunded?: number
          authorized_at?: string | null
          billing_address?: string
          billing_city?: string
          billing_country?: string
          billing_postal_code?: string
          capture_before?: string | null
          created_at?: string
          customer_email?: string
          customer_name?: string
          customer_phone?: string
          discount_amount?: number
          discount_code?: string | null
          discount_counted?: boolean
          discount_type?: string | null
          discount_value?: number | null
          id?: string
          idempotency_key?: string | null
          is_test?: boolean
          items?: NonNullable<Json>
          mollie_payment_id?: string | null
          notes?: string | null
          order_number?: string
          paid_at?: string | null
          payment_method?: string
          payment_note?: string | null
          payment_status?: string | null
          shipping_cost?: number
          status?: string
          subtotal?: number
          total?: number
        }
        Relationships: []
      }
      outreach_targets: {
        Row: {
          authority_score: number | null
          category: string | null
          contact_email: string | null
          contact_name: string | null
          contacted_at: string | null
          created_at: string
          domain: string | null
          follow_up_at: string | null
          id: string
          link_acquired_at: string | null
          link_url: string | null
          name: string
          notes: string | null
          priority: number
          replied_at: string | null
          status: string
          updated_at: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          authority_score?: number | null
          category?: string | null
          contact_email?: string | null
          contact_name?: string | null
          contacted_at?: string | null
          created_at?: string
          domain?: string | null
          follow_up_at?: string | null
          id?: string
          link_acquired_at?: string | null
          link_url?: string | null
          name: string
          notes?: string | null
          priority?: number
          replied_at?: string | null
          status?: string
          updated_at?: string
          url?: string | null
        }
        Update: {
          authority_score?: number | null
          category?: string | null
          contact_email?: string | null
          contact_name?: string | null
          contacted_at?: string | null
          created_at?: string
          domain?: string | null
          follow_up_at?: string | null
          id?: string
          link_acquired_at?: string | null
          link_url?: string | null
          name?: string
          notes?: string | null
          priority?: number
          replied_at?: string | null
          status?: string
          updated_at?: string
          url?: string | null
        }
        Relationships: []
      }
      page_views: {
        Row: {
          browser: string | null
          country: string | null
          created_at: string
          device: string | null
          id: number
          is_bot: boolean
          os: string | null
          path: string
          quality: string
          quality_reason: string | null
          referrer: string | null
          session_id: string
          source: string | null
          user_agent: string | null
          utm_campaign: string | null
          utm_medium: string | null
          utm_source: string | null
          visitor_id: string
        }
        ComputedFields: never
        Insert: {
          browser?: string | null
          country?: string | null
          created_at?: string
          device?: string | null
          id?: number
          is_bot?: boolean
          os?: string | null
          path: string
          quality?: string
          quality_reason?: string | null
          referrer?: string | null
          session_id: string
          source?: string | null
          user_agent?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          visitor_id: string
        }
        Update: {
          browser?: string | null
          country?: string | null
          created_at?: string
          device?: string | null
          id?: number
          is_bot?: boolean
          os?: string | null
          path?: string
          quality?: string
          quality_reason?: string | null
          referrer?: string | null
          session_id?: string
          source?: string | null
          user_agent?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          visitor_id?: string
        }
        Relationships: []
      }
      part_categories: {
        Row: {
          banner_url: string | null
          bg_color: string | null
          created_at: string
          icon: string | null
          id: string
          image_url: string | null
          is_active: boolean
          label: string | null
          meta_description: string | null
          og_image: string | null
          seo_title: string | null
          short_description: string | null
          slug: string
          sort_order: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          banner_url?: string | null
          bg_color?: string | null
          created_at?: string
          icon?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          label?: string | null
          meta_description?: string | null
          og_image?: string | null
          seo_title?: string | null
          short_description?: string | null
          slug: string
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          banner_url?: string | null
          bg_color?: string | null
          created_at?: string
          icon?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          label?: string | null
          meta_description?: string | null
          og_image?: string | null
          seo_title?: string | null
          short_description?: string | null
          slug?: string
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          article_number: string | null
          badge: string | null
          battery: string | null
          brand: string
          category: string
          color: string | null
          colors: NonNullable<Json>
          compatible_models: NonNullable<Json>
          created_at: string
          delivery_time: string | null
          dimensions: string | null
          gallery: NonNullable<Json>
          id: string
          image_url: string | null
          is_bestseller: boolean
          is_featured: boolean
          is_new: boolean
          is_occasion: boolean
          is_sale: boolean
          is_visible: boolean
          long_description: string | null
          meta_description: string | null
          name: string
          old_price: number | null
          part_category_id: string | null
          power: string | null
          price: number
          product_type: string
          range_km: string | null
          seo_title: string | null
          short_description: string | null
          sku: string | null
          slug: string
          sort_order: number
          specs: NonNullable<Json>
          status: string
          stock: number
          stock_status: string
          street: string | null
          subcategory: string | null
          supports_plate: boolean
          top_speed: string | null
          updated_at: string
          vat_percent: number
          warranty: string | null
          weight: string | null
        }
        ComputedFields: never
        Insert: {
          article_number?: string | null
          badge?: string | null
          battery?: string | null
          brand: string
          category: string
          color?: string | null
          colors?: NonNullable<Json>
          compatible_models?: NonNullable<Json>
          created_at?: string
          delivery_time?: string | null
          dimensions?: string | null
          gallery?: NonNullable<Json>
          id?: string
          image_url?: string | null
          is_bestseller?: boolean
          is_featured?: boolean
          is_new?: boolean
          is_occasion?: boolean
          is_sale?: boolean
          is_visible?: boolean
          long_description?: string | null
          meta_description?: string | null
          name: string
          old_price?: number | null
          part_category_id?: string | null
          power?: string | null
          price?: number
          product_type?: string
          range_km?: string | null
          seo_title?: string | null
          short_description?: string | null
          sku?: string | null
          slug: string
          sort_order?: number
          specs?: NonNullable<Json>
          status?: string
          stock?: number
          stock_status?: string
          street?: string | null
          subcategory?: string | null
          supports_plate?: boolean
          top_speed?: string | null
          updated_at?: string
          vat_percent?: number
          warranty?: string | null
          weight?: string | null
        }
        Update: {
          article_number?: string | null
          badge?: string | null
          battery?: string | null
          brand?: string
          category?: string
          color?: string | null
          colors?: NonNullable<Json>
          compatible_models?: NonNullable<Json>
          created_at?: string
          delivery_time?: string | null
          dimensions?: string | null
          gallery?: NonNullable<Json>
          id?: string
          image_url?: string | null
          is_bestseller?: boolean
          is_featured?: boolean
          is_new?: boolean
          is_occasion?: boolean
          is_sale?: boolean
          is_visible?: boolean
          long_description?: string | null
          meta_description?: string | null
          name?: string
          old_price?: number | null
          part_category_id?: string | null
          power?: string | null
          price?: number
          product_type?: string
          range_km?: string | null
          seo_title?: string | null
          short_description?: string | null
          sku?: string | null
          slug?: string
          sort_order?: number
          specs?: NonNullable<Json>
          status?: string
          stock?: number
          stock_status?: string
          street?: string | null
          subcategory?: string | null
          supports_plate?: boolean
          top_speed?: string | null
          updated_at?: string
          vat_percent?: number
          warranty?: string | null
          weight?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "products_part_category_id_fkey"
            columns: ["part_category_id"]
            isOneToOne: false
            referencedRelation: "part_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          full_name?: string | null
          id: string
        }
        Update: {
          created_at?: string
          full_name?: string | null
          id?: string
        }
        Relationships: []
      }
      service_jobs: {
        Row: {
          complaint: string | null
          created_at: string
          customer_address: string | null
          customer_city: string | null
          customer_email: string | null
          customer_name: string
          customer_phone: string | null
          customer_postal_code: string | null
          id: string
          invoice_id: string | null
          items: NonNullable<Json>
          job_number: string
          notes: string | null
          status: string
          total: number
          updated_at: string
          vehicle: string | null
        }
        ComputedFields: never
        Insert: {
          complaint?: string | null
          created_at?: string
          customer_address?: string | null
          customer_city?: string | null
          customer_email?: string | null
          customer_name: string
          customer_phone?: string | null
          customer_postal_code?: string | null
          id?: string
          invoice_id?: string | null
          items?: NonNullable<Json>
          job_number?: string
          notes?: string | null
          status?: string
          total?: number
          updated_at?: string
          vehicle?: string | null
        }
        Update: {
          complaint?: string | null
          created_at?: string
          customer_address?: string | null
          customer_city?: string | null
          customer_email?: string | null
          customer_name?: string
          customer_phone?: string | null
          customer_postal_code?: string | null
          id?: string
          invoice_id?: string | null
          items?: NonNullable<Json>
          job_number?: string
          notes?: string | null
          status?: string
          total?: number
          updated_at?: string
          vehicle?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "service_jobs_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      service_tasks: {
        Row: {
          category: string
          created_at: string
          duration_minutes: number | null
          id: string
          is_active: boolean
          name: string
          price: number
          sort_order: number
          updated_at: string
          vat_rate: number
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          duration_minutes?: number | null
          id?: string
          is_active?: boolean
          name: string
          price?: number
          sort_order?: number
          updated_at?: string
          vat_rate?: number
        }
        Update: {
          category?: string
          created_at?: string
          duration_minutes?: number | null
          id?: string
          is_active?: boolean
          name?: string
          price?: number
          sort_order?: number
          updated_at?: string
          vat_rate?: number
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          banner_code: string | null
          banner_enabled: boolean
          banner_link: string | null
          banner_text: string | null
          content: NonNullable<Json>
          id: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          banner_code?: string | null
          banner_enabled?: boolean
          banner_link?: string | null
          banner_text?: string | null
          content?: NonNullable<Json>
          id?: number
          updated_at?: string
        }
        Update: {
          banner_code?: string | null
          banner_enabled?: boolean
          banner_link?: string | null
          banner_text?: string | null
          content?: NonNullable<Json>
          id?: number
          updated_at?: string
        }
        Relationships: []
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      testimonials: {
        Row: {
          avatar_url: string | null
          created_at: string
          id: string
          is_visible: boolean
          location: string | null
          name: string
          product_ref: string | null
          quote: string
          rating: number
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          id?: string
          is_visible?: boolean
          location?: string | null
          name: string
          product_ref?: string | null
          quote: string
          rating?: number
          sort_order?: number
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          id?: string
          is_visible?: boolean
          location?: string | null
          name?: string
          product_ref?: string | null
          quote?: string
          rating?: number
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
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
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      delete_email: {
        Args: { message_id: number; queue_name: string }
        Returns: boolean
      }
      email_queue_dispatch: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      enqueue_email: {
        Args: { payload: Json; queue_name: string }
        Returns: number
      }
      generate_invoice_number: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_public_site_settings: {
        Args: Record<PropertyKey, never>
        Returns: {
          banner_code: string
          banner_enabled: boolean
          banner_link: string
          banner_text: string
          content: Json
          id: number
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      move_to_dlq: {
        Args: {
          dlq_name: string
          message_id: number
          payload: Json
          source_queue: string
        }
        Returns: number
      }
      read_email_batch: {
        Args: { batch_size: number; queue_name: string; vt: number }
        Returns: {
          message: Json
          msg_id: number
          read_ct: number
        }[]
      }
      validate_discount_code: {
        Args: { _code: string; _order_total: number }
        Returns: {
          discount_type: string
          discount_value: number
          message: string
          valid: boolean
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
      app_role: ["admin", "user"],
    },
  },
} as const
