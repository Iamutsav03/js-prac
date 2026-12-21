import {
    renderPaginationBar,
    getStoredPageSize,
    setStoredPageSize
} from './pagination.js';

import { API_BASE_URL } from './config.js';
const REPORT_PAGE_SIZE_KEY = 'reportRowsPerPage';

const navReportBtn = document.querySelector('#navReportBtn');
const navExpensesBtn = document.querySelector('#navExpensesBtn');
const navIncomeBtn = document.querySelector('#navIncomeBtn');
const navLeaderboardBtn = document.querySelector('#navLeaderboardBtn');

const reportView = document.querySelector('#reportView');
const expensesView = document.querySelector('#expensesView');
const incomeView = document.querySelector('#incomeView');
const leaderboardView = document.querySelector('#leaderboardView');

const reportPeriodTabs = document.querySelector('#reportPeriodTabs');
const downloadReportBtn = document.querySelector('#downloadReportBtn');
const reportDownloadBanner = document.querySelector('#reportDownloadBanner');
const reportDownloadLink = document.querySelector('#reportDownloadLink');
const reportHistoryCard = document.querySelector('#reportHistoryCard');
const reportHistoryList = document.querySelector('#reportHistoryList');
const reportLocked = document.querySelector('#reportLocked');
const reportCard = document.querySelector('#reportCard');
const reportTableBody = document.querySelector('#reportTableBody');
const reportTableFoot = document.querySelector('#reportTableFoot');
const reportPagination = document.querySelector('#reportPagination');
const searchInput = document.querySelector('#searchInput');

let currentReportPeriod = 'all';
let currentReportPage = 1;
let reportRowsPerPage = getStoredPageSize(REPORT_PAGE_SIZE_KEY, 10);
let reportExpenses = [];
let reportIncomes = [];

function getStoredUser() {
    try {
        return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
        return null;
    }
}

