/**
 * Topic: an explainer with a heading, a visible introduction and collapsible questions.
 *
 * Authoring:
 * - first row, one cell: the heading and the introduction paragraphs
 * - rows with two cells: question | answer (collapsed until opened)
 * - a last row with one cell: a closing link, for example back to the start widget
 *
 * The block takes its anchor from the heading, so "Why Meta Muse comes to my site."
 * can be linked as #why-meta-muse-comes-to-my-site.
 */

function slug(text) {
  return text.toLowerCase().replace(/[^0-9a-z]+/g, '-').replace(/^-+|-+$/g, '');
}

function div(className) {
  const node = document.createElement('div');
  node.className = className;
  return node;
}

/**
 * @param {Element} block The topic block element
 */
export default function decorate(block) {
  const rows = [...block.children];
  const title = div('topic-title');
  const body = div('topic-body');
  const questions = div('topic-questions');

  rows.forEach((row, i) => {
    const cells = [...row.children];
    if (cells.length >= 2) {
      const [questionCell, answerCell] = cells;
      const item = div('topic-item');
      const head = div('topic-item-head');
      const answerId = `${block.id || 'topic'}-answer-${i}`;
      questionCell.className = 'topic-question';
      answerCell.className = 'topic-answer';
      answerCell.id = answerId;
      answerCell.hidden = true;

      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'topic-toggle';
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-controls', answerId);
      toggle.setAttribute('aria-label', questionCell.textContent.trim());
      const plus = document.createElement('span');
      plus.className = 'topic-plus';
      plus.setAttribute('aria-hidden', 'true');
      toggle.append(plus);

      const flip = () => {
        const open = toggle.getAttribute('aria-expanded') !== 'true';
        toggle.setAttribute('aria-expanded', String(open));
        answerCell.hidden = !open;
        item.classList.toggle('is-open', open);
      };
      head.addEventListener('click', (event) => {
        // while a question is being edited in place, only the toggle opens it
        if (event.target.closest('.prosemirror-editor')) return;
        flip();
      });

      head.append(questionCell, toggle);
      item.append(head, answerCell);
      questions.append(item);
    } else if (cells.length === 1 && i === 0) {
      const cell = cells[0];
      const heading = cell.querySelector('h1, h2, h3, h4, h5, h6');
      if (heading) {
        const id = heading.id || slug(heading.textContent);
        heading.removeAttribute('id');
        block.id = id;
        title.append(heading);
      }
      cell.className = 'topic-intro';
      body.append(cell);
    } else if (cells.length === 1 && cells[0].textContent.trim()) {
      cells[0].className = 'topic-back';
      body.dataset.hasBack = 'true';
      body.append(cells[0]);
    }
  });

  if (questions.children.length) {
    const back = body.querySelector('.topic-back');
    if (back) back.before(questions);
    else body.append(questions);
  }
  block.replaceChildren(title, body);
}
