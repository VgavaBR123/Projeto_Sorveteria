// ========================================
// CONFIGURAÇÃO DO SUPABASE
// ========================================

// Importe a biblioteca do Supabase (adicione no HTML)
// <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>

// Configuração do cliente Supabase
const SUPABASE_URL = 'https://zffupiyankqghcbzaysy.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpmZnVwaXlhbmtxZ2hjYnpheXN5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjAwNzU5MTMsImV4cCI6MjA3NTY1MTkxM30.OFQOVkwRZFxtTH9IZh_aEFKsg1qwobnuWIX_mLHldDc';

const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ========================================
// FUNÇÕES DE PRODUTOS
// ========================================

class SupabaseDataManager {
    // Listar todos os produtos com categoria
    async listarProdutos(filtros = {}) {
        let query = supabase
            .from('vw_produtos_completo')
            .select('*')
            .order('nome');

        // Aplicar filtros
        if (filtros.categoria) {
            query = query.eq('categoria_nome', filtros.categoria);
        }
        if (filtros.status) {
            query = query.eq('status', filtros.status);
        }
        if (filtros.busca) {
            query = query.ilike('nome', `%${filtros.busca}%`);
        }

        const { data, error } = await query;
        
        if (error) {
            console.error('Erro ao listar produtos:', error);
            throw error;
        }
        
        return data;
    }

    // Criar novo produto
    async criarProduto(produto) {
        // Primeiro, obter o ID da categoria pelo nome
        const { data: categoria } = await supabase
            .from('categorias')
            .select('id')
            .eq('nome', produto.categoria)
            .single();

        const { data, error } = await supabase
            .from('produtos')
            .insert({
                nome: produto.nome,
                categoria_id: categoria?.id,
                preco_venda: parseFloat(produto.preco_venda),
                custo_producao: parseFloat(produto.custo_producao),
                unidade_medida: produto.unidade_medida,
                estoque_atual: parseFloat(produto.estoque_atual),
                estoque_minimo: parseFloat(produto.estoque_minimo),
                status: produto.status,
                descricao: produto.descricao
            })
            .select()
            .single();

        if (error) {
            console.error('Erro ao criar produto:', error);
            throw error;
        }

        return data;
    }

    // Atualizar produto
    async atualizarProduto(id, produto) {
        const { data, error } = await supabase
            .from('produtos')
            .update({
                nome: produto.nome,
                preco_venda: parseFloat(produto.preco_venda),
                custo_producao: parseFloat(produto.custo_producao),
                unidade_medida: produto.unidade_medida,
                estoque_atual: parseFloat(produto.estoque_atual),
                estoque_minimo: parseFloat(produto.estoque_minimo),
                status: produto.status,
                descricao: produto.descricao
            })
            .eq('id', id)
            .select()
            .single();

        if (error) {
            console.error('Erro ao atualizar produto:', error);
            throw error;
        }

        return data;
    }

    // Deletar produto
    async deletarProduto(id) {
        const { error } = await supabase
            .from('produtos')
            .delete()
            .eq('id', id);

        if (error) {
            console.error('Erro ao deletar produto:', error);
            throw error;
        }
    }

    // ========================================
    // FUNÇÕES DE VENDAS
    // ========================================

    // Registrar uma venda
    async registrarVenda(venda) {
        // Obter o produto para pegar o preço
        const { data: produto } = await supabase
            .from('produtos')
            .select('preco_venda')
            .eq('id', venda.produto_id)
            .single();

        // Obter forma de pagamento ID
        const { data: formaPagamento } = await supabase
            .from('formas_pagamento')
            .select('id')
            .eq('nome', venda.forma_pagamento)
            .single();

        const valorUnitario = produto.preco_venda;
        const valorTotal = valorUnitario * venda.quantidade;

        const { data, error } = await supabase
            .from('vendas')
            .insert({
                produto_id: venda.produto_id,
                forma_pagamento_id: formaPagamento?.id,
                quantidade: parseFloat(venda.quantidade),
                valor_unitario: valorUnitario,
                valor_total: valorTotal,
                tipo_operacao: venda.tipo_operacao || 'venda',
                observacoes: venda.observacoes
            })
            .select()
            .single();

        if (error) {
            console.error('Erro ao registrar venda:', error);
            throw error;
        }

        return data;
    }

    // Listar vendas
    async listarVendas(filtros = {}) {
        let query = supabase
            .from('vw_vendas_completo')
            .select('*')
            .order('data_hora', { ascending: false });

        // Aplicar filtros
        if (filtros.data_inicio) {
            query = query.gte('data_hora', filtros.data_inicio);
        }
        if (filtros.data_fim) {
            query = query.lte('data_hora', filtros.data_fim);
        }
        if (filtros.forma_pagamento) {
            query = query.eq('forma_pagamento', filtros.forma_pagamento);
        }
        if (filtros.tipo_operacao) {
            query = query.eq('tipo_operacao', filtros.tipo_operacao);
        }

        const { data, error } = await query;

        if (error) {
            console.error('Erro ao listar vendas:', error);
            throw error;
        }

        return data;
    }

    // Deletar venda (restaura o estoque automaticamente)
    async deletarVenda(id) {
        const { error } = await supabase
            .from('vendas')
            .delete()
            .eq('id', id);

        if (error) {
            console.error('Erro ao deletar venda:', error);
            throw error;
        }
    }

    // ========================================
    // FUNÇÕES DE ESTOQUE
    // ========================================