function formatDateKey(value) {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return '0000-00-00';
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function formatDisplayDate(dateKey) {
    const [year, month, day] = dateKey.split('-');
    if (!year || !month || !day) return dateKey;
    return `${day}-${month}-${year}`;
}

function formatMoney(amount) {
    return Number(amount || 0).toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function showLockedReport() {
    reportLocked.hidden = false;
    reportCard.hidden = true;
    if (reportPeriodTabs) reportPeriodTabs.hidden = true;
    if (downloadReportBtn) downloadReportBtn.hidden = true;
    if (reportDownloadBanner) reportDownloadBanner.hidden = true;
    if (reportHistoryCard) reportHistoryCard.hidden = true;
    renderPaginationBar(reportPagination, { currentPage: 1, totalPages: 1, totalItems: 0 });
    reportTableBody.replaceChildren();
    reportTableFoot.replaceChildren();
}

function renderReportHistory(items) {
    if (!reportHistoryCard || !reportHistoryList) return;

    if (!items.length) {
        reportHistoryCard.hidden = true;
        reportHistoryList.replaceChildren();
        return;
    }

    reportHistoryCard.hidden = false;
    reportHistoryList.replaceChildren();

    items.forEach((item) => {
        const li = document.createElement('li');
        li.className = 'report-history-item';

        const link = document.createElement('a');
        link.className = 'report-history-link';
        link.href = item.fileUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = item.fileName || 'Download Report';

        const meta = document.createElement('span');
        meta.className = 'report-history-meta';
        meta.textContent = `${(item.period || 'all').toUpperCase()} • ${formatDisplayDate(formatDateKey(item.createdAt))}`;

        li.append(link, meta);
        reportHistoryList.appendChild(li);
    });
}

async function fetchReportHistory() {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
        const response = await axios.get(`${API_BASE_URL}/premium/report-history`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        const items = Array.isArray(response.data?.Data) ? response.data.Data : [];
        renderReportHistory(items);
    } catch {
        // Ignore history fetch errors so report table still works
    }
}

async function downloadReportFromS3() {
    const token = localStorage.getItem('token');
    if (!token) return;

    const originalText = downloadReportBtn.textContent;
    downloadReportBtn.disabled = true;
    downloadReportBtn.textContent = 'Generating...';

    try {
        const response = await axios.get(`${API_BASE_URL}/premium/download-report`, {
            params: { period: currentReportPeriod },
            headers: { Authorization: `Bearer ${token}` }
        });

        const fileUrl = response.data?.Data?.fileUrl;
        if (fileUrl && reportDownloadBanner && reportDownloadLink) {
            reportDownloadLink.href = fileUrl;
            reportDownloadBanner.hidden = false;
        }

        await fetchReportHistory();
    } catch (error) {
        alert(error.response?.data?.Message || 'Could not generate S3 report');
    } finally {
        downloadReportBtn.disabled = false;
        downloadReportBtn.textContent = originalText;
    }
}

function renderReportTable() {
    const query = searchInput?.value.trim().toLowerCase() || '';

    const entries = [
        ...reportIncomes.map((inc) => ({
            dateKey: formatDateKey(inc.incomeDate),
            description: inc.message || inc.source || 'Income',
            category: inc.source || 'Income',
            income: Number(inc.amount || 0),
            expense: 0
        })),
        ...reportExpenses.map((exp) => ({
            dateKey: formatDateKey(exp.expenseDate),
            description: exp.message || exp.expenseType || 'Expense',
            category: exp.expenseType || 'Other',
            income: 0,
            expense: Number(exp.expense || 0)
        }))
    ].filter((row) => {
        if (!query) return true;
        return `${row.description} ${row.category} ${formatDisplayDate(row.dateKey)}`.toLowerCase().includes(query);
    });

    reportTableBody.replaceChildren();
    reportTableFoot.replaceChildren();

    if (!entries.length) {
        const emptyRow = document.createElement('tr');
        const cell = document.createElement('td');
        cell.colSpan = 5;
        cell.style.textAlign = 'center';
        cell.style.padding = '32px';
        cell.style.color = 'var(--muted)';
        cell.textContent = query ? 'No matching records found.' : 'No income or expenses recorded for this period.';
        emptyRow.appendChild(cell);
        reportTableBody.appendChild(emptyRow);
        renderPaginationBar(reportPagination, { currentPage: 1, totalPages: 1, totalItems: 0 });
        return;
    }

    // Sort chronologically and compute grand totals across the entire period
    entries.sort((a, b) => a.dateKey.localeCompare(b.dateKey));

    let grandTotalIncome = 0;
    let grandTotalExpense = 0;
    entries.forEach((entry) => {
        grandTotalIncome += entry.income;
        grandTotalExpense += entry.expense;
    });

    const totalItems = entries.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / reportRowsPerPage));
    if (currentReportPage > totalPages) {
        currentReportPage = totalPages;
    }
    const startIndex = (currentReportPage - 1) * reportRowsPerPage;
    const pageEntries = entries.slice(startIndex, startIndex + reportRowsPerPage);

    const groupedByDate = new Map();
    pageEntries.forEach((entry) => {
        if (!groupedByDate.has(entry.dateKey)) {
            groupedByDate.set(entry.dateKey, []);
        }
        groupedByDate.get(entry.dateKey).push(entry);
    });

    groupedByDate.forEach((dayEntries, dateKey) => {
        let dayIncome = 0;
        let dayExpense = 0;

        dayEntries.forEach((entry) => {
            dayIncome += entry.income;
            dayExpense += entry.expense;

            const tr = document.createElement('tr');

            const dateTd = document.createElement('td');
            dateTd.textContent = formatDisplayDate(dateKey);

            const descTd = document.createElement('td');
            descTd.textContent = entry.description;

            const catTd = document.createElement('td');
            catTd.textContent = entry.category;

            const incTd = document.createElement('td');
            incTd.className = 'num-col';
            incTd.textContent = entry.income > 0 ? formatMoney(entry.income) : '';

            const expTd = document.createElement('td');
            expTd.className = 'num-col';
            expTd.textContent = entry.expense > 0 ? formatMoney(entry.expense) : '';

            tr.append(dateTd, descTd, catTd, incTd, expTd);
            reportTableBody.appendChild(tr);
        });

        // Show per-date subtotal rows only for Weekly and Monthly views
        if (currentReportPeriod === 'week' || currentReportPeriod === 'month') {
            const subRow = document.createElement('tr');
            subRow.className = 'report-subtotal-row';
            const subLabelTd = document.createElement('td');
            subLabelTd.colSpan = 3;
            subLabelTd.className = 'report-row-label';
            subLabelTd.textContent = `Subtotal (${formatDisplayDate(dateKey)})`;
            subRow.appendChild(subLabelTd);

            const subIncTd = document.createElement('td');
            subIncTd.className = 'num-col';
            subIncTd.textContent = formatMoney(dayIncome);

            const subExpTd = document.createElement('td');
            subExpTd.className = 'num-col';
            subExpTd.textContent = formatMoney(dayExpense);

            subRow.append(subIncTd, subExpTd);
            reportTableBody.appendChild(subRow);
        }
    });

    renderPaginationBar(reportPagination, {
        currentPage: currentReportPage,
        totalPages,
        totalItems,
        limit: reportRowsPerPage,
        onPageChange: (nextPage) => {
            currentReportPage = nextPage;
            renderReportTable();
        },
        onLimitChange: (nextLimit) => {
            reportRowsPerPage = nextLimit;
            setStoredPageSize(REPORT_PAGE_SIZE_KEY, nextLimit);
            currentReportPage = 1;
            renderReportTable();
        }
    });

    // Grand totals row
    const totalRow = document.createElement('tr');
    totalRow.className = 'report-total-row';
    const totalLabelTd = document.createElement('td');
    totalLabelTd.colSpan = 3;
    totalLabelTd.textContent = 'Total';
    totalRow.appendChild(totalLabelTd);

    const totalIncTd = document.createElement('td');
    totalIncTd.className = 'num-col report-income-total';
    totalIncTd.textContent = `₹${formatMoney(grandTotalIncome)}`;

    const totalExpTd = document.createElement('td');
    totalExpTd.className = 'num-col report-expense-total';
    totalExpTd.textContent = `₹${formatMoney(grandTotalExpense)}`;

    totalRow.append(totalIncTd, totalExpTd);
    reportTableFoot.appendChild(totalRow);

    // Savings row
    const savings = grandTotalIncome - grandTotalExpense;
    const savingsRow = document.createElement('tr');
    savingsRow.className = `report-savings-row${savings < 0 ? ' is-negative' : ''}`;

    const savingsTd = document.createElement('td');
    savingsTd.colSpan = 5;
    savingsTd.textContent = `Savings = ₹${formatMoney(savings)}`;

    savingsRow.appendChild(savingsTd);
    reportTableFoot.appendChild(savingsRow);
}

