/**
 * Comparison: findings side by side, each with two measured values drawn as bars.
 *
 * Authoring, one row per finding:
 * heading and explanation | first label and value | second label and value | what was measured
 * A value cell holds two lines: the label (for example "Meta Muse") and the value ("96%").
 * The bars are scaled against the larger of the two values in the row.
 */

function div(className) {
  const node = document.createElement('div');
  node.className = className;
  return node;
}

/**
 * @param {Element} block The comparison block element
 */
export default function decorate(block) {
  const list = document.createElement('ul');

  [...block.children].forEach((row) => {
    const [textCell, firstCell, secondCell, metricCell] = [...row.children];
    if (!textCell) return;
    const item = document.createElement('li');
    const heading = textCell.querySelector('h2, h3, h4, h5, h6');
    const head = div('comparison-heading');
    if (heading) head.append(heading);

    const pairs = div('comparison-pairs');
    const valueCells = [firstCell, secondCell].filter((cell) => cell && cell.textContent.trim());
    const values = valueCells.map((cell) => {
      const lines = [...cell.children];
      const valueNode = lines[lines.length - 1] || cell;
      return parseFloat(valueNode.textContent.replace(',', '.')) || 0;
    });
    const max = Math.max(...values, 0);
    valueCells.forEach((cell, i) => {
      const lines = [...cell.children];
      const pair = div(`comparison-pair${i === 0 ? ' is-lead' : ''}`);
      const label = div('comparison-label');
      const value = div('comparison-value');
      if (lines.length >= 2) {
        label.append(...lines.slice(0, -1));
        value.append(lines[lines.length - 1]);
      } else {
        value.append(...cell.childNodes);
      }
      const bar = document.createElement('span');
      bar.className = 'comparison-bar';
      const line = div('comparison-line');
      const track = div('comparison-track');
      const share = max ? Math.max(values[i] / max, 0.02).toFixed(3) : 0;
      track.style.width = `calc((100% - 5em) * ${share})`;
      track.append(bar);
      line.append(track, value);
      pair.append(label, line);
      pairs.append(pair);
    });

    item.append(head, pairs);
    if (metricCell && metricCell.textContent.trim()) {
      metricCell.className = 'comparison-metric';
      item.append(metricCell);
    }
    textCell.className = 'comparison-text';
    item.append(textCell);
    list.append(item);
  });

  block.replaceChildren(list);
}
