// Sistema de Administração - Sorveteria
// Desenvolvido com JavaScript Vanilla

class SorveteriaAdmin {
    constructor() {
        this.currentSection = 'dashboard';
        this.currentTheme = localStorage.getItem('theme') || 'light';
        this.itemsPerPage = 10;
        this.currentPage = 1;
        this.sortColumn = '';
        this.sortDirection = 'asc';
        
        // Inicializar dados se não existirem
        this.initializeData();
        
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

    // Inicializar dados padrão
    initializeData() {
        if (!localStorage.getItem('produtos')) {
            const produtosPadrao = [
                {
                    id: this.generateId(),
                    nome: 'Picolé de Frutas Vermelhas',
                    categoria: 'picole',
                    precoVenda: 5.50,
                    custoProducao: 2.20,
                    unidadeMedida: 'unidades',
                    estoqueAtual: 150,
                    estoqueMinimo: 50,
                    dataCadastro: new Date().toISOString(),
                    status: 'ativo'
                },
                {
                    id: this.generateId(),
                    nome: 'Sorvete de Chocolate',
                    categoria: 'massa',
                    precoVenda: 12.00,
                    custoProducao: 4.80,
                    unidadeMedida: 'litros',
                    estoqueAtual: 25,
                    estoqueMinimo: 10,
                    dataCadastro: new Date().toISOString(),
                    status: 'ativo'
                },
                {
                    id: this.generateId(),
                    nome: 'Açaí 500ml',
                    categoria: 'acai',
                    precoVenda: 15.00,
                    custoProducao: 6.00,
                    unidadeMedida: 'unidades',
                    estoqueAtual: 8,
                    estoqueMinimo: 15,
                    dataCadastro: new Date().toISOString(),
                    status: 'ativo'
                }
            ];
            localStorage.setItem('produtos', JSON.stringify(produtosPadrao));
        }

        if (!localStorage.getItem('vendas')) {
            localStorage.setItem('vendas', JSON.stringify([]));
        }

        if (!localStorage.getItem('estoque')) {
            localStorage.setItem('estoque', JSON.stringify([]));
        }

        if (!localStorage.getItem('configuracoes')) {
            const configPadrao = {
                moeda: 'BRL',
                alertasEstoque: true,
                modoEscuro: false
            };
            localStorage.setItem('configuracoes', JSON.stringify(configPadrao));
        }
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
        }).format(value);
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

    // Data Management
    getData(key) {
        try {
            return JSON.parse(localStorage.getItem(key)) || [];
        } catch (e) {
            console.error(`Erro ao carregar dados de ${key}:`, e);
            return [];
        }
    }

    saveData(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (e) {
            console.error(`Erro ao salvar dados em ${key}:`, e);
            this.showToast('Erro ao salvar dados', 'error');
            return false;
        }
    }

    // Dashboard
    loadDashboard() {
        const period = document.getElementById('dashboardPeriod')?.value || 'hoje';
        const vendas = this.getData('vendas');
        const produtos = this.getData('produtos');
        
        const filteredSales = this.filterByPeriod(vendas, period);
        
        // Calcular estatísticas
        const totalRevenue = filteredSales
            .filter(v => v.tipoOperacao === 'venda')
            .reduce((sum, v) => sum + v.valorTotal, 0);
        
        const totalSales = filteredSales
            .filter(v => v.tipoOperacao === 'venda').length;
        
        const totalCosts = filteredSales
            .filter(v => v.tipoOperacao === 'venda')
            .reduce((sum, v) => {
                const produto = produtos.find(p => p.id === v.produtoId);
                return sum + (produto ? produto.custoProducao * v.quantidade : 0);
            }, 0);
        
        const totalProfit = totalRevenue - totalCosts;
        
        const lowStockProducts = produtos.filter(p => 
            p.estoqueAtual <= p.estoqueMinimo && p.status === 'ativo'
        ).length;

        // Atualizar cards
        this.updateElement('totalRevenue', this.formatCurrency(totalRevenue));
        this.updateElement('totalSales', totalSales.toString());
        this.updateElement('totalProfit', this.formatCurrency(totalProfit));
        this.updateElement('lowStockCount', lowStockProducts.toString());

        // Carregar gráficos
        this.loadSalesChart(filteredSales);
        this.loadProductsChart(filteredSales, produtos);
        this.loadRecentActivities();
    }

