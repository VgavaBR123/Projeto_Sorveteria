// Sistema de Administração - Sorveteria
// Versão 2.0 - Integrado com Supabase
// NOTA: Este arquivo substitui o script.js quando usar Supabase

class SorveteriaAdmin {
    constructor() {
        this.currentSection = 'dashboard';
        this.currentTheme = localStorage.getItem('theme') || 'light';
        this.itemsPerPage = 10;
        this.currentPage = 1;
        this.sortColumn = '';
        this.sortDirection = 'asc';
        
        // Não inicializar dados - vêm do Supabase
        
        // Inicializar aplicação
        this.init();
    }

    // Inicialização
    init() {
        this.setupEventListeners();
        this.applyTheme();
        this.loadDashboard();
        this.showSection('dashboard');
    }

    // Event Listeners
    setupEventListeners() {
        // Navegação
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = link.dataset.section;
                this.showSection(section);
            });
        });

        // Toggle sidebar (mobile)
        const sidebarToggle = document.getElementById('sidebarToggle');
        if (sidebarToggle) {
            sidebarToggle.addEventListener('click', () => {
                document.getElementById('sidebar').classList.toggle('open');
            });
        }

        // Theme toggle
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                this.toggleTheme();
            });
        }

        // Modals
        this.setupModalListeners();

        // Forms
        this.setupFormListeners();

        // Filtros e busca
        this.setupFilterListeners();

        // Configurações
        this.setupSettingsListeners();
    }

    setupModalListeners() {
        // Product Modal
        const addProductBtn = document.getElementById('addProductBtn');
        const productModal = document.getElementById('productModal');
        const closeProductModal = document.getElementById('closeProductModal');
        const cancelProductBtn = document.getElementById('cancelProductBtn');

        if (addProductBtn) {
            addProductBtn.addEventListener('click', () => {
                this.openProductModal();
            });
        }

        if (closeProductModal) {
            closeProductModal.addEventListener('click', () => {
                this.closeModal('productModal');
            });
        }

        if (cancelProductBtn) {
            cancelProductBtn.addEventListener('click', () => {
                this.closeModal('productModal');
            });
        }

        // Sale Modal
        const addSaleBtn = document.getElementById('addSaleBtn');
        const closeSaleModal = document.getElementById('closeSaleModal');
        const cancelSaleBtn = document.getElementById('cancelSaleBtn');

        if (addSaleBtn) {
            addSaleBtn.addEventListener('click', () => {
                this.openSaleModal();
            });
        }

        if (closeSaleModal) {
            closeSaleModal.addEventListener('click', () => {
                this.closeModal('saleModal');
            });
        }

        if (cancelSaleBtn) {
            cancelSaleBtn.addEventListener('click', () => {
                this.closeModal('saleModal');
            });
        }

        // Stock Modal
        const addStockBtn = document.getElementById('addStockBtn');
        const closeStockModal = document.getElementById('closeStockModal');
        const cancelStockBtn = document.getElementById('cancelStockBtn');

        if (addStockBtn) {
            addStockBtn.addEventListener('click', () => {
                this.openStockModal();
            });
        }

        if (closeStockModal) {
            closeStockModal.addEventListener('click', () => {
                this.closeModal('stockModal');
            });
        }

        if (cancelStockBtn) {
            cancelStockBtn.addEventListener('click', () => {
                this.closeModal('stockModal');
            });
        }

        // Close modals on backdrop click
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.remove('active');
                }
            });
        });
    }

    setupFormListeners() {
        // Product Form
        const productForm = document.getElementById('productForm');
        if (productForm) {
            productForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveProduct();
            });
        }

        // Sale Form
        const saleForm = document.getElementById('saleForm');
        if (saleForm) {
            saleForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveSale();
            });

            // Calculate total on quantity/product change
            const saleProduct = document.getElementById('saleProduct');
            const saleQuantity = document.getElementById('saleQuantity');
            
            if (saleProduct && saleQuantity) {
                saleProduct.addEventListener('change', () => this.calculateSaleTotal());
                saleQuantity.addEventListener('input', () => this.calculateSaleTotal());
            }
        }

        // Stock Form
        const stockForm = document.getElementById('stockForm');
        if (stockForm) {
            stockForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveStock();
            });
        }
    }

    setupFilterListeners() {
        // Product filters
        const productSearch = document.getElementById('productSearch');
        const categoryFilter = document.getElementById('categoryFilter');
        const statusFilter = document.getElementById('statusFilter');

        if (productSearch) {
            productSearch.addEventListener('input', () => this.loadProducts());
        }
        if (categoryFilter) {
            categoryFilter.addEventListener('change', () => this.loadProducts());
        }
        if (statusFilter) {
            statusFilter.addEventListener('change', () => this.loadProducts());
        }

        // Sales filters
        const salesSearch = document.getElementById('salesSearch');
        const dateFilter = document.getElementById('dateFilter');
        const paymentFilter = document.getElementById('paymentFilter');

        if (salesSearch) {
            salesSearch.addEventListener('input', () => this.loadSales());
        }
        if (dateFilter) {
            dateFilter.addEventListener('change', () => this.loadSales());
        }
        if (paymentFilter) {
            paymentFilter.addEventListener('change', () => this.loadSales());
        }

        // Dashboard period
        const dashboardPeriod = document.getElementById('dashboardPeriod');
        if (dashboardPeriod) {
            dashboardPeriod.addEventListener('change', () => this.loadDashboard());
        }

        // Financial period
        const financialPeriod = document.getElementById('financialPeriod');
        if (financialPeriod) {
            financialPeriod.addEventListener('change', () => this.loadFinancial());
        }
    }

    setupSettingsListeners() {
        // Backup
        const backupBtn = document.getElementById('backupBtn');
        if (backupBtn) {
            backupBtn.addEventListener('click', () => this.exportData());
        }

        // Restore
        const restoreBtn = document.getElementById('restoreBtn');
        const restoreFile = document.getElementById('restoreFile');
        
        if (restoreBtn) {
            restoreBtn.addEventListener('click', () => {
                restoreFile.click();
            });
        }

        if (restoreFile) {
            restoreFile.addEventListener('change', (e) => {
                this.importData(e.target.files[0]);
            });
        }

        // Dark mode toggle
        const darkModeToggle = document.getElementById('darkModeToggle');
        if (darkModeToggle) {
            darkModeToggle.checked = this.currentTheme === 'dark';
            darkModeToggle.addEventListener('change', () => {
                this.toggleTheme();
            });
        }
    }

    // Utility Functions
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    formatCurrency(value) {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(value || 0);
    }

    formatDate(date) {
        return new Intl.DateTimeFormat('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(new Date(date));
    }

    formatDateOnly(date) {
        return new Intl.DateTimeFormat('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        }).format(new Date(date));
    }

    showToast(message, type = 'info', title = '') {
        const toastContainer = document.getElementById('toastContainer');
        if (!toastContainer) return;

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icons = {
            success: 'fas fa-check-circle',
            error: 'fas fa-exclamation-circle',
            warning: 'fas fa-exclamation-triangle',
            info: 'fas fa-info-circle'
        };

        toast.innerHTML = `
            <i class="toast-icon ${icons[type]}"></i>
            <div class="toast-content">
                ${title ? `<div class="toast-title">${title}</div>` : ''}
                <div class="toast-message">${message}</div>
            </div>
            <button class="toast-close">
                <i class="fas fa-times"></i>
            </button>
        `;

        toastContainer.appendChild(toast);

        // Close button
        toast.querySelector('.toast-close').addEventListener('click', () => {
            toast.remove();
        });

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (toast.parentNode) {
                toast.remove();
            }
        }, 5000);
    }

    // Mapeamento de categorias (HTML -> Supabase)
    mapCategoryToSupabase(category) {
        const mapping = {
            'picole': 'Picolé',
            'massa': 'Sorvete de Massa',
            'casquinha': 'Casquinha',
            'acai': 'Açaí',
            'outros': 'Outros'
        };
        return mapping[category] || category;
    }

    // Mapeamento de categorias (Supabase -> HTML)
    mapCategoryFromSupabase(category) {
        const mapping = {
            'Picolé': 'picole',
            'Sorvete de Massa': 'massa',
            'Casquinha': 'casquinha',
            'Açaí': 'acai',
            'Outros': 'outros'
        };
        return mapping[category] || 'outros';
    }

    // Navigation
    showSection(sectionId) {
        // Update navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`[data-section="${sectionId}"]`).parentElement.classList.add('active');

        // Update content
        document.querySelectorAll('.content-section').forEach(section => {
            section.classList.remove('active');
        });
        document.getElementById(sectionId).classList.add('active');

        this.currentSection = sectionId;

        // Load section data
        switch (sectionId) {
            case 'dashboard':
                this.loadDashboard();
                break;
            case 'produtos':
                this.loadProducts();
                break;
            case 'vendas':
                this.loadSales();
                break;
            case 'estoque':
                this.loadStock();
                break;
            case 'financeiro':
                this.loadFinancial();
                break;
            case 'relatorios':
                this.loadReports();
                break;
        }

        // Close sidebar on mobile
        if (window.innerWidth <= 1024) {
            document.getElementById('sidebar').classList.remove('open');
        }
    }

    // Theme
    toggleTheme() {
        this.currentTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.applyTheme();
        localStorage.setItem('theme', this.currentTheme);
    }

    applyTheme() {
        document.documentElement.setAttribute('data-theme', this.currentTheme);
        const themeIcon = document.querySelector('#themeToggle i');
        if (themeIcon) {
            themeIcon.className = this.currentTheme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
        }
    }

    // Dashboard - INTEGRADO COM SUPABASE
    async loadDashboard() {
        try {
            const period = document.getElementById('dashboardPeriod')?.value || 'mes';
            
            // Calcular datas baseado no período
            const dates = this.getPeriodDates(period);
            
            // Obter estatísticas do Supabase
            const stats = await dataManager.obterEstatisticasVendas(dates.inicio, dates.fim);
            const alertas = await dataManager.obterAlertasEstoque();
            const maisVendidos = await dataManager.obterProdutosMaisVendidos(5);
            
            // Atualizar cards
            this.updateElement('totalRevenue', this.formatCurrency(stats.receita_total));
            this.updateElement('totalSales', stats.total_vendas.toString());
            this.updateElement('totalProfit', this.formatCurrency(stats.lucro_total));
            this.updateElement('lowStockCount', alertas.length.toString());

            // Carregar gráficos
            await this.loadSupabaseCharts(dates.inicio, dates.fim);
            await this.loadRecentActivities();
            
        } catch (error) {
            console.error('Erro ao carregar dashboard:', error);
            this.showToast('Erro ao carregar dados do dashboard', 'error');
        }
    }

    getPeriodDates(period) {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        let inicio, fim;

        switch (period) {
            case 'hoje':
                inicio = today.toISOString();
                fim = new Date().toISOString();
                break;
            case 'semana':
                const weekStart = new Date(today);
                weekStart.setDate(today.getDate() - today.getDay());
                inicio = weekStart.toISOString();
                fim = new Date().toISOString();
                break;
            case 'mes':
                const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
                inicio = monthStart.toISOString();
                fim = new Date().toISOString();
                break;
            case 'ano':
                const yearStart = new Date(today.getFullYear(), 0, 1);
                inicio = yearStart.toISOString();
                fim = new Date().toISOString();
                break;
            default:
                inicio = null;
                fim = null;
        }

        return { inicio, fim };
    }

    async loadSupabaseCharts(dataInicio, dataFim) {
        try {
            // Obter vendas do período
            const vendas = await dataManager.listarVendas({
                data_inicio: dataInicio,
                data_fim: dataFim
            });

            // Gráfico de vendas por data
            this.loadSalesChartFromSupabase(vendas);
            
            // Gráfico de produtos mais vendidos
            const maisVendidos = await dataManager.obterProdutosMaisVendidos(5);
            this.loadProductsChartFromSupabase(maisVendidos);
            
        } catch (error) {
            console.error('Erro ao carregar gráficos:', error);
        }
    }

    loadSalesChartFromSupabase(vendas) {
        const ctx = document.getElementById('salesChart');
        if (!ctx) return;

        // Agrupar vendas por data
        const salesByDate = {};
        vendas.forEach(venda => {
            const date = this.formatDateOnly(venda.data_hora);
            salesByDate[date] = (salesByDate[date] || 0) + parseFloat(venda.valor_total || 0);
        });

        const labels = Object.keys(salesByDate).sort();
        const data = labels.map(label => salesByDate[label]);

        if (this.salesChart) {
            this.salesChart.destroy();
        }

        this.salesChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Vendas (R$)',
                    data: data,
                    borderColor: '#ff6b9d',
                    backgroundColor: 'rgba(255, 107, 157, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return 'R$ ' + value.toFixed(2);
                            }
                        }
                    }
                }
            }
        });
    }

    loadProductsChartFromSupabase(maisVendidos) {
        const ctx = document.getElementById('productsChart');
        if (!ctx) return;

        const labels = maisVendidos.map(p => p.produto_nome);
        const data = maisVendidos.map(p => parseFloat(p.quantidade_vendida || 0));

        if (this.productsChart) {
            this.productsChart.destroy();
        }

        this.productsChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: [
                        '#ff6b9d',
                        '#4ecdc4',
                        '#ffe66d',
                        '#ff8a80',
                        '#81c784'
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    async loadRecentActivities() {
        try {
            const vendas = await dataManager.listarVendas();
            const movimentacoes = await dataManager.listarMovimentacoesEstoque();
            
            const activities = [];
            
            // Últimas 5 vendas
            vendas.slice(-5).reverse().forEach(venda => {
                activities.push({
                    type: 'sale',
                    title: `Venda: ${venda.produto_nome}`,
                    time: venda.data_hora,
                    icon: 'sale'
                });
            });

            // Últimas 3 movimentações
            movimentacoes.slice(-3).reverse().forEach(mov => {
                activities.push({
                    type: 'stock',
                    title: `Estoque: ${mov.tipo_movimento} - ${mov.produto?.nome || 'Produto'}`,
                    time: mov.data_hora,
                    icon: 'stock'
                });
            });

            // Ordenar por data
            activities.sort((a, b) => new Date(b.time) - new Date(a.time));

            const container = document.getElementById('recentActivities');
            if (!container) return;

            if (activities.length === 0) {
                container.innerHTML = '<p style="padding: 20px; text-align: center; color: #888;">Nenhuma atividade recente</p>';
                return;
            }

            container.innerHTML = activities.slice(0, 8).map(activity => `
                <div class="activity-item">
                    <div class="activity-icon ${activity.icon}">
                        <i class="fas ${activity.icon === 'sale' ? 'fa-shopping-cart' : 'fa-boxes'}"></i>
                    </div>
                    <div class="activity-content">
                        <div class="activity-title">${activity.title}</div>
                        <div class="activity-time">${this.formatDate(activity.time)}</div>
                    </div>
                </div>
            `).join('');
            
        } catch (error) {
            console.error('Erro ao carregar atividades:', error);
        }
    }

    // Products - INTEGRADO COM SUPABASE
    async loadProducts() {
        try {
            const search = document.getElementById('productSearch')?.value || '';
            const categoryFilter = document.getElementById('categoryFilter')?.value || '';
            const statusFilter = document.getElementById('statusFilter')?.value || '';

            // Mapear categoria do HTML para formato Supabase
            const categoriaSup = categoryFilter ? this.mapCategoryToSupabase(categoryFilter) : '';

            const produtos = await dataManager.listarProdutos({
                busca: search,
                categoria: categoriaSup,
                status: statusFilter
            });

            this.renderProductsTable(produtos);
            this.setupTableSorting('productsTable');
            
        } catch (error) {
            console.error('Erro ao carregar produtos:', error);
            this.showToast('Erro ao carregar produtos', 'error');
        }
    }

    renderProductsTable(produtos) {
        const tbody = document.getElementById('productsTableBody');
        if (!tbody) return;

        if (produtos.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 40px;">Nenhum produto encontrado</td></tr>';
            return;
        }

        tbody.innerHTML = produtos.map(produto => {
            const stockStatus = produto.status_estoque === 'estoque_baixo' || produto.status_estoque === 'sem_estoque' ? 'low-stock' : 'ok-stock';
            const stockStatusText = produto.estoque_atual <= produto.estoque_minimo ? 'Baixo' : 'OK';
            
            return `
                <tr>
                    <td>${produto.nome}</td>
                    <td>${produto.categoria_nome || 'Sem categoria'}</td>
                    <td>${this.formatCurrency(produto.preco_venda)}</td>
                    <td>
                        <span class="status-badge ${stockStatus}">
                            ${produto.estoque_atual} ${produto.unidade_medida} (${stockStatusText})
                        </span>
                    </td>
                    <td>
                        <span class="status-badge ${produto.status === 'ativo' ? 'active' : 'inactive'}">
                            ${produto.status === 'ativo' ? 'Ativo' : 'Inativo'}
                        </span>
                    </td>
                    <td>
                        <div class="actions">
                            <button class="action-btn edit" onclick="app.editProduct('${produto.id}')" title="Editar">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="action-btn delete" onclick="app.deleteProduct('${produto.id}')" title="Excluir">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    }

    getCategoryName(category) {
        return category; // Supabase já retorna o nome formatado
    }

    async openProductModal(productId = null) {
        const modal = document.getElementById('productModal');
        const title = document.getElementById('productModalTitle');
        const form = document.getElementById('productForm');
        
        if (productId) {
            try {
                const produtos = await dataManager.listarProdutos();
                const produto = produtos.find(p => p.id === productId);
                
                if (produto) {
                    title.textContent = 'Editar Produto';
                    this.fillProductForm(produto);
                }
            } catch (error) {
                console.error('Erro ao carregar produto:', error);
                this.showToast('Erro ao carregar produto', 'error');
                return;
            }
        } else {
            title.textContent = 'Novo Produto';
            form.reset();
        }
        
        form.dataset.productId = productId || '';
        modal.classList.add('active');
    }

    fillProductForm(produto) {
        document.getElementById('productName').value = produto.nome;
        document.getElementById('productCategory').value = this.mapCategoryFromSupabase(produto.categoria_nome);
        document.getElementById('productPrice').value = produto.preco_venda;
        document.getElementById('productCost').value = produto.custo_producao;
        document.getElementById('productUnit').value = produto.unidade_medida;
        document.getElementById('productStock').value = produto.estoque_atual;
        document.getElementById('productMinStock').value = produto.estoque_minimo;
        document.getElementById('productStatus').value = produto.status;
    }

    async saveProduct() {
        const form = document.getElementById('productForm');
        const productId = form.dataset.productId;
        
        const produtoData = {
            nome: document.getElementById('productName').value,
            categoria: this.mapCategoryToSupabase(document.getElementById('productCategory').value),
            preco_venda: parseFloat(document.getElementById('productPrice').value),
            custo_producao: parseFloat(document.getElementById('productCost').value),
            unidade_medida: document.getElementById('productUnit').value,
            estoque_atual: parseFloat(document.getElementById('productStock').value),
            estoque_minimo: parseFloat(document.getElementById('productMinStock').value),
            status: document.getElementById('productStatus').value
        };

        // Validações
        if (!produtoData.nome || !produtoData.categoria || produtoData.preco_venda <= 0 || produtoData.custo_producao <= 0) {
            this.showToast('Por favor, preencha todos os campos obrigatórios', 'error');
            return;
        }

        try {
            if (productId) {
                await dataManager.atualizarProduto(productId, produtoData);
                this.showToast('Produto atualizado com sucesso!', 'success');
            } else {
                await dataManager.criarProduto(produtoData);
                this.showToast('Produto cadastrado com sucesso!', 'success');
            }
            
            this.closeModal('productModal');
            this.loadProducts();
            
        } catch (error) {
            console.error('Erro ao salvar produto:', error);
            this.showToast(error.message || 'Erro ao salvar produto', 'error');
        }
    }

    editProduct(productId) {
        this.openProductModal(productId);
    }

    async deleteProduct(productId) {
        this.showConfirmDialog(
            'Excluir Produto',
            'Tem certeza que deseja excluir este produto? Esta ação não pode ser desfeita.',
            async () => {
                try {
                    await dataManager.deletarProduto(productId);
                    this.showToast('Produto excluído com sucesso!', 'success');
                    this.loadProducts();
                } catch (error) {
                    console.error('Erro ao excluir produto:', error);
                    this.showToast(error.message || 'Erro ao excluir produto', 'error');
                }
            }
        );
    }

    // Sales - INTEGRADO COM SUPABASE
    async loadSales() {
        try {
            const search = document.getElementById('salesSearch')?.value || '';
            const dateFilter = document.getElementById('dateFilter')?.value || '';
            const paymentFilter = document.getElementById('paymentFilter')?.value || '';

            // Mapear forma de pagamento
            const formaPagamentoMap = {
                'dinheiro': 'Dinheiro',
                'cartao': 'Cartão',
                'pix': 'PIX'
            };

            const vendas = await dataManager.listarVendas({
                data_inicio: dateFilter ? dateFilter : null,
                data_fim: dateFilter ? dateFilter : null,
                forma_pagamento: paymentFilter ? formaPagamentoMap[paymentFilter] : null
            });

            // Filtrar por busca se necessário
            let filteredVendas = vendas;
            if (search) {
                filteredVendas = vendas.filter(v => 
                    v.produto_nome && v.produto_nome.toLowerCase().includes(search.toLowerCase())
                );
            }

            this.renderSalesTable(filteredVendas);
            
        } catch (error) {
            console.error('Erro ao carregar vendas:', error);
            this.showToast('Erro ao carregar vendas', 'error');
        }
    }

    renderSalesTable(vendas) {
        const tbody = document.getElementById('salesTableBody');
        if (!tbody) return;

        if (vendas.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 40px;">Nenhuma venda encontrada</td></tr>';
            return;
        }

        tbody.innerHTML = vendas.map(venda => {
            return `
                <tr>
                    <td>${this.formatDate(venda.data_hora)}</td>
                    <td>${venda.produto_nome || 'Produto não encontrado'}</td>
                    <td>${venda.quantidade} ${venda.unidade_medida || ''}</td>
                    <td>${this.formatCurrency(venda.valor_total)}</td>
                    <td>${venda.forma_pagamento || '-'}</td>
                    <td>
                        <div class="actions">
                            <button class="action-btn delete" onclick="app.deleteSale('${venda.id}')" title="Excluir">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    }

    async openSaleModal() {
        const modal = document.getElementById('saleModal');
        const form = document.getElementById('saleForm');
        const productSelect = document.getElementById('saleProduct');
        
        try {
            // Carregar produtos ativos do Supabase
            const produtos = await dataManager.listarProdutos({ status: 'ativo' });
            
            productSelect.innerHTML = '<option value="">Selecione um produto...</option>' +
                produtos.map(p => `<option value="${p.id}" data-preco="${p.preco_venda}">${p.nome} (${p.estoque_atual} ${p.unidade_medida})</option>`).join('');
            
            form.reset();
            this.calculateSaleTotal();
            modal.classList.add('active');
            
        } catch (error) {
            console.error('Erro ao carregar produtos:', error);
            this.showToast('Erro ao carregar produtos', 'error');
        }
    }

    async calculateSaleTotal() {
        const productSelect = document.getElementById('saleProduct');
        const productId = productSelect.value;
        const quantity = parseFloat(document.getElementById('saleQuantity').value) || 0;
        const totalDisplay = document.getElementById('saleTotal');
        
        if (productId && quantity > 0) {
            // Pegar preço do option selecionado
            const selectedOption = productSelect.options[productSelect.selectedIndex];
            const preco = parseFloat(selectedOption.dataset.preco || 0);
            
            const total = preco * quantity;
            totalDisplay.textContent = this.formatCurrency(total);
        } else {
            totalDisplay.textContent = 'R$ 0,00';
        }
    }

    async saveSale() {
        const productId = document.getElementById('saleProduct').value;
        const quantity = parseFloat(document.getElementById('saleQuantity').value);
        const type = document.getElementById('saleType').value;
        const payment = document.getElementById('salePayment').value;
        const notes = document.getElementById('saleNotes').value;
        
        if (!productId || !quantity || quantity <= 0 || !type || !payment) {
            this.showToast('Por favor, preencha todos os campos obrigatórios', 'error');
            return;
        }

        // Mapear forma de pagamento
        const formaPagamentoMap = {
            'dinheiro': 'Dinheiro',
            'cartao': 'Cartão',
            'pix': 'PIX'
        };

        try {
            await dataManager.registrarVenda({
                produto_id: productId,
                quantidade: quantity,
                forma_pagamento: formaPagamentoMap[payment],
                tipo_operacao: type,
                observacoes: notes
            });

            this.showToast('Venda registrada com sucesso!', 'success');
            this.closeModal('saleModal');
            this.loadSales();
            this.loadDashboard(); // Atualizar dashboard também
            
            // Verificar estoque baixo
            const alertas = await dataManager.obterAlertasEstoque();
            const produtoAlert = alertas.find(a => a.id === productId);
            if (produtoAlert) {
                this.showToast(`Atenção: Estoque baixo para ${produtoAlert.produto_nome}`, 'warning');
            }
            
        } catch (error) {
            console.error('Erro ao registrar venda:', error);
            this.showToast(error.message || 'Erro ao registrar venda', 'error');
        }
    }

    async deleteSale(saleId) {
        this.showConfirmDialog(
            'Excluir Venda',
            'Tem certeza que deseja excluir esta venda? O estoque será restaurado.',
            async () => {
                try {
                    await dataManager.deletarVenda(saleId);
                    this.showToast('Venda excluída com sucesso!', 'success');
                    this.loadSales();
                    this.loadDashboard(); // Atualizar dashboard também
                } catch (error) {
                    console.error('Erro ao excluir venda:', error);
                    this.showToast(error.message || 'Erro ao excluir venda', 'error');
                }
            }
        );
    }

    // Stock - INTEGRADO COM SUPABASE
    async loadStock() {
        try {
            const produtos = await dataManager.listarProdutos();
            this.renderStockTable(produtos);
            await this.renderStockAlerts();
            await this.loadStockMovements();
        } catch (error) {
            console.error('Erro ao carregar estoque:', error);
            this.showToast('Erro ao carregar estoque', 'error');
        }
    }

    renderStockTable(produtos) {
        const tbody = document.getElementById('stockTableBody');
        if (!tbody) return;

        tbody.innerHTML = produtos.map(produto => {
            const stockStatus = produto.estoque_atual <= produto.estoque_minimo ? 'low-stock' : 'ok-stock';
            const stockStatusText = produto.estoque_atual <= produto.estoque_minimo ? 'Baixo' : 'OK';
            
            return `
                <tr>
                    <td>${produto.nome}</td>
                    <td>${produto.estoque_atual}</td>
                    <td>${produto.estoque_minimo}</td>
                    <td>${produto.unidade_medida}</td>
                    <td>
                        <span class="status-badge ${stockStatus}">
                            ${stockStatusText}
                        </span>
                    </td>
                    <td>
                        <div class="actions">
                            <button class="action-btn edit" onclick="app.openStockModal('${produto.id}')" title="Ajustar Estoque">
                                <i class="fas fa-edit"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    }

    async renderStockAlerts() {
        const alertsContainer = document.getElementById('stockAlerts');
        if (!alertsContainer) return;

        try {
            const alertas = await dataManager.obterAlertasEstoque();

            if (alertas.length === 0) {
                alertsContainer.innerHTML = '';
                return;
            }

            alertsContainer.innerHTML = alertas.map(alerta => `
                <div class="stock-alert">
                    <div class="stock-alert-content">
                        <i class="stock-alert-icon fas fa-exclamation-triangle"></i>
                        <span class="stock-alert-text">
                            ${alerta.produto_nome}: ${alerta.estoque_atual} ${alerta.categoria_nome}
                            (mínimo: ${alerta.estoque_minimo})
                        </span>
                    </div>
                    <button class="btn btn-primary btn-sm" onclick="app.openStockModal('${alerta.id}')">
                        Repor
                    </button>
                </div>
            `).join('');
            
        } catch (error) {
            console.error('Erro ao carregar alertas:', error);
        }
    }

    async loadStockMovements() {
        try {
            const movimentos = await dataManager.listarMovimentacoesEstoque();
            this.renderStockMovementsTable(movimentos.slice(0, 50)); // Últimos 50
        } catch (error) {
            console.error('Erro ao carregar movimentações:', error);
        }
    }

    renderStockMovementsTable(movimentos) {
        const tbody = document.getElementById('stockMovementsTableBody');
        if (!tbody) return;

        if (movimentos.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 40px;">Nenhuma movimentação registrada</td></tr>';
            return;
        }

        tbody.innerHTML = movimentos.map(movimento => {
            const typeClass = movimento.tipo_movimento === 'entrada' ? 'success' : 'error';
            const typeIcon = movimento.tipo_movimento === 'entrada' ? 'fa-arrow-up' : 'fa-arrow-down';
            
            return `
                <tr>
                    <td>${this.formatDate(movimento.data_hora)}</td>
                    <td>${movimento.produto?.nome || 'Produto não encontrado'}</td>
                    <td>
                        <span class="status-badge ${typeClass}">
                            <i class="fas ${typeIcon}"></i>
                            ${movimento.tipo_movimento === 'entrada' ? 'Entrada' : 'Saída'}
                        </span>
                    </td>
                    <td>${movimento.quantidade} ${movimento.produto?.unidade_medida || ''}</td>
                    <td>${movimento.motivo}</td>
                </tr>
            `;
        }).join('');
    }

    async openStockModal(productId = null) {
        const modal = document.getElementById('stockModal');
        const form = document.getElementById('stockForm');
        const productSelect = document.getElementById('stockProduct');
        
        try {
            // Carregar produtos ativos do Supabase
            const produtos = await dataManager.listarProdutos({ status: 'ativo' });
            
            productSelect.innerHTML = '<option value="">Selecione um produto...</option>' +
                produtos.map(p => `<option value="${p.id}">${p.nome} (${p.estoque_atual} ${p.unidade_medida})</option>`).join('');
            
            if (productId) {
                productSelect.value = productId;
            }
            
            form.reset();
            if (productId) {
                productSelect.value = productId;
            }
            modal.classList.add('active');
            
        } catch (error) {
            console.error('Erro ao carregar produtos:', error);
            this.showToast('Erro ao carregar produtos', 'error');
        }
    }

    async saveStock() {
        const productId = document.getElementById('stockProduct').value;
        const quantity = parseFloat(document.getElementById('stockQuantity').value);
        const type = document.getElementById('stockType').value;
        const reason = document.getElementById('stockReason').value;
        
        if (!productId || !quantity || quantity <= 0 || !type || !reason) {
            this.showToast('Por favor, preencha todos os campos obrigatórios', 'error');
            return;
        }

        try {
            await dataManager.registrarMovimentacaoEstoque({
                produto_id: productId,
                tipo_movimento: type,
                quantidade: quantity,
                motivo: reason
            });

            this.showToast('Estoque atualizado com sucesso!', 'success');
            this.closeModal('stockModal');
            this.loadStock();
            this.loadDashboard(); // Atualizar dashboard também
            
        } catch (error) {
            console.error('Erro ao atualizar estoque:', error);
            this.showToast(error.message || 'Erro ao atualizar estoque', 'error');
        }
    }

    // Financial - INTEGRADO COM SUPABASE
    async loadFinancial() {
        try {
            const period = document.getElementById('financialPeriod')?.value || 'mes';
            const dates = this.getPeriodDates(period);
            
            // Obter estatísticas
            const stats = await dataManager.obterEstatisticasVendas(dates.inicio, dates.fim);
            const porPagamento = await dataManager.obterVendasPorFormaPagamento(dates.inicio, dates.fim);

            // Atualizar cards
            this.updateElement('financialRevenue', this.formatCurrency(stats.receita_total));
            this.updateElement('financialCosts', this.formatCurrency(stats.custo_total));
            this.updateElement('financialProfit', this.formatCurrency(stats.lucro_total));

            // Carregar gráficos
            await this.loadFinancialCharts(dates.inicio, dates.fim, porPagamento);
            
        } catch (error) {
            console.error('Erro ao carregar financeiro:', error);
            this.showToast('Erro ao carregar dados financeiros', 'error');
        }
    }

    async loadFinancialCharts(dataInicio, dataFim, porPagamento) {
        try {
            const vendas = await dataManager.listarVendas({
                data_inicio: dataInicio,
                data_fim: dataFim
            });

            this.loadFinancialChartFromSupabase(vendas);
            this.loadPaymentMethodsChartFromSupabase(porPagamento);
            this.loadTransactionsFromSupabase(vendas);
            
        } catch (error) {
            console.error('Erro ao carregar gráficos financeiros:', error);
        }
    }

    loadFinancialChartFromSupabase(vendas) {
        const ctx = document.getElementById('financialChart');
        if (!ctx) return;

        // Agrupar por data
        const dataByDate = {};
        vendas.forEach(venda => {
            const date = this.formatDateOnly(venda.data_hora);
            if (!dataByDate[date]) {
                dataByDate[date] = { revenue: 0, costs: 0 };
            }
            dataByDate[date].revenue += parseFloat(venda.valor_total || 0);
            dataByDate[date].costs += parseFloat(venda.custo_total || 0);
        });

        const labels = Object.keys(dataByDate).sort();
        const revenueData = labels.map(label => dataByDate[label].revenue);
        const costsData = labels.map(label => dataByDate[label].costs);

        if (this.financialChart) {
            this.financialChart.destroy();
        }

        this.financialChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Receita',
                        data: revenueData,
                        backgroundColor: '#4ecdc4'
                    },
                    {
                        label: 'Custos',
                        data: costsData,
                        backgroundColor: '#ff6b9d'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return 'R$ ' + value.toFixed(2);
                            }
                        }
                    }
                }
            }
        });
    }

    loadPaymentMethodsChartFromSupabase(porPagamento) {
        const ctx = document.getElementById('paymentMethodsChart');
        if (!ctx) return;

        const labels = porPagamento.map(p => p.forma_pagamento);
        const data = porPagamento.map(p => parseFloat(p.valor_total));

        if (this.paymentMethodsChart) {
            this.paymentMethodsChart.destroy();
        }

        this.paymentMethodsChart = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: ['#ff6b9d', '#4ecdc4', '#ffe66d']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    loadTransactionsFromSupabase(vendas) {
        const tbody = document.getElementById('transactionsTableBody');
        if (!tbody) return;

        const transactions = vendas.slice(0, 50); // Últimas 50

        tbody.innerHTML = transactions.map(venda => {
            return `
                <tr>
                    <td>${this.formatDate(venda.data_hora)}</td>
                    <td>Venda</td>
                    <td>${venda.produto_nome || 'Produto não encontrado'}</td>
                    <td>${this.formatCurrency(venda.valor_total)}</td>
                    <td>${venda.forma_pagamento || '-'}</td>
                </tr>
            `;
        }).join('');
    }

    // Utility Functions
    updateElement(id, value) {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value;
        }
    }

    setupTableSorting(tableId) {
        const table = document.getElementById(tableId);
        if (!table) return;

        const headers = table.querySelectorAll('th[data-sort]');
        headers.forEach(header => {
            header.addEventListener('click', () => {
                const column = header.dataset.sort;
                if (this.sortColumn === column) {
                    this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
                } else {
                    this.sortColumn = column;
                    this.sortDirection = 'asc';
                }
                
                // Update visual indicators
                headers.forEach(h => {
                    const icon = h.querySelector('i');
                    if (h === header) {
                        icon.className = `fas fa-sort-${this.sortDirection === 'asc' ? 'up' : 'down'}`;
                    } else {
                        icon.className = 'fas fa-sort';
                    }
                });
                
                // Reload data with new sorting
                if (this.currentSection === 'produtos') {
                    this.loadProducts();
                } else if (this.currentSection === 'vendas') {
                    this.loadSales();
                }
            });
        });
    }

    // Modal Management
    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
        }
    }

    showConfirmDialog(title, message, onConfirm) {
        const modal = document.getElementById('confirmModal');
        const titleEl = document.getElementById('confirmTitle');
        const messageEl = document.getElementById('confirmMessage');
        const confirmBtn = document.getElementById('confirmActionBtn');
        const cancelBtn = document.getElementById('cancelConfirmBtn');
        
        titleEl.textContent = title;
        messageEl.textContent = message;
        
        // Remove previous listeners
        const newConfirmBtn = confirmBtn.cloneNode(true);
        const newCancelBtn = cancelBtn.cloneNode(true);
        confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);
        cancelBtn.parentNode.replaceChild(newCancelBtn, cancelBtn);
        
        // Add new listeners
        newConfirmBtn.addEventListener('click', () => {
            onConfirm();
            modal.classList.remove('active');
        });
        
        newCancelBtn.addEventListener('click', () => {
            modal.classList.remove('active');
        });
        
        modal.classList.add('active');
    }

    // Data Import/Export - Mantém compatibilidade
    async exportData() {
        try {
            const produtos = await dataManager.listarProdutos();
            const vendas = await dataManager.listarVendas();
            const movimentacoes = await dataManager.listarMovimentacoesEstoque();
            
            const data = {
                produtos: produtos,
                vendas: vendas,
                movimentacoes_estoque: movimentacoes,
                exportDate: new Date().toISOString(),
                source: 'Supabase'
            };
            
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `sorveteria-backup-supabase-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            this.showToast('Backup realizado com sucesso!', 'success');
            
        } catch (error) {
            console.error('Erro ao exportar dados:', error);
            this.showToast('Erro ao criar backup', 'error');
        }
    }

    importData(file) {
        if (!file) return;
        
        this.showToast('Importação de dados do Supabase não implementada ainda', 'warning');
        // TODO: Implementar importação para Supabase se necessário
    }

    // Reports
    loadReports() {
        // Implementation for reports section
        console.log('Reports section loaded');
        this.showToast('Seção de relatórios em desenvolvimento', 'info');
    }
}

// Initialize application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Verificar se Supabase está disponível
    if (typeof supabase === 'undefined' || typeof dataManager === 'undefined') {
        console.error('⚠️ Supabase ou dataManager não está disponível!');
        console.log('📝 Certifique-se de que os scripts foram carregados:');
        console.log('1. <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>');
        console.log('2. <script src="supabase-integration.js"></script>');
        alert('Erro: Supabase não está configurado. Verifique o console para detalhes.');
        return;
    }
    
    console.log('✅ Supabase conectado!');
    console.log('🍦 Iniciando Sistema de Sorveteria v2.0...');
    window.app = new SorveteriaAdmin();
});

