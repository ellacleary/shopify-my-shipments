/* global React */
const { useState, useMemo } = React;

/* ----- Status → Skid Badge mapping -----
   Solid = high-emphasis live/terminal-strong states.
   Outline = lower-emphasis draft / passive states. */
const STATUS = {
  Active:    { label: 'active',    color: 'blue',   solid: true },
  Booked:    { label: 'booked',    color: 'green',  solid: true },
  Completed: { label: 'completed', color: 'green',  solid: false },
  onHold:    { label: 'on hold',   color: 'orange', solid: true },
  Saved:     { label: 'saved',     color: 'blue',   solid: false },
  Closed:    { label: 'closed',    color: 'red',    solid: true },
  Archived:  { label: 'archived',  color: 'red',    solid: false },
  Deleted:   { label: 'deleted',   color: 'red',    solid: true },
};
const STATUS_ORDER = ['Active', 'Booked', 'Completed', 'onHold', 'Saved', 'Closed', 'Archived', 'Deleted'];
const PAGE_SIZE = 20;

function Badge({ status }) {
  const s = STATUS[status];
  const cls = ['skid-badge', 'skid-badge--lg', 'skid-badge--' + s.color];
  if (s.solid) cls.push('skid-badge--solid');
  return React.createElement('span', { className: cls.join(' ') }, s.label);
}

function Icon({ name, size }) {
  const sz = size || 18;
  const paths = {
    search: 'M11 11m-8 0a8 8 0 1 0 16 0a8 8 0 1 0 -16 0 M21 21l-4.35-4.35',
  };
  const common = { width: sz, height: sz, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };
  if (name === 'search') {
    return React.createElement('svg', common,
      React.createElement('circle', { cx: 11, cy: 11, r: 8 }),
      React.createElement('line', { x1: 21, y1: 21, x2: 16.65, y2: 16.65 }));
  }
  if (name === 'x') {
    return React.createElement('svg', common,
      React.createElement('line', { x1: 18, y1: 6, x2: 6, y2: 18 }),
      React.createElement('line', { x1: 6, y1: 6, x2: 18, y2: 18 }));
  }
  if (name === 'chevL') return React.createElement('svg', common, React.createElement('polyline', { points: '15 18 9 12 15 6' }));
  if (name === 'chevR') return React.createElement('svg', common, React.createElement('polyline', { points: '9 18 15 12 9 6' }));
  if (name === 'eye') {
    return React.createElement('svg', common,
      React.createElement('path', { d: 'M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z' }),
      React.createElement('circle', { cx: 12, cy: 12, r: 3 }));
  }
  if (name === 'truck') {
    return React.createElement('svg', common,
      React.createElement('path', { d: 'M14 18V6a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h2' }),
      React.createElement('path', { d: 'M14 9h4l4 4v4a1 1 0 0 1-1 1h-2' }),
      React.createElement('circle', { cx: 7.5, cy: 18.5, r: 1.5 }),
      React.createElement('circle', { cx: 17.5, cy: 18.5, r: 1.5 }));
  }
  return null;
}

