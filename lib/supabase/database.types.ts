export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      budgets: {
        Row: {
          id: string
          user_id: string
          category: Database["public"]["Enums"]["expense_category"]
          monthly_limit: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          category: Database["public"]["Enums"]["expense_category"]
          monthly_limit: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          category?: Database["public"]["Enums"]["expense_category"]
          monthly_limit?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      expenses: {
        Row: {
          type: "expense" | "income"
          amount: number
          category: Database["public"]["Enums"]["expense_category"]
          created_at: string
          date: string
          description: string
          id: string
          is_recurring: boolean | null
          updated_at: string
          user_id: string
        }
        Insert: {
          type: "expense" | "income"
          amount: number
          category?: Database["public"]["Enums"]["expense_category"]
          created_at?: string
          date?: string
          description: string
          id?: string
          is_recurring?: boolean | null
          updated_at?: string
          user_id: string
        }
        Update: {
          type?: "expense" | "income"
          amount?: number
          category?: Database["public"]["Enums"]["expense_category"]
          created_at?: string
          date?: string
          description?: string
          id?: string
          is_recurring?: boolean | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      expense_category:
        | "food"
        | "transport"
        | "bills"
        | "shopping"
        | "entertainment"
        | "health"
        | "other"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

// Convenience type aliases
export type ExpenseRow = Database["public"]["Tables"]["expenses"]["Row"]
export type ExpenseInsert = Database["public"]["Tables"]["expenses"]["Insert"]
export type ExpenseCategory = Database["public"]["Enums"]["expense_category"]
export type BudgetRow = Database["public"]["Tables"]["budgets"]["Row"]
