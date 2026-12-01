/**
 * Agent trace: one example job an agent attempts, step by step.
 *
 * Authoring:
 * - first row, two cells: chip (for example "Example") | who sent the agent
 * - a row with one cell before the steps: the job
 * - step rows: what the agent does | Done, Stuck or Not reached | optional reason
 * - rows with one cell after the steps: the outcome, then the caption under the panel
 *
 * @variants step state (cell 2): Done | Stuck | Not reached (default Not reached)
 */

const SVG = 'http://www.w3.org/2000/svg';

function shape(tag, attrs) {
  const node = document.createElementNS(SVG, tag);
  Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
  return node;
}

function icon(state) {
  const svg = shape('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' });
  if (state === 'done') {
    svg.append(
      shape('circle', {
        cx: 12, cy: 12, r: 11, fill: '#12a36f',
      }),
      shape('path', {
        d: 'M7 12.4l3.4 3.4L17.2 9', fill: 'none', stroke: '#fff', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
      }),
    );
  } else if (state === 'stuck') {
    svg.append(
      shape('circle', {
        cx: 12, cy: 12, r: 11, fill: '#ff6b5e',
      }),
      shape('path', {
        d: 'M12 6.8v6.4', fill: 'none', stroke: '#141414', 'stroke-width': 2.4, 'stroke-linecap': 'round',
      }),
      shape('circle', {
        cx: 12, cy: 16.9, r: 1.4, fill: '#141414',
      }),
    );
  } else {
    svg.append(shape('circle', {
      cx: 12, cy: 12, r: 10, fill: 'none', stroke: '#7a7a7a', 'stroke-width': 2, 'stroke-dasharray': '3 3.3',
    }));
  }
  return svg;
}

function stateOf(text) {
  const value = text.trim().toLowerCase();
  if (value === 'done') return 'done';
  if (value === 'stuck') return 'stuck';
  return 'unreached';
}

function div(className) {
  const node = document.createElement('div');
  node.className = className;
  return node;
}

/**
 * @param {Element} block The agent-trace block element
 */
export default function decorate(block) {
  const rows = [...block.children].map((row) => [...row.children]);
  const panel = div('agent-trace-panel');
  const steps = document.createElement('ol');
  steps.className = 'agent-trace-steps';
  const after = [];
  let seenStep = false;

  rows.forEach((cells, i) => {
    const filled = cells.filter((cell) => cell.textContent.trim());
    if (i === 0 && cells.length === 2 && !/^(done|stuck|not reached)$/i.test(cells[1].textContent.trim())) {
      const head = div('agent-trace-head');
      cells[0].className = 'agent-trace-chip';
      cells[1].className = 'agent-trace-sender';
      head.append(cells[0], cells[1]);
      panel.append(head);
    } else if (cells.length >= 2) {
      seenStep = true;
      const state = stateOf(cells[1].textContent);
      const li = document.createElement('li');
      li.className = `agent-trace-step is-${state}`;
      cells[0].className = 'agent-trace-text';
      cells[1].className = 'agent-trace-state';
      li.append(icon(state), cells[0], cells[1]);
      if (cells[2] && cells[2].textContent.trim()) {
        cells[2].className = 'agent-trace-reason';
        li.append(cells[2]);
      }
      steps.append(li);
    } else if (filled.length === 1 && !seenStep) {
      filled[0].className = 'agent-trace-job';
      panel.append(filled[0]);
    } else if (filled.length === 1) {
      after.push(filled[0]);
    }
  });

  panel.append(steps);
  const figure = document.createElement('figure');
  figure.append(panel);
  if (after[0]) {
    after[0].className = 'agent-trace-outcome';
    panel.append(after[0]);
  }
  if (after[1]) {
    const caption = document.createElement('figcaption');
    after[1].className = 'agent-trace-caption';
    caption.append(after[1]);
    figure.append(caption);
  }
  block.replaceChildren(figure);
}