    // Registrar movimentação de estoque manual
    async registrarMovimentacaoEstoque(movimentacao) {
        // Obter estoque atual do produto
        const { data: produto } = await supabase
            .from('produtos')
            .select('estoque_atual')
            .eq('id', movimentacao.produto_id)
            .single();

        const estoqueAnterior = produto.estoque_atual;
        let estoqueNovo;

        if (movimentacao.tipo_movimento === 'entrada') {
            estoqueNovo = estoqueAnterior + parseFloat(movimentacao.quantidade);
        } else {
            estoqueNovo = estoqueAnterior - parseFloat(movimentacao.quantidade);
        }

        // Atualizar estoque do produto
        await supabase
            .from('produtos')
            .update({ estoque_atual: estoqueNovo })
            .eq('id', movimentacao.produto_id);

        // Registrar movimentação
        const { data, error } = await supabase
            .from('movimentacoes_estoque')
            .insert({
                produto_id: movimentacao.produto_id,
                tipo_movimento: movimentacao.tipo_movimento,
                quantidade: parseFloat(movimentacao.quantidade),
                estoque_anterior: estoqueAnterior,
                estoque_novo: estoqueNovo,
                motivo: movimentacao.motivo,
                observacoes: movimentacao.observacoes
            })
            .select()
            .single();

        if (error) {
            console.error('Erro ao registrar movimentação:', error);
            throw error;
        }

        return data;
    }

    // Listar movimentações de estoque
    async listarMovimentacoesEstoque(produtoId = null) {
        let query = supabase
            .from('movimentacoes_estoque')
            .select(`
                *,
                produto:produtos(nome, unidade_medida)
            `)
            .order('data_hora', { ascending: false })
            .limit(100);

        if (produtoId) {
            query = query.eq('produto_id', produtoId);
        }

        const { data, error } = await query;

        if (error) {
            console.error('Erro ao listar movimentações:', error);
            throw error;
        }

        return data;
    }

    // Obter alertas de estoque baixo
    async obterAlertasEstoque() {
        const { data, error } = await supabase
            .from('vw_alertas_estoque')
            .select('*')
            .order('nivel_alerta', { ascending: false });

        if (error) {
            console.error('Erro ao obter alertas:', error);
            throw error;
        }

        return data;
    }

    // ========================================
    // FUNÇÕES DE RELATÓRIOS
    // ========================================

    // Obter estatísticas de vendas
    async obterEstatisticasVendas(dataInicio = null, dataFim = null) {
        const { data, error } = await supabase
            .rpc('obter_estatisticas_vendas', {
                data_inicio: dataInicio,
                data_fim: dataFim
            });

        if (error) {
            console.error('Erro ao obter estatísticas:', error);
            throw error;
        }

        return data[0]; // Retorna o primeiro objeto
    }

    // Obter vendas por forma de pagamento
    async obterVendasPorFormaPagamento(dataInicio = null, dataFim = null) {
        const { data, error } = await supabase
            .rpc('obter_vendas_por_forma_pagamento', {
                data_inicio: dataInicio,
                data_fim: dataFim
            });

        if (error) {
            console.error('Erro ao obter vendas por forma de pagamento:', error);
            throw error;
        }

        return data;
    }

    // Obter produtos mais vendidos
    async obterProdutosMaisVendidos(limite = 10) {
        const { data, error } = await supabase
            .from('vw_produtos_mais_vendidos')
            .select('*')
            .limit(limite);

        if (error) {
            console.error('Erro ao obter produtos mais vendidos:', error);
            throw error;
        }

        return data;
    }

    // Obter resumo de vendas diário
    async obterResumoVendasDiario(limite = 30) {
        const { data, error } = await supabase
            .from('vw_resumo_vendas_diario')
            .select('*')
            .limit(limite);

        if (error) {
            console.error('Erro ao obter resumo diário:', error);
            throw error;
        }

        return data;
    }

    // ========================================
    // FUNÇÕES AUXILIARES
    // ========================================

    // Listar todas as categorias
    async listarCategorias() {
        const { data, error } = await supabase
            .from('categorias')
            .select('*')
            .order('nome');

        if (error) {
            console.error('Erro ao listar categorias:', error);
            throw error;
        }

        return data;
    }

    // Listar formas de pagamento
    async listarFormasPagamento() {
        const { data, error } = await supabase
            .from('formas_pagamento')
            .select('*')
            .eq('ativo', true)
            .order('nome');

        if (error) {
            console.error('Erro ao listar formas de pagamento:', error);
            throw error;
        }

        return data;
    }
}

// ========================================
// EXEMPLO DE USO
// ========================================

// Criar instância do gerenciador
const dataManager = new SupabaseDataManager();

// Exemplo: Listar produtos
async function exemploListarProdutos() {
    try {
        const produtos = await dataManager.listarProdutos({
            status: 'ativo',
            busca: 'picolé'
        });
        console.log('Produtos:', produtos);
    } catch (error) {
        console.error('Erro:', error.message);
    }
}

// Exemplo: Registrar venda
async function exemploRegistrarVenda() {
    try {
        const venda = await dataManager.registrarVenda({
            produto_id: 'uuid-do-produto',
            quantidade: 2,
            forma_pagamento: 'PIX',
            tipo_operacao: 'venda',
            observacoes: 'Cliente satisfeito'
        });
        console.log('Venda registrada:', venda);
    } catch (error) {
        console.error('Erro:', error.message);
    }
}

// Exemplo: Obter estatísticas
async function exemploEstatisticas() {
    try {
        const hoje = new Date().toISOString().split('T')[0];
        const stats = await dataManager.obterEstatisticasVendas(hoje, hoje);
        console.log('Estatísticas do dia:', stats);
    } catch (error) {
        console.error('Erro:', error.message);
    }
}

// Exportar para uso global
if (typeof window !== 'undefined') {
    window.SupabaseDataManager = SupabaseDataManager;
    window.dataManager = dataManager;
}

