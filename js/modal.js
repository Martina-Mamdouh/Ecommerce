

export function showModal(type = 'success', title, message, onClose) {
  const existing = document.getElementById('customModal');
  if (existing) existing.remove();

  const icons = {
    success: '<i class="fa-solid fa-circle-check"></i>',
    error: '<i class="fa-solid fa-circle-exclamation"></i>',
    info: '<i class="fa-solid fa-circle-info"></i>',
    warning: '<i class="fa-solid fa-triangle-exclamation"></i>'
  };

  const colors = {
    success: 'var(--success)',
    error: 'var(--danger)',
    info: 'var(--primary)',
    warning: 'var(--accent)'
  };

  const modal = document.createElement('div');
  modal.id = 'customModal';
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal-box modal-${type}">
      <div class="modal-icon" style="color: ${colors[type]}">
        ${icons[type] || icons.info}
      </div>
      <h3 class="modal-title">${title}</h3>
      <p class="modal-message">${message}</p>
      <button class="modal-btn">OK</button>
    </div>
  `;

  document.body.appendChild(modal);

  const closeModal = () => {
    modal.classList.add('modal-closing');
    setTimeout(() => {
      modal.remove();
      if (typeof onClose === 'function') onClose();
    }, 300);
  };

  modal.querySelector('.modal-btn').addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', function escHandler(e) {
    if (e.key === 'Escape') {
      closeModal();
      document.removeEventListener('keydown', escHandler);
    }
  });

  requestAnimationFrame(() => modal.classList.add('modal-show'));
}