    loadSalesChart(vendas) {
        const ctx = document.getElementById('salesChart');
        if (!ctx) return;

        // Agrupar vendas por data
        const salesByDate = {};
        vendas.filter(v => v.tipoOperacao === 'venda').forEach(venda => {
            const date = this.formatDateOnly(venda.dataHora);
            salesByDate[date] = (salesByDate[date] || 0) + venda.valorTotal;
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

    loadProductsChart(vendas, produtos) {
        const ctx = document.getElementById('productsChart');
        if (!ctx) return;

        // Agrupar vendas por produto
        const salesByProduct = {};
        vendas.filter(v => v.tipoOperacao === 'venda').forEach(venda => {
            const produto = produtos.find(p => p.id === venda.produtoId);
            if (produto) {
                salesByProduct[produto.nome] = (salesByProduct[produto.nome] || 0) + venda.quantidade;
            }
        });

        const sortedProducts = Object.entries(salesByProduct)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 5);

        const labels = sortedProducts.map(([name]) => name);
        const data = sortedProducts.map(([,quantity]) => quantity);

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

    loadRecentActivities() {
        const vendas = this.getData('vendas');
        const produtos = this.getData('produtos');
        const estoque = this.getData('estoque');
        
        const activities = [];
        
        // Últimas vendas
        vendas.slice(-5).reverse().forEach(venda => {
            const produto = produtos.find(p => p.id === venda.produtoId);
            activities.push({
                type: 'sale',
                title: `Venda: ${produto?.nome || 'Produto'}`,
                time: venda.dataHora,
                icon: 'sale'
            });
        });

        // Últimas movimentações de estoque
        estoque.slice(-3).reverse().forEach(mov => {
            const produto = produtos.find(p => p.id === mov.produtoId);
            activities.push({
                type: 'stock',
                title: `Estoque: ${mov.tipoMovimento} - ${produto?.nome || 'Produto'}`,
                time: mov.dataHora,
                icon: 'stock'
            });
        });

        // Ordenar por data
        activities.sort((a, b) => new Date(b.time) - new Date(a.time));

        const container = document.getElementById('recentActivities');
        if (!container) return;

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
    }

    // Products
    loadProducts() {
        const produtos = this.getData('produtos');
        const search = document.getElementById('productSearch')?.value.toLowerCase() || '';
        const categoryFilter = document.getElementById('categoryFilter')?.value || '';
        const statusFilter = document.getElementById('statusFilter')?.value || '';

        let filteredProducts = produtos.filter(produto => {
            const matchSearch = produto.nome.toLowerCase().includes(search);
            const matchCategory = !categoryFilter || produto.categoria === categoryFilter;
            const matchStatus = !statusFilter || produto.status === statusFilter;
            return matchSearch && matchCategory && matchStatus;
        });

        // Ordenação
        if (this.sortColumn) {
            filteredProducts.sort((a, b) => {
                let aVal = a[this.sortColumn];
                let bVal = b[this.sortColumn];
                
                if (typeof aVal === 'string') {
                    aVal = aVal.toLowerCase();
                    bVal = bVal.toLowerCase();
                }
                
                if (this.sortDirection === 'asc') {
                    return aVal > bVal ? 1 : -1;
                } else {
                    return aVal < bVal ? 1 : -1;
                }
            });
        }

        this.renderProductsTable(filteredProducts);
        this.setupTableSorting('productsTable');
    }

    renderProductsTable(produtos) {
        const tbody = document.getElementById('productsTableBody');
        if (!tbody) return;

        tbody.innerHTML = produtos.map(produto => {
            const stockStatus = produto.estoqueAtual <= produto.estoqueMinimo ? 'low-stock' : 'ok-stock';
            const stockStatusText = produto.estoqueAtual <= produto.estoqueMinimo ? 'Baixo' : 'OK';
            
            return `
                <tr>
                    <td>${produto.nome}</td>
                    <td>${this.getCategoryName(produto.categoria)}</td>
                    <td>${this.formatCurrency(produto.precoVenda)}</td>
                    <td>
                        <span class="status-badge ${stockStatus}">
                            ${produto.estoqueAtual} ${produto.unidadeMedida} (${stockStatusText})
                        </span>
                    </td>
                    <td>
                        <span class="status-badge ${produto.status}">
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
        const categories = {
            'picole': 'Picolé',
            'massa': 'Sorvete de Massa',
            'casquinha': 'Casquinha',
            'acai': 'Açaí',
            'outros': 'Outros'
        };
        return categories[category] || category;
    }

    openProductModal(productId = null) {
        const modal = document.getElementById('productModal');
        const title = document.getElementById('productModalTitle');
        const form = document.getElementById('productForm');
        
        if (productId) {
            const produto = this.getData('produtos').find(p => p.id === productId);
            if (produto) {
                title.textContent = 'Editar Produto';
                this.fillProductForm(produto);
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
        document.getElementById('productCategory').value = produto.categoria;
        document.getElementById('productPrice').value = produto.precoVenda;
        document.getElementById('productCost').value = produto.custoProducao;
        document.getElementById('productUnit').value = produto.unidadeMedida;
        document.getElementById('productStock').value = produto.estoqueAtual;
        document.getElementById('productMinStock').value = produto.estoqueMinimo;
        document.getElementById('productStatus').value = produto.status;
    }

    saveProduct() {
        const form = document.getElementById('productForm');
        const formData = new FormData(form);
        const productId = form.dataset.productId;
        
        const produto = {
            id: productId || this.generateId(),
            nome: document.getElementById('productName').value,
            categoria: document.getElementById('productCategory').value,
            precoVenda: parseFloat(document.getElementById('productPrice').value),
            custoProducao: parseFloat(document.getElementById('productCost').value),
            unidadeMedida: document.getElementById('productUnit').value,
            estoqueAtual: parseFloat(document.getElementById('productStock').value),
            estoqueMinimo: parseFloat(document.getElementById('productMinStock').value),
            status: document.getElementById('productStatus').value,
            dataCadastro: productId ? undefined : new Date().toISOString()
        };

        // Validações
        if (!produto.nome || !produto.categoria || produto.precoVenda <= 0 || produto.custoProducao <= 0) {
            this.showToast('Por favor, preencha todos os campos obrigatórios', 'error');
            return;
        }

        const produtos = this.getData('produtos');
        
        if (productId) {
            const index = produtos.findIndex(p => p.id === productId);
            if (index !== -1) {
                produtos[index] = { ...produtos[index], ...produto };
            }
        } else {
            produtos.push(produto);
        }

        if (this.saveData('produtos', produtos)) {
            this.showToast(
                productId ? 'Produto atualizado com sucesso!' : 'Produto cadastrado com sucesso!',
                'success'
            );
            this.closeModal('productModal');
            this.loadProducts();
        }
    }

    editProduct(productId) {
        this.openProductModal(productId);
    }

    deleteProduct(productId) {
        this.showConfirmDialog(
            'Excluir Produto',
            'Tem certeza que deseja excluir este produto? Esta ação não pode ser desfeita.',
            () => {
                const produtos = this.getData('produtos');
                const index = produtos.findIndex(p => p.id === productId);
                
                if (index !== -1) {
                    produtos.splice(index, 1);
                    if (this.saveData('produtos', produtos)) {
                        this.showToast('Produto excluído com sucesso!', 'success');
                        this.loadProducts();
                    }
                }
            }
        );
    }

    // Sales
    loadSales() {
        const vendas = this.getData('vendas');
        const produtos = this.getData('produtos');
        const search = document.getElementById('salesSearch')?.value.toLowerCase() || '';
        const dateFilter = document.getElementById('dateFilter')?.value || '';
        const paymentFilter = document.getElementById('paymentFilter')?.value || '';

        let filteredSales = vendas.filter(venda => {
            const produto = produtos.find(p => p.id === venda.produtoId);
            const matchSearch = !search || (produto && produto.nome.toLowerCase().includes(search));
            const matchDate = !dateFilter || this.formatDateOnly(venda.dataHora) === this.formatDateOnly(dateFilter);
            const matchPayment = !paymentFilter || venda.formaPagamento === paymentFilter;
            return matchSearch && matchDate && matchPayment;
        });

        this.renderSalesTable(filteredSales, produtos);
    }

    renderSalesTable(vendas, produtos) {
        const tbody = document.getElementById('salesTableBody');
        if (!tbody) return;

        tbody.innerHTML = vendas.map(venda => {
            const produto = produtos.find(p => p.id === venda.produtoId);
            const paymentNames = {
                'dinheiro': 'Dinheiro',
                'cartao': 'Cartão',
                'pix': 'PIX'
            };
            
            return `
                <tr>
                    <td>${this.formatDate(venda.dataHora)}</td>
                    <td>${produto?.nome || 'Produto não encontrado'}</td>
                    <td>${venda.quantidade} ${produto?.unidadeMedida || ''}</td>
                    <td>${this.formatCurrency(venda.valorTotal)}</td>
                    <td>${paymentNames[venda.formaPagamento] || venda.formaPagamento}</td>
                    <td>
                        <div class="actions">
                            <button class="action-btn view" onclick="app.viewSale('${venda.id}')" title="Visualizar">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button class="action-btn delete" onclick="app.deleteSale('${venda.id}')" title="Excluir">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    }

    openSaleModal() {
        const modal = document.getElementById('saleModal');
        const form = document.getElementById('saleForm');
        const productSelect = document.getElementById('saleProduct');
        
        // Carregar produtos ativos
        const produtos = this.getData('produtos').filter(p => p.status === 'ativo');
        productSelect.innerHTML = '<option value="">Selecione um produto...</option>' +
            produtos.map(p => `<option value="${p.id}">${p.nome} (${p.estoqueAtual} ${p.unidadeMedida})</option>`).join('');
        
        form.reset();
        this.calculateSaleTotal();
        modal.classList.add('active');
    }

    calculateSaleTotal() {
        const productId = document.getElementById('saleProduct').value;
        const quantity = parseFloat(document.getElementById('saleQuantity').value) || 0;
        const totalDisplay = document.getElementById('saleTotal');
        
        if (productId && quantity > 0) {
            const produto = this.getData('produtos').find(p => p.id === productId);
            if (produto) {
                const total = produto.precoVenda * quantity;
                totalDisplay.textContent = this.formatCurrency(total);
                return;
            }
        }
        
        totalDisplay.textContent = 'R$ 0,00';
    }

    saveSale() {
        const productId = document.getElementById('saleProduct').value;
        const quantity = parseFloat(document.getElementById('saleQuantity').value);
        const type = document.getElementById('saleType').value;
        const payment = document.getElementById('salePayment').value;
        const notes = document.getElementById('saleNotes').value;
        
        if (!productId || !quantity || quantity <= 0 || !type || !payment) {
            this.showToast('Por favor, preencha todos os campos obrigatórios', 'error');
            return;
        }

        const produtos = this.getData('produtos');
        const produto = produtos.find(p => p.id === productId);
        
        if (!produto) {
            this.showToast('Produto não encontrado', 'error');
            return;
        }

        if (produto.estoqueAtual < quantity) {
            this.showToast('Estoque insuficiente', 'error');
            return;
        }

        const venda = {
            id: this.generateId(),
            produtoId: productId,
            quantidade: quantity,
            tipoOperacao: type,
            valorTotal: type === 'venda' ? produto.precoVenda * quantity : 0,
            formaPagamento: payment,
            dataHora: new Date().toISOString(),
            observacoes: notes
        };

        // Salvar venda
        const vendas = this.getData('vendas');
        vendas.push(venda);
        
        // Atualizar estoque
        produto.estoqueAtual -= quantity;
        const produtoIndex = produtos.findIndex(p => p.id === productId);
        produtos[produtoIndex] = produto;

        // Registrar movimentação de estoque
        const estoque = this.getData('estoque');
        estoque.push({
            id: this.generateId(),
            produtoId: productId,
            quantidade: quantity,
            tipoMovimento: 'saida',
            dataHora: new Date().toISOString(),
            motivo: `${type === 'venda' ? 'Venda' : type === 'consumo' ? 'Consumo interno' : 'Perda/Quebra'}`
        });

        if (this.saveData('vendas', vendas) && this.saveData('produtos', produtos) && this.saveData('estoque', estoque)) {
            this.showToast('Venda registrada com sucesso!', 'success');
            this.closeModal('saleModal');
            this.loadSales();
            
            // Verificar estoque baixo
            if (produto.estoqueAtual <= produto.estoqueMinimo) {
                this.showToast(`Atenção: Estoque baixo para ${produto.nome}`, 'warning');
            }
        }
    }

    deleteSale(saleId) {
        this.showConfirmDialog(
            'Excluir Venda',
            'Tem certeza que deseja excluir esta venda? O estoque será restaurado.',
            () => {
                const vendas = this.getData('vendas');
                const produtos = this.getData('produtos');
                const estoque = this.getData('estoque');
                
                const vendaIndex = vendas.findIndex(v => v.id === saleId);
                if (vendaIndex !== -1) {
                    const venda = vendas[vendaIndex];
                    const produto = produtos.find(p => p.id === venda.produtoId);
                    
                    if (produto) {
                        // Restaurar estoque
                        produto.estoqueAtual += venda.quantidade;
                        const produtoIndex = produtos.findIndex(p => p.id === venda.produtoId);
                        produtos[produtoIndex] = produto;
                        
                        // Registrar movimentação de estoque
                        estoque.push({
                            id: this.generateId(),
                            produtoId: venda.produtoId,
                            quantidade: venda.quantidade,
                            tipoMovimento: 'entrada',
                            dataHora: new Date().toISOString(),
                            motivo: 'Cancelamento de venda'
                        });
                    }
                    
                    vendas.splice(vendaIndex, 1);
                    
                    if (this.saveData('vendas', vendas) && this.saveData('produtos', produtos) && this.saveData('estoque', estoque)) {
                        this.showToast('Venda excluída com sucesso!', 'success');
                        this.loadSales();
                    }
                }
            }
        );
    }

    // Stock
    loadStock() {
        const produtos = this.getData('produtos');
        this.renderStockTable(produtos);
        this.renderStockAlerts(produtos);
        this.loadStockMovements();
    }

    renderStockTable(produtos) {
        const tbody = document.getElementById('stockTableBody');
        if (!tbody) return;

        tbody.innerHTML = produtos.map(produto => {
            const stockStatus = produto.estoqueAtual <= produto.estoqueMinimo ? 'low-stock' : 'ok-stock';
            const stockStatusText = produto.estoqueAtual <= produto.estoqueMinimo ? 'Baixo' : 'OK';
            
            return `
                <tr>
                    <td>${produto.nome}</td>
                    <td>${produto.estoqueAtual}</td>
                    <td>${produto.estoqueMinimo}</td>
                    <td>${produto.unidadeMedida}</td>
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

    renderStockAlerts(produtos) {
        const alertsContainer = document.getElementById('stockAlerts');
        if (!alertsContainer) return;

        const lowStockProducts = produtos.filter(p => 
            p.estoqueAtual <= p.estoqueMinimo && p.status === 'ativo'
        );

        if (lowStockProducts.length === 0) {
            alertsContainer.innerHTML = '';
            return;
        }

        alertsContainer.innerHTML = lowStockProducts.map(produto => `
            <div class="stock-alert">
                <div class="stock-alert-content">
                    <i class="stock-alert-icon fas fa-exclamation-triangle"></i>
                    <span class="stock-alert-text">
                        ${produto.nome}: ${produto.estoqueAtual} ${produto.unidadeMedida} 
                        (mínimo: ${produto.estoqueMinimo})
                    </span>
                </div>
                <button class="btn btn-primary btn-sm" onclick="app.openStockModal('${produto.id}')">
                    Repor
                </button>
            </div>
        `).join('');
    }

    loadStockMovements() {
        const movimentos = this.getData('estoque');
        const produtos = this.getData('produtos');
        
        // Ordenar por data (mais recentes primeiro)
        const sortedMovements = movimentos.sort((a, b) => new Date(b.dataHora) - new Date(a.dataHora));
        
        this.renderStockMovementsTable(sortedMovements.slice(0, 50), produtos); // Últimos 50 movimentos
    }

    renderStockMovementsTable(movimentos, produtos) {
        const tbody = document.getElementById('stockMovementsTableBody');
        if (!tbody) return;

        tbody.innerHTML = movimentos.map(movimento => {
            const produto = produtos.find(p => p.id === movimento.produtoId);
            const typeClass = movimento.tipoMovimento === 'entrada' ? 'success' : 'error';
            const typeIcon = movimento.tipoMovimento === 'entrada' ? 'fa-arrow-up' : 'fa-arrow-down';
            
            return `
                <tr>
                    <td>${this.formatDate(movimento.dataHora)}</td>
                    <td>${produto?.nome || 'Produto não encontrado'}</td>
                    <td>
                        <span class="status-badge ${typeClass}">
                            <i class="fas ${typeIcon}"></i>
                            ${movimento.tipoMovimento === 'entrada' ? 'Entrada' : 'Saída'}
                        </span>
                    </td>
                    <td>${movimento.quantidade} ${produto?.unidadeMedida || ''}</td>
                    <td>${movimento.motivo}</td>
                </tr>
            `;
        }).join('');
    }

    openStockModal(productId = null) {
        const modal = document.getElementById('stockModal');
        const form = document.getElementById('stockForm');
        const productSelect = document.getElementById('stockProduct');
        
        // Carregar produtos
        const produtos = this.getData('produtos').filter(p => p.status === 'ativo');
        productSelect.innerHTML = '<option value="">Selecione um produto...</option>' +
            produtos.map(p => `<option value="${p.id}">${p.nome} (${p.estoqueAtual} ${p.unidadeMedida})</option>`).join('');
        
        if (productId) {
            productSelect.value = productId;
        }
        
        form.reset();
        if (productId) {
            productSelect.value = productId;
        }
        modal.classList.add('active');
    }

    saveStock() {
        const productId = document.getElementById('stockProduct').value;
        const quantity = parseFloat(document.getElementById('stockQuantity').value);
        const type = document.getElementById('stockType').value;
        const reason = document.getElementById('stockReason').value;
        
        if (!productId || !quantity || quantity <= 0 || !type || !reason) {
            this.showToast('Por favor, preencha todos os campos obrigatórios', 'error');
            return;
        }

        const produtos = this.getData('produtos');
        const produto = produtos.find(p => p.id === productId);
        
        if (!produto) {
            this.showToast('Produto não encontrado', 'error');
            return;
        }

        // Atualizar estoque
        if (type === 'entrada') {
            produto.estoqueAtual += quantity;
        } else {
            if (produto.estoqueAtual < quantity) {
                this.showToast('Estoque insuficiente para saída', 'error');
                return;
            }
            produto.estoqueAtual -= quantity;
        }

        const produtoIndex = produtos.findIndex(p => p.id === productId);
        produtos[produtoIndex] = produto;

        // Registrar movimentação
        const estoque = this.getData('estoque');
        estoque.push({
            id: this.generateId(),
            produtoId: productId,
            quantidade: quantity,
            tipoMovimento: type,
            dataHora: new Date().toISOString(),
            motivo: reason
        });

        if (this.saveData('produtos', produtos) && this.saveData('estoque', estoque)) {
            this.showToast('Estoque atualizado com sucesso!', 'success');
            this.closeModal('stockModal');
            this.loadStock();
        }
    }

    // Financial
    loadFinancial() {
        const period = document.getElementById('financialPeriod')?.value || 'mes';
        const vendas = this.getData('vendas');
        const produtos = this.getData('produtos');
        
        const filteredSales = this.filterByPeriod(vendas, period);
        
        // Calcular valores
        const revenue = filteredSales
            .filter(v => v.tipoOperacao === 'venda')
            .reduce((sum, v) => sum + v.valorTotal, 0);
        
        const costs = filteredSales
            .filter(v => v.tipoOperacao === 'venda')
            .reduce((sum, v) => {
                const produto = produtos.find(p => p.id === v.produtoId);
                return sum + (produto ? produto.custoProducao * v.quantidade : 0);
            }, 0);
        
        const profit = revenue - costs;

        // Atualizar cards
        this.updateElement('financialRevenue', this.formatCurrency(revenue));
        this.updateElement('financialCosts', this.formatCurrency(costs));
        this.updateElement('financialProfit', this.formatCurrency(profit));

        // Carregar gráficos
        this.loadFinancialChart(filteredSales, produtos);
        this.loadPaymentMethodsChart(filteredSales);
        this.loadTransactions(filteredSales, produtos);
    }

    loadFinancialChart(vendas, produtos) {
        const ctx = document.getElementById('financialChart');
        if (!ctx) return;

        // Agrupar por data
        const dataByDate = {};
        vendas.filter(v => v.tipoOperacao === 'venda').forEach(venda => {
            const date = this.formatDateOnly(venda.dataHora);
            if (!dataByDate[date]) {
                dataByDate[date] = { revenue: 0, costs: 0 };
            }
            dataByDate[date].revenue += venda.valorTotal;
            
            const produto = produtos.find(p => p.id === venda.produtoId);
            if (produto) {
                dataByDate[date].costs += produto.custoProducao * venda.quantidade;
            }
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

    loadPaymentMethodsChart(vendas) {
        const ctx = document.getElementById('paymentMethodsChart');
        if (!ctx) return;

        const paymentData = {};
        vendas.filter(v => v.tipoOperacao === 'venda').forEach(venda => {
            paymentData[venda.formaPagamento] = (paymentData[venda.formaPagamento] || 0) + venda.valorTotal;
        });

        const labels = Object.keys(paymentData).map(key => {
            const names = { 'dinheiro': 'Dinheiro', 'cartao': 'Cartão', 'pix': 'PIX' };
            return names[key] || key;
        });
        const data = Object.values(paymentData);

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

    loadTransactions(vendas, produtos) {
        const tbody = document.getElementById('transactionsTableBody');
        if (!tbody) return;

        const transactions = vendas
            .filter(v => v.tipoOperacao === 'venda')
            .sort((a, b) => new Date(b.dataHora) - new Date(a.dataHora))
            .slice(0, 50);

        tbody.innerHTML = transactions.map(venda => {
            const produto = produtos.find(p => p.id === venda.produtoId);
            const paymentNames = {
                'dinheiro': 'Dinheiro',
                'cartao': 'Cartão',
                'pix': 'PIX'
            };
            
            return `
                <tr>
                    <td>${this.formatDate(venda.dataHora)}</td>
                    <td>Venda</td>
                    <td>${produto?.nome || 'Produto não encontrado'}</td>
                    <td>${this.formatCurrency(venda.valorTotal)}</td>
                    <td>${paymentNames[venda.formaPagamento] || venda.formaPagamento}</td>
                </tr>
            `;
        }).join('');
    }

    // Utility Functions
    filterByPeriod(data, period) {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        
        return data.filter(item => {
            const itemDate = new Date(item.dataHora);
            
            switch (period) {
                case 'hoje':
                    return itemDate >= today;
                case 'semana':
                    const weekStart = new Date(today);
                    weekStart.setDate(today.getDate() - today.getDay());
                    return itemDate >= weekStart;
                case 'mes':
                    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
                    return itemDate >= monthStart;
                case 'ano':
                    const yearStart = new Date(today.getFullYear(), 0, 1);
                    return itemDate >= yearStart;
                default:
                    return true;
            }
        });
    }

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

    // Data Import/Export
    exportData() {
        const data = {
            produtos: this.getData('produtos'),
            vendas: this.getData('vendas'),
            estoque: this.getData('estoque'),
            configuracoes: this.getData('configuracoes'),
            exportDate: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `sorveteria-backup-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showToast('Backup realizado com sucesso!', 'success');
    }

    importData(file) {
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                
                if (data.produtos) localStorage.setItem('produtos', JSON.stringify(data.produtos));
                if (data.vendas) localStorage.setItem('vendas', JSON.stringify(data.vendas));
                if (data.estoque) localStorage.setItem('estoque', JSON.stringify(data.estoque));
                if (data.configuracoes) localStorage.setItem('configuracoes', JSON.stringify(data.configuracoes));
                
                this.showToast('Dados importados com sucesso!', 'success');
                
                // Recarregar a seção atual
                this.showSection(this.currentSection);
                
            } catch (error) {
                this.showToast('Erro ao importar dados. Verifique o arquivo.', 'error');
            }
        };
        reader.readAsText(file);
    }

    // Reports (placeholder for future implementation)
    loadReports() {
        // Implementation for reports section
        console.log('Reports section loaded');
    }
}

// Initialize application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new SorveteriaAdmin();
});