async function loadReport() {
    const token = localStorage.getItem('token');
    const user = getStoredUser();

    if (!token || !user?.isPremium) {
        reportExpenses = [];
        reportIncomes = [];
        showLockedReport();
        return;
    }

    reportLocked.hidden = true;
    reportCard.hidden = false;
    if (reportPeriodTabs) reportPeriodTabs.hidden = false;
    if (downloadReportBtn) downloadReportBtn.hidden = false;

    try {
        const [expenseRes, incomeRes] = await Promise.all([
            axios.get(`${API_BASE_URL}/expense`, {
                params: { period: currentReportPeriod },
                headers: { Authorization: `Bearer ${token}` }
            }),
            axios.get(`${API_BASE_URL}/income`, {
                params: { period: currentReportPeriod },
                headers: { Authorization: `Bearer ${token}` }
            })
        ]);

        reportExpenses = Array.isArray(expenseRes.data?.Data) ? expenseRes.data.Data : [];
        reportIncomes = Array.isArray(incomeRes.data?.Data) ? incomeRes.data.Data : [];
        renderReportTable();
        fetchReportHistory();
    } catch (error) {
        reportExpenses = [];
        reportIncomes = [];
        renderReportTable();
    }
}

function setActiveReportTab(period) {
    currentReportPeriod = period;
    currentReportPage = 1;
    reportPeriodTabs?.querySelectorAll('.period-tab').forEach((btn) => {
        const isActive = btn.dataset.period === period;
        btn.classList.toggle('is-active', isActive);
        btn.setAttribute('aria-selected', String(isActive));
    });
}

navReportBtn?.addEventListener('click', () => {
    navReportBtn.classList.add('is-active');
    navExpensesBtn?.classList.remove('is-active');
    navIncomeBtn?.classList.remove('is-active');
    navLeaderboardBtn?.classList.remove('is-active');

    reportView.hidden = false;
    if (expensesView) expensesView.hidden = true;
    if (incomeView) incomeView.hidden = true;
    if (leaderboardView) leaderboardView.hidden = true;

    setActiveReportTab('all');
    loadReport();
});

reportPeriodTabs?.querySelectorAll('.period-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
        setActiveReportTab(tab.dataset.period || 'all');
        loadReport();
    });
});

downloadReportBtn?.addEventListener('click', downloadReportFromS3);

searchInput?.addEventListener('input', () => {
    if (!reportView.hidden && !reportCard.hidden) {
        currentReportPage = 1;
        renderReportTable();
    }
});

window.addEventListener('auth:login', () => {
    if (!reportView.hidden) {
        loadReport();
    }
});

window.addEventListener('auth:logout', () => {
    reportExpenses = [];
    reportIncomes = [];
    if (!reportView.hidden) {
        showLockedReport();
    }
});
