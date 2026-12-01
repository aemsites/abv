/**
 * Stats: a row of headline numbers, each with one sentence of context.
 *
 * Authoring, one row per stat: number | what it means
 * (for example "+25%" | "More agent tasks in Thanksgiving week than the week before.").
 */

/**
 * @param {Element} block The stats block element
 */
export default function decorate(block) {
  const list = document.createElement('ul');
  [...block.children].forEach((row) => {
    const [numberCell, textCell] = [...row.children];
    if (!numberCell || !numberCell.textContent.trim()) return;
    const item = document.createElement('li');
    numberCell.className = 'stats-number';
    item.append(numberCell);
    if (textCell) {
      textCell.className = 'stats-text';
      item.append(textCell);
    }
    list.append(item);
  });
  block.replaceChildren(list);
}
