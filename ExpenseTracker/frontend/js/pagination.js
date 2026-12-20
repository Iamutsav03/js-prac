export function renderPaginationBar(container, { currentPage, totalPages, totalItems, onPageChange }) {
    if (!container) return;

    if (!totalItems || totalPages <= 1) {
        container.hidden = true;
        container.replaceChildren();
        return;
    }

    container.hidden = false;
    container.replaceChildren();

    const info = document.createElement('span');
    info.className = 'pagination-info';
    info.textContent = `Page ${currentPage} of ${totalPages} (${totalItems} items)`;

    const actions = document.createElement('div');
    actions.className = 'pagination-actions';

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'button button-quiet pagination-btn';
    prevBtn.textContent = 'Previous';
    prevBtn.disabled = currentPage <= 1;
    prevBtn.addEventListener('click', () => onPageChange(currentPage - 1));

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'button button-quiet pagination-btn';
    nextBtn.textContent = 'Next';
    nextBtn.disabled = currentPage >= totalPages;
    nextBtn.addEventListener('click', () => onPageChange(currentPage + 1));

    actions.append(prevBtn, nextBtn);
    container.append(info, actions);
}
