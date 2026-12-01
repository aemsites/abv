/**
 * Start widget: one domain field, several ways in.
 *
 * Authoring:
 * - a row with four cells is one way in: tab label | sentence | button label | "learn more" link
 * - an optional fifth cell holds a link to the page that takes over, for example
 *   https://sitesoptimizer.live/agent-ready. The visitor is sent there with ?domain=<bare host>.
 * - a row with two cells is a setting: Label, Placeholder, Hint, Error, Legend or Confirmation
 * - a row with one cell is the note shown under the field (for example a privacy line)
 *
 * Any link on the page that points at #<tab label as a slug> (#check-my-site, #migrate, …)
 * jumps to the widget and selects that way in.
 *
 * A way in without a hand-over link is a stub: it validates the domain and confirms,
 * and nothing is sent.
 *
 * @ew-exempt <p> tab label (cell 1) — rendered inside the tab control
 * @ew-exempt <p> button label (cell 3) — rendered inside the submit button
 * @ew-exempt <p> setting rows (two cells) — configuration, shown as field label, hint and messages
 */

function slug(text) {
  return text.toLowerCase().replace(/[^0-9a-z]+/g, '-').replace(/^-+|-+$/g, '');
}

const DEFAULTS = {
  label: 'My website domain',
  placeholder: 'e.g. example.com',
  hint: 'A domain like example.com or a full URL.',
  error: 'Enter a domain like example.com.',
  legend: 'Where do you want to start?',
  confirmation: '{action}: you entered {domain}. Nothing was sent: this preview is not connected yet.',
};

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

// The hand-over address in a cell: a link's href or plain text, http(s) only.
function handover(cell) {
  if (!cell) return null;
  const link = cell.querySelector('a');
  const value = ((link && link.getAttribute('href')) || cell.textContent).trim();
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) ? url : null;
  } catch (e) {
    return null;
  }
}

/**
 * @param {Element} block The start block element
 */