/* Sort glyph in headers */
function SortGlyph({ state }) {
  // state: 'asc' | 'desc' | null
  return React.createElement('span', { className: 'sort-glyph' + (state ? ' is-active' : '') },
    React.createElement('svg', { width: 14, height: 14, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' },
      React.createElement('polyline', { points: '8 9 12 5 16 9', opacity: state === 'desc' ? 0.25 : 1 }),
      React.createElement('polyline', { points: '8 15 12 19 16 15', opacity: state === 'asc' ? 0.25 : 1 })));
}

function money(n) {
  if (n == null) return null;
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function pageList(current, total) {
  if (total <= 7) return Array.from({ length: total }, function (_, i) { return i + 1; });
  const out = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) out.push('…');
  for (let i = start; i <= end; i++) out.push(i);
  if (end < total - 1) out.push('…');
  out.push(total);
  return out;
}

function App() {
  const data = window.SHIPMENTS;
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sort, setSort] = useState({ key: 'posted', dir: 'desc' });
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState({});

  // Metrics from the full dataset
  const activeCount = data.filter(function (d) { return d.status === 'Active'; }).length;
  const rated = data.filter(function (d) { return d.rate != null; });
  const avgRate = rated.length ? rated.reduce(function (s, d) { return s + d.rate; }, 0) / rated.length : 0;

  const filtered = useMemo(function () {
    const q = query.trim().toLowerCase();
    let rows = data.filter(function (d) {
      if (statusFilter !== 'All' && d.status !== statusFilter) return false;
      if (!q) return true;
      return [d.shipmentId, d.shopifyId, d.title, d.goods, d.pickup.city, d.delivery.city]
        .join(' ').toLowerCase().indexOf(q) !== -1;
    });
    const { key, dir } = sort;
    const mult = dir === 'asc' ? 1 : -1;
    rows = rows.slice().sort(function (a, b) {
      let av, bv;
      if (key === 'rate') { av = a.rate == null ? -1 : a.rate; bv = b.rate == null ? -1 : b.rate; }
      else if (key === 'uship') { av = a.uship == null ? -1 : a.uship; bv = b.uship == null ? -1 : b.uship; }
      else if (key === 'pickup') { av = a.pickup.city; bv = b.pickup.city; }
      else if (key === 'delivery') { av = a.delivery.city; bv = b.delivery.city; }
      else if (key === 'status') { av = STATUS_ORDER.indexOf(a.status); bv = STATUS_ORDER.indexOf(b.status); }
      else if (key === 'posted') { av = a.posted === '—' ? '' : a.posted; bv = b.posted === '—' ? '' : b.posted; }
      else { av = a[key]; bv = b[key]; }
      if (typeof av === 'string') { return av.localeCompare(bv) * mult; }
      return (av - bv) * mult;
    });
    return rows;
  }, [data, query, statusFilter, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const curPage = Math.min(page, totalPages);
  const start = (curPage - 1) * PAGE_SIZE;
  const visible = filtered.slice(start, start + PAGE_SIZE);

  function onSort(key) {
    setSort(function (prev) {
      if (prev.key === key) return { key: key, dir: prev.dir === 'asc' ? 'desc' : 'asc' };
      return { key: key, dir: 'asc' };
    });
    setPage(1);
  }
  function resetPage(fn) { return function (v) { fn(v); setPage(1); }; }

  const visibleIds = visible.map(function (d) { return d.shipmentId + d.shopifyId; });
  const allChecked = visible.length > 0 && visibleIds.every(function (id) { return selected[id]; });

  const cols = [
    { key: 'shipmentId', label: 'Shipment ID', sortable: true, w: 132 },
    { key: 'shopifyId', label: 'Shopify ID', sortable: true, w: 92 },
    { key: 'title', label: 'Shipment Title', sortable: true, w: 200 },
    { key: 'pickup', label: 'Pickup', sortable: true, w: 132 },
    { key: 'delivery', label: 'Delivery', sortable: true, w: 132 },
    { key: 'goods', label: 'Goods', sortable: false, w: 220 },
    { key: 'uship', label: 'uShip Cost', sortable: true, w: 96, num: true },
    { key: 'rate', label: 'Shipment Rate', sortable: true, w: 116, num: true },
    { key: 'status', label: 'Status', sortable: true, w: 116 },
  ];

  return React.createElement('div', { className: 'app' },
    /* ---- App header: uShip logo + title ---- */
    React.createElement('div', { className: 'app-head' },
      React.createElement('div', { className: 'app-head__brand' },
        React.createElement('img', { src: 'ds/assets/uship-logo-blue.svg', alt: 'uShip', className: 'app-logo' }),
        React.createElement('span', { className: 'app-head__divider' }),
        React.createElement('h1', { className: 'app-head__title' }, 'My Shipments')
      ),
      React.createElement('button', { className: 'skid-btn skid-btn--tertiary skid-btn--md' }, 'Bulk Update Tracking Details')
    ),

    /* ---- Metrics ---- */
    React.createElement('div', { className: 'metrics' },
      React.createElement('div', { className: 'skid-metric skid-card--metric' },
        React.createElement('div', { className: 'skid-metric__title' }, 'Active Shipments'),
        React.createElement('div', { className: 'skid-metric__stat' },
          React.createElement('div', { className: 'skid-metric__value' }, String(activeCount)),
          React.createElement('div', { className: 'skid-metric__delta skid-metric__delta--up' }, '+ 12%'))),
      React.createElement('div', { className: 'skid-metric skid-card--metric' },
        React.createElement('div', { className: 'skid-metric__title' }, 'Avg Ship Price'),
        React.createElement('div', { className: 'skid-metric__stat' },
          React.createElement('div', { className: 'skid-metric__value' }, money(avgRate)),
          React.createElement('div', { className: 'skid-metric__delta skid-metric__delta--up' }, '+ 4%')))
    ),

    /* ---- Toolbar: search + status filter ---- */
    React.createElement('div', { className: 'toolbar' },
      React.createElement('div', { className: 'skid-search', style: { maxWidth: 320 } },
        React.createElement('div', { className: 'skid-search__control', 'data-focus': query ? '1' : null },
          React.createElement('span', { className: 'skid-search__icon' }, React.createElement(Icon, { name: 'search', size: 20 })),
          React.createElement('input', {
            placeholder: 'Search shipments, IDs, cities…',
            value: query,
            onChange: function (e) { resetPage(setQuery)(e.target.value); },
          }),
          query ? React.createElement('button', { className: 'skid-search__clear', 'aria-label': 'Clear search', onClick: function () { resetPage(setQuery)(''); } }, React.createElement(Icon, { name: 'x' })) : null
        )
      ),
      React.createElement('div', { className: 'filter' },
        React.createElement('label', { className: 'filter__label' }, 'Status'),
        React.createElement('select', {
          className: 'skid-input skid-select filter__select',
          value: statusFilter,
          onChange: function (e) { resetPage(setStatusFilter)(e.target.value); },
        },
          React.createElement('option', { value: 'All' }, 'All statuses'),
          STATUS_ORDER.map(function (s) {
            return React.createElement('option', { key: s, value: s }, STATUS[s].label.replace(/^./, function (c) { return c.toUpperCase(); }));
          })
        )
      ),
      React.createElement('div', { className: 'toolbar__spacer' }),
      React.createElement('div', { className: 'toolbar__count' }, filtered.length + ' shipment' + (filtered.length === 1 ? '' : 's'))
    ),

    /* ---- Table ---- */
    React.createElement('div', { className: 'table-card' },
      React.createElement('div', { className: 'table-scroll' },
        React.createElement('table', { className: 'ship-table' },
          React.createElement('thead', null,
            React.createElement('tr', null,
              React.createElement('th', { className: 'col-check' },
                React.createElement('label', { className: 'skid-checkbox' },
                  React.createElement('input', {
                    type: 'checkbox',
                    checked: allChecked,
                    onChange: function (e) {
                      const next = Object.assign({}, selected);
                      visibleIds.forEach(function (id) { if (e.target.checked) next[id] = true; else delete next[id]; });
                      setSelected(next);
                    },
                  }),
                  React.createElement('span', { className: 'skid-checkbox__box' },
                    React.createElement('svg', { className: 'check', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' }, React.createElement('polyline', { points: '20 6 9 17 4 12' }))))),
              cols.map(function (c) {
                const active = sort.key === c.key;
                return React.createElement('th', {
                  key: c.key,
                  className: (c.sortable ? 'is-sortable' : '') + (c.num ? ' col-num' : '') + (active ? ' is-active' : ''),
                  style: { minWidth: c.w },
                  onClick: c.sortable ? function () { onSort(c.key); } : null,
                },
                  React.createElement('span', { className: 'th-inner' },
                    React.createElement('span', null, c.label),
                    c.sortable ? React.createElement(SortGlyph, { state: active ? sort.dir : null }) : null));
              }),
              React.createElement('th', { className: 'col-view', 'aria-label': 'View' })
            )
          ),
          React.createElement('tbody', null,
            visible.length === 0
              ? React.createElement('tr', null, React.createElement('td', { colSpan: cols.length + 2, className: 'empty' }, 'No shipments match your search.'))
              : visible.map(function (d) {
                  const id = d.shipmentId + d.shopifyId;
                  return React.createElement('tr', { key: id, className: selected[id] ? 'is-selected' : '' },
                    React.createElement('td', { className: 'col-check' },
                      React.createElement('label', { className: 'skid-checkbox' },
                        React.createElement('input', {
                          type: 'checkbox',
                          checked: !!selected[id],
                          onChange: function (e) {
                            const next = Object.assign({}, selected);
                            if (e.target.checked) next[id] = true; else delete next[id];
                            setSelected(next);
                          },
                        }),
                        React.createElement('span', { className: 'skid-checkbox__box' },
                          React.createElement('svg', { className: 'check', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' }, React.createElement('polyline', { points: '20 6 9 17 4 12' }))))),
                    React.createElement('td', { className: 'cell-id skid-num-sm' }, React.createElement('span', { className: 'id-pre' }, 'ID:'), ' ' + d.shipmentId),
                    React.createElement('td', { className: 'skid-num-sm cell-muted' }, d.shopifyId),
                    React.createElement('td', { className: 'cell-title' }, d.title),
                    React.createElement('td', null,
                      React.createElement('div', { className: 'loc' }, d.pickup.city),
                      React.createElement('div', { className: 'loc-sub' }, d.pickup.zip + ' · US')),
                    React.createElement('td', null,
                      React.createElement('div', { className: 'loc' }, d.delivery.city),
                      React.createElement('div', { className: 'loc-sub' }, d.delivery.zip + ' · US')),
                    React.createElement('td', { className: 'cell-goods' },
                      React.createElement('div', { className: 'goods-count' }, d.items + (d.items === 1 ? ' item' : ' items')),
                      React.createElement('div', { className: 'goods-desc' }, d.goods)),
                    React.createElement('td', { className: 'col-num skid-num-sm' }, d.uship == null ? React.createElement('span', { className: 'na' }, 'N/A') : money(d.uship)),
                    React.createElement('td', { className: 'col-num skid-num-sm' }, d.rate == null ? React.createElement('span', { className: 'na' }, 'N/A') : React.createElement('strong', null, money(d.rate))),
                    React.createElement('td', null, React.createElement(Badge, { status: d.status })),
                    React.createElement('td', { className: 'col-view' },
                      React.createElement('button', { className: 'view-btn', 'aria-label': 'View shipment ' + d.shipmentId }, React.createElement(Icon, { name: 'eye', size: 18 })))
                  );
                })
          )
        )
      ),

      /* ---- Footer: pagination ---- */
      React.createElement('div', { className: 'table-foot' },
        React.createElement('nav', { className: 'skid-pagination', 'aria-label': 'Pagination' },
          React.createElement('button', { className: 'skid-pagination__nav', disabled: curPage === 1, 'aria-label': 'Previous', onClick: function () { setPage(Math.max(1, curPage - 1)); } }, React.createElement(Icon, { name: 'chevL' })),
          pageList(curPage, totalPages).map(function (p, i) {
            if (p === '…') return React.createElement('span', { key: 'e' + i, className: 'skid-pagination__ellipsis' }, '…');
            return React.createElement('button', { key: p, className: 'skid-pagination__page', 'aria-current': p === curPage ? 'page' : null, onClick: function () { setPage(p); } }, String(p));
          }),
          React.createElement('button', { className: 'skid-pagination__nav', disabled: curPage === totalPages, 'aria-label': 'Next', onClick: function () { setPage(Math.min(totalPages, curPage + 1)); } }, React.createElement(Icon, { name: 'chevR' })),
          React.createElement('span', { className: 'skid-pagination__summary' },
            filtered.length === 0 ? '0 shipments' : (start + 1) + '–' + Math.min(start + PAGE_SIZE, filtered.length) + ' of ' + filtered.length + ' shipments')
        )
      )
    )
  );
}

ReactDOM.createRoot(document.getElementById('app-root')).render(React.createElement(App));
