/* ============================================================
   Turismo Iguazú - Scripts del Panel de Administración
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ─── SIDEBAR TOGGLE ─── */
  const sidebar    = document.querySelector('.sidebar');
  const adminMain  = document.querySelector('.admin-main');
  const toggleBtn  = document.getElementById('sidebarToggle');
  const overlay    = document.getElementById('sidebarOverlay');

  if (toggleBtn && sidebar) {
    toggleBtn.addEventListener('click', () => {
      sidebar.classList.toggle('open');
      sidebar.classList.toggle('collapsed');
      if (adminMain) adminMain.classList.toggle('expanded');
      if (overlay) overlay.classList.toggle('show');
    });
  }
  if (overlay) {
    overlay.addEventListener('click', () => {
      sidebar.classList.remove('open');
      adminMain?.classList.remove('expanded');
      overlay.classList.remove('show');
    });
  }

  /* ─── SIDEBAR LINKS: marcar activo ─── */
  document.querySelectorAll('.sidebar-link[data-section]').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('active'));
      link.classList.add('active');
      // Cambiar título de página
      const title = link.dataset.title;
      const pageTitle = document.querySelector('.page-title');
      if (title && pageTitle) pageTitle.textContent = title;
      // Mostrar sección
      const section = link.dataset.section;
      document.querySelectorAll('.admin-section').forEach(s => s.classList.remove('active'));
      const target = document.getElementById(section);
      if (target) target.classList.add('active');
    });
  });

  /* ─── TABS ─── */
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const parent = btn.closest('.tabs-container') || btn.closest('.card');
      if (!parent) return;
      parent.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      parent.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      const target = parent.querySelector(`#${btn.dataset.tab}`);
      if (target) target.classList.add('active');
    });
  });

  /* ─── MODAL: NUEVO PAQUETE ─── */
  const modalOverlay  = document.getElementById('packageModalOverlay');
  const openModalBtns = document.querySelectorAll('[data-open-modal="packageModal"]');
  const closeModalBtn = document.getElementById('closePackageModal');
  const cancelBtn     = document.getElementById('cancelPackageModal');

  openModalBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      if (modalOverlay) modalOverlay.classList.add('open');
    });
  });
  [closeModalBtn, cancelBtn].forEach(btn => {
    btn?.addEventListener('click', () => {
      modalOverlay?.classList.remove('open');
      resetForm();
    });
  });
  modalOverlay?.addEventListener('click', e => {
    if (e.target === modalOverlay) {
      modalOverlay.classList.remove('open');
      resetForm();
    }
  });

  /* ─── MODAL: NUEVA RESERVA ─── */
  const reservaOverlay = document.getElementById('reservaModalOverlay');
  document.querySelectorAll('[data-open-modal="reservaModal"]').forEach(btn => {
    btn.addEventListener('click', () => reservaOverlay?.classList.add('open'));
  });
  document.getElementById('closeReservaModal')?.addEventListener('click', () => reservaOverlay?.classList.remove('open'));
  document.getElementById('cancelReservaModal')?.addEventListener('click', () => reservaOverlay?.classList.remove('open'));
  reservaOverlay?.addEventListener('click', e => { if (e.target === reservaOverlay) reservaOverlay.classList.remove('open'); });

  /* ─── FORMULARIO PAQUETE ─── */
  const packageForm = document.getElementById('packageForm');
  if (packageForm) {
    packageForm.addEventListener('submit', e => {
      e.preventDefault();
      const nombre     = document.getElementById('pkgNombre')?.value.trim();
      const precio     = document.getElementById('pkgPrecio')?.value;
      const descuento  = document.getElementById('pkgDescuento')?.value || 0;
      const categoria  = document.getElementById('pkgCategoria')?.value;
      const duracion   = document.getElementById('pkgDuracion')?.value;

      if (!nombre || !precio || !categoria) {
        showToast('Por favor completá todos los campos requeridos.', 'error');
        return;
      }

      const precioFinal = (parseFloat(precio) * (1 - parseFloat(descuento) / 100)).toFixed(0);
      addPackageRow({ nombre, precio, precioFinal, descuento, categoria, duracion, estado: 'active' });
      modalOverlay?.classList.remove('open');
      resetForm();
      showToast(`Paquete "${nombre}" creado exitosamente.`, 'success');
    });

    // Preview de descuento en tiempo real
    const precioInput    = document.getElementById('pkgPrecio');
    const descuentoInput = document.getElementById('pkgDescuento');
    const precioFinalEl  = document.getElementById('precioFinalPreview');
    const updatePreview  = () => {
      const p = parseFloat(precioInput?.value) || 0;
      const d = parseFloat(descuentoInput?.value) || 0;
      const final = p * (1 - d / 100);
      if (precioFinalEl) precioFinalEl.textContent = final > 0 ? `$${final.toFixed(0)}` : '—';
    };
    precioInput?.addEventListener('input', updatePreview);
    descuentoInput?.addEventListener('input', updatePreview);
  }

  /* ─── AGREGAR FILA A TABLA DE PAQUETES ─── */
  let pkgCount = 0;
  function addPackageRow({ nombre, precio, precioFinal, descuento, categoria, duracion, estado }) {
    pkgCount++;
    const tbody = document.querySelector('#tablaPaquetes tbody');
    if (!tbody) return;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>#P${String(pkgCount).padStart(3, '0')}</strong></td>
      <td>${escapeHtml(nombre)}</td>
      <td>${escapeHtml(categoria)}</td>
      <td>${duracion ? escapeHtml(duracion) + ' noches' : '—'}</td>
      <td><del style="color:#999">$${precio}</del> <strong style="color:var(--accent)">$${precioFinal}</strong></td>
      <td><span class="status-badge" style="background:rgba(231,76,60,.1);color:#e74c3c">-${descuento}% OFF</span></td>
      <td><span class="status-badge ${estado}">${estado === 'active' ? 'Activo' : 'Inactivo'}</span></td>
      <td>
        <button class="btn-edit" onclick="editRow(this)"><i class="fas fa-pencil-alt"></i></button>
        <button class="btn-danger" onclick="deleteRow(this)" style="margin-left:6px"><i class="fas fa-trash"></i></button>
      </td>
    `;
    tbody.prepend(tr);
    // Incrementar contador de paquetes
    const pkgCounter = document.querySelector('[data-counter="paquetes"]');
    if (pkgCounter) pkgCounter.textContent = parseInt(pkgCounter.textContent || 0) + 1;
  }

  function resetForm() {
    const form = document.getElementById('packageForm');
    if (form) form.reset();
    const precioFinalEl = document.getElementById('precioFinalPreview');
    if (precioFinalEl) precioFinalEl.textContent = '—';
  }

  /* ─── ELIMINAR FILA ─── */
  window.deleteRow = function(btn) {
    if (confirm('¿Estás seguro que querés eliminar este registro?')) {
      btn.closest('tr').remove();
      showToast('Registro eliminado.', 'info');
    }
  };

  /* ─── EDITAR FILA (simplificado) ─── */
  window.editRow = function(btn) {
    showToast('Función de edición disponible en versión completa.', 'info');
  };

  /* ─── CAMBIAR ESTADO DE RESERVA ─── */
  document.querySelectorAll('.status-select').forEach(sel => {
    sel.addEventListener('change', () => {
      showToast('Estado actualizado correctamente.', 'success');
    });
  });

  /* ─── BUSCAR EN TABLA ─── */
  const tableSearches = document.querySelectorAll('[data-table-search]');
  tableSearches.forEach(input => {
    input.addEventListener('input', () => {
      const tableId = input.dataset.tableSearch;
      const table   = document.getElementById(tableId);
      if (!table) return;
      const query = input.value.toLowerCase();
      table.querySelectorAll('tbody tr').forEach(row => {
        row.style.display = row.textContent.toLowerCase().includes(query) ? '' : 'none';
      });
    });
  });

  /* ─── ANIMAR BARRAS DEL GRÁFICO ─── */
  const barFills = document.querySelectorAll('.bar-fill[data-width]');
  const barObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        setTimeout(() => { el.style.width = el.dataset.width + '%'; }, 200);
        barObserver.unobserve(el);
      }
    });
  }, { threshold: 0.3 });
  barFills.forEach(b => { b.style.width = '0'; barObserver.observe(b); });

  /* ─── TOAST NOTIFICATIONS ─── */
  window.showToast = function(message, type = 'success') {
    const container = document.getElementById('toastContainer') || createToastContainer();
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    const icons = { success: 'fa-check-circle', error: 'fa-exclamation-circle', info: 'fa-info-circle', warning: 'fa-exclamation-triangle' };
    toast.innerHTML = `<i class="fas ${icons[type] || icons.info}"></i> ${escapeHtml(message)}`;
    container.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('show'));
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 400);
    }, 3500);
  };

  function createToastContainer() {
    const el = document.createElement('div');
    el.id = 'toastContainer';
    el.style.cssText = 'position:fixed;bottom:24px;left:50%;transform:translateX(-50%);z-index:9999;display:flex;flex-direction:column;gap:10px;align-items:center;';
    document.body.appendChild(el);
    // Estilos dinámicos
    const style = document.createElement('style');
    style.textContent = `
      .toast { background:#fff; border-radius:10px; padding:12px 22px; font-size:14px; font-family:'Montserrat',sans-serif; font-weight:600; box-shadow:0 4px 24px rgba(0,0,0,.15); display:flex; align-items:center; gap:10px; opacity:0; transform:translateY(20px); transition:all .35s ease; white-space:nowrap; }
      .toast.show { opacity:1; transform:translateY(0); }
      .toast-success { color:#27ae60; border-left:4px solid #27ae60; }
      .toast-error   { color:#e74c3c; border-left:4px solid #e74c3c; }
      .toast-info    { color:#3498db; border-left:4px solid #3498db; }
      .toast-warning { color:#f39c12; border-left:4px solid #f39c12; }
    `;
    document.head.appendChild(style);
    return el;
  }

  /* ─── ESCAPE HTML (seguridad) ─── */
  function escapeHtml(str) {
    const map = { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#039;' };
    return String(str).replace(/[&<>"']/g, m => map[m]);
  }

  /* ─── DARK MODE TOGGLE ─── */
  const darkToggle = document.getElementById('darkModeToggle');
  if (darkToggle) {
    const saved = localStorage.getItem('turismo-iguazu-dark');
    if (saved === 'true') document.body.classList.add('dark');
    darkToggle.addEventListener('click', () => {
      document.body.classList.toggle('dark');
      localStorage.setItem('turismo-iguazu-dark', document.body.classList.contains('dark'));
    });
  }

  /* ─── CONFIRMAR CIERRE DE SESIÓN ─── */
  document.querySelector('.logout-btn')?.addEventListener('click', e => {
    e.preventDefault();
    if (confirm('¿Estás seguro que querés cerrar sesión?')) {
      window.location.href = 'index.html';
    }
  });

});
