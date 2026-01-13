class AlkeWallet {
    constructor() {
        this.currentUser = null;
        this.balance = 10000;
        this.transactions = [];
        this.contacts = [];
        this.init();
    }

    init() {
        this.loadFromLocalStorage();
        this.checkAuth();
        this.updateUI();
        this.initEventListeners();
    }

    loadFromLocalStorage() {
        const data = localStorage.getItem('alkeWalletData');
        if (data) {
            const parsed = JSON.parse(data);
            this.currentUser = parsed.currentUser || null;
            this.balance = parsed.balance || 10000;
            this.transactions = parsed.transactions || [];
            this.contacts = parsed.contacts || this.getDefaultContacts();
        } else {
            this.contacts = this.getDefaultContacts();
        }
    }

    saveToLocalStorage() {
        const data = {
            currentUser: this.currentUser,
            balance: this.balance,
            transactions: this.transactions,
            contacts: this.contacts
        };
        localStorage.setItem('alkeWalletData', JSON.stringify(data));
    }

    getDefaultContacts() {
        return [
            { id: 1, name: 'María García', account: '1234567890', email: 'maria@email.com' },
            { id: 2, name: 'Juan Pérez', account: '0987654321', email: 'juan@email.com' },
            { id: 3, name: 'Ana Martínez', account: '5555555555', email: 'ana@email.com' },
            { id: 4, name: 'Carlos López', account: '4444444444', email: 'carlos@email.com' }
        ];
    }

    checkAuth() {
        const currentPage = window.location.pathname;
        const isLoginPage = currentPage.includes('login.html');
        const isIndexPage = currentPage.includes('index.html') || currentPage.endsWith('/');

        if (!this.currentUser && !isLoginPage && !isIndexPage) {
            window.location.href = '../pages/login.html';
        }
    }

    login(username, password) {
        if (username === 'demo' && password === '1234') {
            this.currentUser = username;
            this.saveToLocalStorage();
            return true;
        }
        return false;
    }

    logout() {
        this.currentUser = null;
        this.saveToLocalStorage();
        window.location.href = '../pages/login.html';
    }

    addTransaction(type, amount, description, recipient = null) {
        const transaction = {
            id: Date.now(),
            type: type,
            amount: parseInt(amount),
            description: description,
            recipient: recipient,
            date: new Date().toISOString(),
            balanceAfter: this.balance
        };
        
        this.transactions.unshift(transaction);
        this.saveToLocalStorage();
        return transaction;
    }

    deposit(amount, description, method) {
        const parsedAmount = parseInt(amount);
        if (parsedAmount <= 0 || isNaN(parsedAmount)) {
            return { success: false, message: 'Monto inválido' };
        }

        this.balance += parsedAmount;
        this.addTransaction('deposit', parsedAmount, description || 'Depósito');
        this.saveToLocalStorage();
        
        return { success: true, newBalance: this.balance };
    }

    sendMoney(recipient, amount, description) {
        const parsedAmount = parseInt(amount);
        
        if (parsedAmount <= 0 || isNaN(parsedAmount)) {
            return { success: false, message: 'Monto inválido' };
        }

        if (parsedAmount > this.balance) {
            return { success: false, message: 'Saldo insuficiente' };
        }

        this.balance -= parsedAmount;
        this.addTransaction('send', parsedAmount, description, recipient);
        this.saveToLocalStorage();
        
        return { success: true, newBalance: this.balance };
    }

    addContact(name, account, email) {
        const contact = {
            id: Date.now(),
            name: name,
            account: account,
            email: email
        };
        
        this.contacts.push(contact);
        this.saveToLocalStorage();
        return contact;
    }

    deleteContact(id) {
        this.contacts = this.contacts.filter(c => c.id !== id);
        this.saveToLocalStorage();
    }

    searchContacts(query) {
        return this.contacts.filter(c => 
            c.name.toLowerCase().includes(query.toLowerCase())
        );
    }

    updateUI() {
        this.updateBalance();
        this.updateUserDisplay();
        this.updateLastUpdate();
    }

    updateBalance() {
        const balanceElements = [
            '#balanceDisplay',
            '#currentBalance',
            '#availableBalance'
        ];
        
        balanceElements.forEach(selector => {
            const element = document.querySelector(selector);
            if (element) {
                element.classList.add('bounce');
                element.textContent = this.balance.toLocaleString('es-CL');
                setTimeout(() => {
                    element.classList.remove('bounce');
                }, 600);
            }
        });
    }

    updateUserDisplay() {
        if (this.currentUser) {
            const userDisplay = document.querySelector('#userNameDisplay');
            if (userDisplay) {
                userDisplay.textContent = this.currentUser;
            }
        }
    }

    updateLastUpdate() {
        const now = new Date();
        const formatted = now.toLocaleString('es-ES', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        const lastUpdate = document.querySelector('#lastUpdate');
        if (lastUpdate) {
            lastUpdate.textContent = formatted;
        }
    }

    initEventListeners() {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.setupPages();
            });
        } else {
            this.setupPages();
        }
    }

    setupPages() {
        this.setupLoginPage();
        this.setupMenuPage();
        this.setupDepositPage();
        this.setupSendMoneyPage();
        this.setupTransactionsPage();
        this.setupLogout();
    }

    setupLoginPage() {
        const loginForm = document.querySelector('#loginForm');
        if (!loginForm) return;

        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const username = document.querySelector('#username').value.trim();
            const password = document.querySelector('#password').value.trim();
            
            if (this.login(username, password)) {
                this.showToast('¡Bienvenido!', 'success');
                setTimeout(() => {
                    window.location.href = 'menu.html';
                }, 1000);
            } else {
                this.showToast('Usuario o contraseña incorrectos', 'error');
                loginForm.classList.add('shake');
                setTimeout(() => {
                    loginForm.classList.remove('shake');
                }, 500);
                loginForm.classList.add('was-validated');
            }
        });
    }

    setupMenuPage() {
        const recentTransactions = document.querySelector('#recentTransactions');
        if (recentTransactions) {
            this.displayRecentTransactions();
        }

        const menuCards = document.querySelectorAll('.menu-card');
        menuCards.forEach((card, index) => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            setTimeout(() => {
                card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 100);
        });
    }

    displayRecentTransactions() {
        const recent = this.transactions.slice(0, 5);
        const container = document.querySelector('#recentTransactions');
        if (!container) return;
        
        if (recent.length === 0) {
            container.innerHTML = '<p class="text-muted text-center">No hay transacciones recientes</p>';
            return;
        }

        let html = '<div class="list-group">';
        recent.forEach(t => {
            const icon = this.getTransactionIcon(t.type);
            const sign = t.type === 'deposit' || t.type === 'receive' ? '+' : '-';
            const amountClass = t.type === 'deposit' || t.type === 'receive' ? 'text-success' : 'text-danger';
            
            html += `
                <div class="list-group-item">
                    <div class="d-flex justify-content-between align-items-center">
                        <div class="d-flex align-items-center">
                            <i class="${icon} me-3"></i>
                            <div>
                                <div class="fw-bold">${t.description}</div>
                                <small class="text-muted">${this.formatDate(t.date)}</small>
                            </div>
                        </div>
                        <div class="fw-bold ${amountClass}">
                            ${sign}$${t.amount.toLocaleString('es-CL')}
                        </div>
                    </div>
                </div>
            `;
        });
        html += '</div>';
        
        container.innerHTML = html;
    }

    setupDepositPage() {
        const quickAmounts = document.querySelectorAll('.quick-amount');
        quickAmounts.forEach(btn => {
            btn.addEventListener('click', () => {
                const amount = btn.getAttribute('data-amount');
                const depositAmount = document.querySelector('#depositAmount');
                if (depositAmount) {
                    depositAmount.value = amount;
                }
            });
        });

        const depositForm = document.querySelector('#depositForm');
        if (!depositForm) return;

        depositForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const amount = document.querySelector('#depositAmount').value;
            const method = document.querySelector('#paymentMethod').value;
            const description = document.querySelector('#depositDescription').value || 'Depósito';
            
            if (!method) {
                this.showToast('Selecciona un método de pago', 'warning');
                return;
            }

            const result = this.deposit(amount, description, method);
            
            if (result.success) {
                const newBalance = document.querySelector('#newBalance');
                if (newBalance) {
                    newBalance.textContent = result.newBalance.toLocaleString('es-CL');
                }
                const modalElement = document.querySelector('#confirmModal');
                const modal = new bootstrap.Modal(modalElement);
                
                modalElement.addEventListener('shown.bs.modal', () => {
                    const modalDialog = modalElement.querySelector('.modal-dialog');
                    if (modalDialog) {
                        modalDialog.classList.add('animate-scale');
                    }
                }, { once: true });
                
                modal.show();
                depositForm.reset();
                this.updateBalance();
            } else {
                this.showToast(result.message, 'error');
                depositForm.classList.add('shake');
                setTimeout(() => {
                    depositForm.classList.remove('shake');
                }, 500);
            }
        });
    }

    setupSendMoneyPage() {
        const contactsList = document.querySelector('#contactsList');
        if (contactsList) {
            this.displayContacts();
        }

        const searchContact = document.querySelector('#searchContact');
        if (searchContact) {
            searchContact.addEventListener('input', (e) => {
                const query = e.target.value.trim();
                if (query.length > 0) {
                    const results = this.searchContacts(query);
                    this.showContactSuggestions(results);
                } else {
                    const suggestions = document.querySelector('#contactSuggestions');
                    if (suggestions) {
                        suggestions.innerHTML = '';
                    }
                }
            });
        }

        const sendMoneyForm = document.querySelector('#sendMoneyForm');
        if (sendMoneyForm) {
            sendMoneyForm.addEventListener('submit', (e) => {
                e.preventDefault();
                
                const recipient = document.querySelector('#recipientName').value.trim();
                const amount = document.querySelector('#sendAmount').value;
                const description = document.querySelector('#sendDescription').value.trim();
                
                const result = this.sendMoney(recipient, amount, description);
                
                if (result.success) {
                    const sentAmount = document.querySelector('#sentAmount');
                    const sentRecipient = document.querySelector('#sentRecipient');
                    const newBalanceSend = document.querySelector('#newBalanceSend');
                    
                    if (sentAmount) sentAmount.textContent = parseInt(amount).toLocaleString('es-CL');
                    if (sentRecipient) sentRecipient.textContent = recipient;
                    if (newBalanceSend) newBalanceSend.textContent = result.newBalance.toLocaleString('es-CL');
                    
                    const modal = new bootstrap.Modal(document.querySelector('#confirmSendModal'));
                    modal.show();
                    sendMoneyForm.reset();
                    
                    const suggestions = document.querySelector('#contactSuggestions');
                    if (suggestions) suggestions.innerHTML = '';
                    
                    this.updateBalance();
                } else {
                    this.showToast(result.message, 'error');
                }
            });
        }

        const addContactForm = document.querySelector('#addContactForm');
        if (addContactForm) {
            addContactForm.addEventListener('submit', (e) => {
                e.preventDefault();
                
                const name = document.querySelector('#newContactName').value.trim();
                const account = document.querySelector('#newContactAccount').value.trim();
                const email = document.querySelector('#newContactEmail').value.trim();
                
                this.addContact(name, account, email);
                this.displayContacts();
                this.showToast('Contacto agregado exitosamente', 'success');
                
                const newContact = document.querySelector('#contactsList .contact-item:last-child');
                if (newContact) {
                    newContact.style.opacity = '0';
                    newContact.style.transform = 'translateX(-20px)';
                    setTimeout(() => {
                        newContact.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
                        newContact.style.opacity = '1';
                        newContact.style.transform = 'translateX(0)';
                    }, 10);
                }
                
                addContactForm.reset();
                const modal = bootstrap.Modal.getInstance(document.querySelector('#addContactModal'));
                if (modal) modal.hide();
            });
        }
    }

    displayContacts() {
        const container = document.querySelector('#contactsList');
        if (!container) return;
        
        if (this.contacts.length === 0) {
            container.innerHTML = '<p class="text-muted text-center">No hay contactos</p>';
            return;
        }

        let html = '';
        this.contacts.forEach(contact => {
            const initials = this.getInitials(contact.name);
            html += `
                <div class="contact-item d-flex justify-content-between align-items-center" data-name="${contact.name}">
                    <div class="d-flex align-items-center">
                        <div class="contact-avatar me-3">${initials}</div>
                        <div>
                            <div class="fw-bold">${contact.name}</div>
                            <small class="text-muted">${contact.account}</small>
                        </div>
                    </div>
                    <button class="btn btn-sm btn-outline-danger delete-contact" data-id="${contact.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
        });
        
        container.innerHTML = html;

        document.querySelectorAll('.contact-item').forEach(item => {
            item.addEventListener('click', (e) => {
                if (!e.target.closest('.delete-contact')) {
                    const name = item.getAttribute('data-name');
                    const recipientName = document.querySelector('#recipientName');
                    const searchContact = document.querySelector('#searchContact');
                    
                    if (recipientName) recipientName.value = name;
                    if (searchContact) searchContact.value = '';
                    
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                }
            });
        });

        document.querySelectorAll('.delete-contact').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(btn.getAttribute('data-id'));
                if (confirm('¿Estás seguro de eliminar este contacto?')) {
                    const contactItem = btn.closest('.contact-item');
                    if (contactItem) {
                        contactItem.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
                        contactItem.style.opacity = '0';
                        contactItem.style.transform = 'translateX(-20px)';
                        setTimeout(() => {
                            this.deleteContact(id);
                            this.displayContacts();
                            this.showToast('Contacto eliminado', 'info');
                        }, 300);
                    } else {
                        this.deleteContact(id);
                        this.displayContacts();
                        this.showToast('Contacto eliminado', 'info');
                    }
                }
            });
        });
    }

    showContactSuggestions(contacts) {
        const container = document.querySelector('#contactSuggestions');
        if (!container) return;
        
        if (contacts.length === 0) {
            container.innerHTML = '';
            return;
        }

        let html = '';
        contacts.forEach(contact => {
            html += `
                <a href="#" class="list-group-item list-group-item-action contact-suggestion" 
                   data-name="${contact.name}">
                    <div class="d-flex justify-content-between">
                        <div>
                            <strong>${contact.name}</strong>
                            <br>
                            <small class="text-muted">${contact.account}</small>
                        </div>
                    </div>
                </a>
            `;
        });
        
        container.innerHTML = html;

        document.querySelectorAll('.contact-suggestion').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const name = item.getAttribute('data-name');
                const recipientName = document.querySelector('#recipientName');
                const searchContact = document.querySelector('#searchContact');
                
                if (recipientName) recipientName.value = name;
                if (searchContact) searchContact.value = name;
                
                container.innerHTML = '';
            });
        });
    }

    setupTransactionsPage() {
        const transactionsList = document.querySelector('#transactionsList');
        if (transactionsList) {
            this.displayAllTransactions();
            this.calculateTotals();
        }

        const filterType = document.querySelector('#filterType');
        const sortOrder = document.querySelector('#sortOrder');
        const searchTransaction = document.querySelector('#searchTransaction');

        if (filterType) {
            filterType.addEventListener('change', () => {
                this.displayAllTransactions();
            });
        }

        if (sortOrder) {
            sortOrder.addEventListener('change', () => {
                this.displayAllTransactions();
            });
        }

        if (searchTransaction) {
            searchTransaction.addEventListener('input', () => {
                this.displayAllTransactions();
            });
        }
    }

    displayAllTransactions() {
        const container = document.querySelector('#transactionsList');
        if (!container) return;
        
        container.style.opacity = '0.5';
        
        let filtered = [...this.transactions];
        
        const filterType = document.querySelector('#filterType');
        if (filterType && filterType.value !== 'all') {
            filtered = filtered.filter(t => t.type === filterType.value);
        }

        const searchTransaction = document.querySelector('#searchTransaction');
        if (searchTransaction) {
            const searchQuery = searchTransaction.value.toLowerCase();
            if (searchQuery) {
                filtered = filtered.filter(t => 
                    t.description.toLowerCase().includes(searchQuery) ||
                    (t.recipient && t.recipient.toLowerCase().includes(searchQuery))
                );
            }
        }

        const sortOrder = document.querySelector('#sortOrder');
        if (sortOrder) {
            switch (sortOrder.value) {
                case 'oldest':
                    filtered.reverse();
                    break;
                case 'highest':
                    filtered.sort((a, b) => b.amount - a.amount);
                    break;
                case 'lowest':
                    filtered.sort((a, b) => a.amount - b.amount);
                    break;
            }
        }
        
        if (filtered.length === 0) {
            container.innerHTML = '<p class="text-muted text-center py-4">No se encontraron transacciones</p>';
            return;
        }

        let html = '';
        filtered.forEach(t => {
            const iconClass = this.getTransactionIconClass(t.type);
            const sign = t.type === 'deposit' || t.type === 'receive' ? '+' : '-';
            const amountClass = t.type === 'deposit' || t.type === 'receive' ? 'positive' : 'negative';
            
            html += `
                <div class="transaction-item ${t.type}">
                    <div class="d-flex justify-content-between align-items-center">
                        <div class="d-flex align-items-center flex-grow-1">
                            <div class="transaction-icon ${t.type} me-3">
                                <i class="${iconClass}"></i>
                            </div>
                            <div class="flex-grow-1">
                                <div class="fw-bold">${t.description}</div>
                                ${t.recipient ? `<small class="text-muted">A: ${t.recipient}</small><br>` : ''}
                                <small class="text-muted">${this.formatDate(t.date)}</small>
                            </div>
                        </div>
                        <div class="text-end">
                            <div class="fw-bold fs-5 transaction-amount ${amountClass}">
                                ${sign}$${t.amount.toLocaleString('es-CL')}
                            </div>
                            <small class="text-muted">Saldo: $${t.balanceAfter.toLocaleString('es-CL')}</small>
                        </div>
                    </div>
                </div>
            `;
        });
        
        container.innerHTML = html;
        
        setTimeout(() => {
            container.style.transition = 'opacity 0.3s ease';
            container.style.opacity = '1';
        }, 50);
    }

    calculateTotals() {
        const income = this.transactions
            .filter(t => t.type === 'deposit' || t.type === 'receive')
            .reduce((sum, t) => sum + t.amount, 0);
        
        const expense = this.transactions
            .filter(t => t.type === 'send')
            .reduce((sum, t) => sum + t.amount, 0);

        const totalIncome = document.querySelector('#totalIncome');
        const totalExpense = document.querySelector('#totalExpense');

        if (totalIncome) totalIncome.textContent = income.toLocaleString('es-CL');
        if (totalExpense) totalExpense.textContent = expense.toLocaleString('es-CL');
    }

    setupLogout() {
        const logoutBtn = document.querySelector('#logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                if (confirm('¿Estás seguro de cerrar sesión?')) {
                    this.logout();
                }
            });
        }
    }

    getTransactionIcon(type) {
        const icons = {
            'deposit': 'fas fa-plus-circle text-success',
            'send': 'fas fa-arrow-up text-danger',
            'receive': 'fas fa-arrow-down text-info'
        };
        return icons[type] || 'fas fa-question-circle';
    }

    getTransactionIconClass(type) {
        const icons = {
            'deposit': 'fas fa-plus',
            'send': 'fas fa-paper-plane',
            'receive': 'fas fa-download'
        };
        return icons[type] || 'fas fa-question';
    }

    getInitials(name) {
        return name
            .split(' ')
            .map(word => word[0])
            .join('')
            .toUpperCase()
            .substring(0, 2);
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleString('es-ES', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    showToast(message, type = 'info') {
        const colors = {
            'success': 'bg-success',
            'error': 'bg-danger',
            'warning': 'bg-warning',
            'info': 'bg-info'
        };

        const toastDiv = document.createElement('div');
        toastDiv.className = 'toast-notification';
        toastDiv.style.opacity = '0';
        toastDiv.style.transform = 'translateX(400px)';
        toastDiv.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
        toastDiv.innerHTML = `
            <div class="alert ${colors[type]} text-white alert-dismissible fade show" role="alert">
                <strong>${message}</strong>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="alert"></button>
            </div>
        `;

        document.body.appendChild(toastDiv);

        setTimeout(() => {
            toastDiv.style.opacity = '1';
            toastDiv.style.transform = 'translateX(0)';
        }, 10);

        setTimeout(() => {
            toastDiv.style.opacity = '0';
            toastDiv.style.transform = 'translateX(400px)';
            setTimeout(() => {
                toastDiv.remove();
            }, 300);
        }, 3000);
    }
}

const wallet = new AlkeWallet();

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        if (wallet.transactions.length === 0) {
            wallet.addTransaction('deposit', 5000, 'Depósito inicial');
            wallet.addTransaction('send', 500, 'Pago de servicios', 'Empresa XYZ');
            wallet.addTransaction('receive', 200, 'Transferencia recibida', 'Juan Pérez');
            wallet.saveToLocalStorage();
            wallet.updateUI();
        }
    });
} else {
    if (wallet.transactions.length === 0) {
        wallet.addTransaction('deposit', 5000, 'Depósito inicial');
        wallet.addTransaction('send', 500, 'Pago de servicios', 'Empresa XYZ');
        wallet.addTransaction('receive', 200, 'Transferencia recibida', 'Juan Pérez');
        wallet.saveToLocalStorage();
        wallet.updateUI();
    }
}