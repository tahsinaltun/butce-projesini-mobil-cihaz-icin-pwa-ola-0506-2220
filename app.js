let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
let currentFilter = 'all';
let deferredPrompt = null;

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

const categoryNames = {
  'maas': 'Maaş',
  'freelance': 'Freelance',
  'yatirim': 'Yatırım',
  'diger-gelir': 'Diğer Gelir',
  'yiyecek': 'Yiyecek',
  'ulasim': 'Ulaşım',
  'fatura': 'Fatura',
  'alisveris': 'Alışveriş',
  'eglence': 'Eğlence',
  'saglik': 'Sağlık',
  'diger-gider': 'Diğer Gider'
};

const incomeCategories = ['maas', 'freelance', 'yatirim', 'diger-gelir'];

function formatCurrency(amount) {
  return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(amount);
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('tr-TR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function saveTransactions() {
  localStorage.setItem('transactions', JSON.stringify(transactions));
}

function updateBalance() {
  const income = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const expense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const total = income - expense;

  $('#totalBudget').textContent = formatCurrency(total);
  $('#totalIncome').textContent = formatCurrency(income);
  $('#totalExpense').textContent = formatCurrency(expense);
}

function renderTransactions() {
  const list = $('#transactionList');
  const filtered = currentFilter === 'all' ? transactions : transactions.filter(t => t.type === currentFilter);

  if (filtered.length === 0) {
    list.innerHTML = '<li class="empty-state">Henüz işlem yok</li>';
    return;
  }

  list.innerHTML = filtered.slice().reverse().map(t => `
    <li data-id="${t.id}">
      <div class="tx-info">
        <div class="tx-category">${categoryNames[t.category] || t.category}</div>
        ${t.description ? `<div class="tx-desc">${t.description}</div>` : ''}
        <div class="tx-date">${formatDate(t.date)}</div>
      </div>
      <span class="tx-amount ${t.type}">${t.type === 'income' ? '+' : '-'}${formatCurrency(t.amount)}</span>
      <button class="tx-delete" data-id="${t.id}">&times;</button>
    </li>
  `).join('');
}

function addTransaction(e) {
  e.preventDefault();

  const type = $('#type').value;
  const category = $('#category').value;
  const amount = parseFloat($('#amount').value);
  const description = $('#description').value.trim();

  if (!amount || amount <= 0) return;

  const transaction = {
    id: Date.now().toString(),
    type,
    category,
    amount,
    description,
    date: new Date().toISOString()
  };

  transactions.push(transaction);
  saveTransactions();
  updateBalance();
  renderTransactions();

  $('#transactionForm').reset();
}

function deleteTransaction(id) {
  transactions = transactions.filter(t => t.id !== id);
  saveTransactions();
  updateBalance();
  renderTransactions();
}

function clearAllTransactions() {
  if (confirm('Tüm işlemler silinecek. Emin misiniz?')) {
    transactions = [];
    saveTransactions();
    updateBalance();
    renderTransactions();
  }
}

$('#type').addEventListener('change', (e) => {
  const categorySelect = $('#category');
  const categories = e.target.value === 'income' ? incomeCategories : Object.keys(categoryNames).filter(c => !incomeCategories.includes(c));
  categorySelect.innerHTML = categories.map(c => `<option value="${c}">${categoryNames[c]}</option>`).join('');
});

$('#transactionForm').addEventListener('submit', addTransaction);

$('#transactionList').addEventListener('click', (e) => {
  if (e.target.classList.contains('tx-delete')) {
    deleteTransaction(e.target.dataset.id);
  }
});

$('#clearAll').addEventListener('click', clearAllTransactions);

$$('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    $$('.nav-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.view;
    renderTransactions();
  });
});

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js');
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  $('#installBtn').classList.remove('hidden');
});

$('#installBtn').addEventListener('click', async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  const { outcome } = await deferredPrompt.userChoice;
  if (outcome === 'accepted') {
    $('#installBtn').classList.add('hidden');
  }
  deferredPrompt = null;
});

updateBalance();
renderTransactions();