export default function decorate(block) {
  const settings = { ...DEFAULTS };
  const modes = [];
  const notes = [];

  [...block.children].forEach((row) => {
    const cells = [...row.children];
    if (cells.length >= 4) {
      modes.push({
        label: cells[0].textContent.trim(),
        line: cells[1],
        action: cells[2].textContent.trim(),
        learn: cells[3],
        target: handover(cells[4]),
      });
    } else if (cells.length === 2) {
      const key = slug(cells[0].textContent);
      if (key in settings) settings[key] = cells[1].textContent.trim();
    } else if (cells.length === 1 && cells[0].textContent.trim()) {
      notes.push(cells[0]);
    }
  });
  if (!modes.length) return;

  const form = el('form', 'start-form');
  form.noValidate = true;

  const fieldset = el('fieldset', 'start-modes');
  fieldset.append(el('legend', 'visually-hidden', settings.legend));
  const thumb = el('span', 'start-thumb');
  thumb.setAttribute('aria-hidden', 'true');
  fieldset.append(thumb);
  const lines = el('div', 'start-lines');
  const learns = el('div', 'start-learn');

  modes.forEach((mode, i) => {
    mode.slug = slug(mode.label);
    mode.radio = el('input');
    mode.radio.type = 'radio';
    mode.radio.name = 'intent';
    mode.radio.value = mode.slug;
    mode.radio.id = `start-mode-${mode.slug}`;
    mode.radio.checked = i === 0;
    const label = el('label', '', mode.label);
    label.htmlFor = mode.radio.id;
    mode.tab = label;
    fieldset.append(mode.radio, label);
    mode.actionLabel = el('span', 'start-action', mode.action);

    mode.line.className = 'start-line';
    mode.learn.className = 'start-learn-item';
    lines.append(mode.line);
    learns.append(mode.learn);
  });

  const input = el('input');
  input.type = 'text';
  input.name = 'domain';
  input.id = 'start-domain';
  input.inputMode = 'url';
  input.autocomplete = 'url';
  input.autocapitalize = 'none';
  input.spellcheck = false;
  input.placeholder = settings.placeholder;
  input.setAttribute('aria-describedby', 'start-hint');

  const fieldLabel = el('label', '', settings.label);
  fieldLabel.htmlFor = input.id;
  const labelRow = el('div', 'start-labelrow');
  labelRow.append(fieldLabel, learns);

  const button = el('button', 'button primary');
  button.type = 'submit';
  button.append(...modes.map((mode) => mode.actionLabel));
  const fieldRow = el('div', 'start-row');
  fieldRow.append(input, button);

  const hint = el('p', 'start-hint', settings.hint);
  hint.id = 'start-hint';

  form.append(fieldset, lines, labelRow, fieldRow, hint);
  notes.forEach((note) => {
    note.className = 'start-note';
    form.append(note);
  });

  let current = modes[0];
  // the dark pill slides to the selected tab
  const moveThumb = () => {
    const { tab } = current;
    if (!tab.offsetWidth) return;
    thumb.style.width = `${tab.offsetWidth}px`;
    thumb.style.transform = `translateX(${tab.offsetLeft}px)`;
  };
  const select = (mode) => {
    current = mode;
    modes.forEach((m) => {
      const active = m === mode;
      m.radio.checked = active;
      m.line.classList.toggle('is-active', active);
      m.actionLabel.classList.toggle('is-active', active);
      m.learn.hidden = !active;
    });
    form.dataset.intent = mode.slug;
    moveThumb();
  };
  modes.forEach((mode) => mode.radio.addEventListener('change', () => select(mode)));
  select(modes[0]);
  if (window.ResizeObserver) {
    const observer = new ResizeObserver(() => {
      moveThumb();
      // animate only after the first placement
      requestAnimationFrame(() => form.classList.add('is-ready'));
    });
    observer.observe(fieldset);
    modes.forEach((mode) => observer.observe(mode.tab));
  } else {
    form.classList.add('no-thumb');
  }

  const resetHint = () => {
    input.removeAttribute('aria-invalid');
    hint.removeAttribute('role');
    hint.classList.remove('start-error');
    hint.textContent = settings.hint;
  };
  input.addEventListener('input', resetHint);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const raw = input.value.trim();
    let host = '';
    try {
      host = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`).hostname;
    } catch (e) {
      host = '';
    }
    if (!raw || !/^([a-z0-9-]+\.)+[a-z]{2,}$/i.test(host)) {
      input.setAttribute('aria-invalid', 'true');
      hint.setAttribute('role', 'alert');
      hint.classList.add('start-error');
      hint.textContent = settings.error;
      input.focus();
      return;
    }
    if (current.target) {
      const url = new URL(current.target);
      url.searchParams.set('domain', host.toLowerCase());
      button.disabled = true;
      window.location.assign(url);
      return;
    }
    const done = el('p', 'start-done');
    done.setAttribute('role', 'status');
    done.tabIndex = -1;
    const [before, after = ''] = settings.confirmation.replace('{action}', current.action).split('{domain}');
    done.append(before, el('strong', '', host), after);
    form.dataset.submitted = form.dataset.intent;
    form.replaceChildren(done);
    done.focus();
  });

  // links to #<slug> anywhere on the page select that way in
  const jump = (hash, event) => {
    const mode = modes.find((m) => `#${m.slug}` === hash);
    if (!mode || !form.contains(input)) return;
    if (event) event.preventDefault();
    select(mode);
    block.scrollIntoView({ block: 'center' });
    input.focus({ preventScroll: true });
  };
  document.addEventListener('click', (event) => {
    const link = event.target.closest && event.target.closest('a[href*="#"]');
    if (!link || link.closest('.prosemirror-editor')) return;
    const url = new URL(link.href, window.location.href);
    if (url.pathname === window.location.pathname && url.hash) jump(url.hash, event);
  });
  if (window.location.hash) setTimeout(() => jump(window.location.hash), 0);

  block.replaceChildren(form);
}
