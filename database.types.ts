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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      categorias: {
        Row: {
          created_at: string
          descricao: string | null
          icone: string | null
          id: string
          nome: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          descricao?: string | null
          icone?: string | null
          id?: string
          nome: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          descricao?: string | null
          icone?: string | null
          id?: string
          nome?: string
          updated_at?: string
        }
        Relationships: []
      }
      formas_pagamento: {
        Row: {
          ativo: boolean | null
          created_at: string
          descricao: string | null
          icone: string | null
          id: string
          nome: string
          updated_at: string
        }
        Insert: {
          ativo?: boolean | null
          created_at?: string
          descricao?: string | null
          icone?: string | null
          id?: string
          nome: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean | null
          created_at?: string
          descricao?: string | null
          icone?: string | null
          id?: string
          nome?: string
          updated_at?: string
        }
        Relationships: []
      }
      movimentacoes_estoque: {
        Row: {
          created_at: string
          data_hora: string
          estoque_anterior: number
          estoque_novo: number
          id: string
          motivo: string
          observacoes: string | null
          produto_id: string
          quantidade: number
          tipo_movimento: string
          usuario: string | null
        }
        Insert: {
          created_at?: string
          data_hora?: string
          estoque_anterior: number
          estoque_novo: number
          id?: string
          motivo: string
          observacoes?: string | null
          produto_id: string
          quantidade: number
          tipo_movimento: string
          usuario?: string | null
        }
        Update: {
          created_at?: string
          data_hora?: string
          estoque_anterior?: number
          estoque_novo?: number
          id?: string
          motivo?: string
          observacoes?: string | null
          produto_id?: string
          quantidade?: number
          tipo_movimento?: string
          usuario?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "movimentacoes_estoque_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          }
        ]
      }
      produtos: {
        Row: {
          categoria_id: string | null
          codigo_barras: string | null
          created_at: string
          custo_producao: number
          descricao: string | null
          estoque_atual: number
          estoque_minimo: number
          id: string
          imagem_url: string | null
          nome: string
          preco_venda: number
          status: string
          unidade_medida: string
          updated_at: string
        }
        Insert: {
          categoria_id?: string | null
          codigo_barras?: string | null
          created_at?: string
          custo_producao: number
          descricao?: string | null
          estoque_atual?: number
          estoque_minimo?: number
          id?: string
          imagem_url?: string | null
          nome: string
          preco_venda: number
          status?: string
          unidade_medida: string
          updated_at?: string
        }
        Update: {
          categoria_id?: string | null
          codigo_barras?: string | null
          created_at?: string
          custo_producao?: number
          descricao?: string | null
          estoque_atual?: number
          estoque_minimo?: number
          id?: string
          imagem_url?: string | null
          nome?: string
          preco_venda?: number
          status?: string
          unidade_medida?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "produtos_categoria_id_fkey"
            columns: ["categoria_id"]
            isOneToOne: false
            referencedRelation: "categorias"
            referencedColumns: ["id"]
          }
        ]
      }
      vendas: {
        Row: {
          created_at: string
          data_hora: string
          forma_pagamento_id: string | null
          id: string
          observacoes: string | null
          produto_id: string
          quantidade: number
          tipo_operacao: string
          updated_at: string
          valor_total: number
          valor_unitario: number
        }
        Insert: {
          created_at?: string
          data_hora?: string
          forma_pagamento_id?: string | null
          id?: string
          observacoes?: string | null
          produto_id: string
          quantidade: number
          tipo_operacao?: string
          updated_at?: string
          valor_total: number
          valor_unitario: number
        }
        Update: {
          created_at?: string
          data_hora?: string
          forma_pagamento_id?: string | null
          id?: string
          observacoes?: string | null
          produto_id?: string
          quantidade?: number
          tipo_operacao?: string
          updated_at?: string
          valor_total?: number
          valor_unitario?: number
        }
        Relationships: [
          {
            foreignKeyName: "vendas_forma_pagamento_id_fkey"
            columns: ["forma_pagamento_id"]
            isOneToOne: false
            referencedRelation: "formas_pagamento"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vendas_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          }
        ]
      }
    }
    Views: {
      vw_alertas_estoque: {
        Row: {
          categoria_nome: string | null
          estoque_atual: number | null
          estoque_minimo: number | null
          id: string | null
          nivel_alerta: string | null
          preco_venda: number | null
          produto_nome: string | null
          quantidade_repor: number | null
        }
        Relationships: []
      }
      vw_produtos_completo: {
        Row: {
          categoria_id: string | null
          categoria_nome: string | null
          codigo_barras: string | null
          created_at: string | null
          custo_producao: number | null
          descricao: string | null
          estoque_atual: number | null
          estoque_minimo: number | null
          id: string | null
          imagem_url: string | null
          margem_lucro: number | null
          nome: string | null
          percentual_lucro: number | null
          preco_venda: number | null
          status: string | null
          status_estoque: string | null
          unidade_medida: string | null
          updated_at: string | null
        }
        Relationships: []
      }
      vw_produtos_mais_vendidos: {
        Row: {
          categoria_nome: string | null
          id: string | null
          lucro_total: number | null
          produto_nome: string | null
          quantidade_vendida: number | null
          receita_total: number | null
          total_vendas: number | null
          valor_medio: number | null
        }
        Relationships: []
      }
      vw_resumo_vendas_diario: {
        Row: {
          data: string | null
          lucro_total: number | null
          quantidade_total: number | null
          receita_total: number | null
          ticket_medio: number | null
          total_vendas: number | null
        }
        Relationships: []
      }
      vw_vendas_completo: {
        Row: {
          categoria_nome: string | null
          created_at: string | null
          custo_producao: number | null
          custo_total: number | null
          data_hora: string | null
          forma_pagamento: string | null
          id: string | null
          lucro: number | null
          observacoes: string | null
          produto_id: string | null
          produto_nome: string | null
          quantidade: number | null
          tipo_operacao: string | null
          valor_total: number | null
          valor_unitario: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      obter_estatisticas_vendas: {
        Args: { data_fim?: string; data_inicio?: string }
        Returns: {
          custo_total: number
          lucro_total: number
          produtos_vendidos: number
          receita_total: number
          ticket_medio: number
          total_vendas: number
        }[]
      }
      obter_vendas_por_forma_pagamento: {
        Args: { data_fim?: string; data_inicio?: string }
        Returns: {
          forma_pagamento: string
          total_vendas: number
          valor_total: number
        }[]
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

