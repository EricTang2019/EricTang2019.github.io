(() => {
  'use strict';
  const el = (selector) => document.querySelector(selector);

  // Present the unmodified overview as three legible panels on a small screen.
  const teaser = el('.teaser');
  const tabs = [...teaser.querySelectorAll('.panel-nav button')];
  const cuts = [0, 160.5, 334.6, 481.418];
  const choose = (i) => {
    const w = cuts[cuts.length - 1];
    teaser.style.setProperty('--panel-width', 100 * w / (cuts[i+1] - cuts[i]) + '%');
    teaser.style.setProperty('--panel-offset', -100 * cuts[i] / w + '%');
    tabs.forEach((tab,n) => tab.setAttribute('aria-pressed', String(i === n)));
  };
  choose(0);
  tabs.forEach((tab,i) => {
    tab.addEventListener('click', () => choose(i));
    tab.addEventListener('keydown', (e) => {
      if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      const next = (tabs.length + i + (e.key === 'ArrowRight' ? 1 : -1)) % tabs.length;
      tabs[next].focus();
      choose(next);
    });
  });
  el('.panel-nav').hidden = false;
  teaser.classList.add('enhanced');

  const dialog = el('dialog');
  const imageBox = el('.picture');
  const full = el('.full-figure');
  const zoom = el('#zoom');
  const changeSize = (large) => {
    imageBox.classList.toggle('large', large);
    zoom.textContent = large ? 'Fit to screen' : 'Zoom in';
    if (!large) {
      imageBox.scrollLeft = 0;
      imageBox.scrollTop = 0;
    }
  };
  if (typeof dialog.showModal === 'function') {
    full.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      const selected = tabs.findIndex(b => b.getAttribute('aria-pressed') === 'true');
      const mobile = matchMedia('(max-width: 810px)').matches;
      imageBox.replaceChildren(full.querySelector('img').cloneNode());
      dialog.showModal();
      changeSize(mobile);
      imageBox.scrollLeft = mobile
        ? imageBox.querySelector('img').offsetWidth * (cuts[selected] + cuts[selected+1]) / (2 * cuts[3]) - imageBox.clientWidth / 2 : 0;
      imageBox.scrollTop = 0;
    });
    el('#close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => {
      if (e.target === dialog) dialog.close();
    });
    zoom.addEventListener('click', () => changeSize(!imageBox.classList.contains('large')));
    imageBox.addEventListener('click', e => {
      if (imageBox.classList.contains('large')) return changeSize(false);
      const old = e.target.getBoundingClientRect();
      const x = (e.clientX - old.left) / old.width;
      const y = (e.clientY - old.top) / old.height;
      changeSize(true);
      imageBox.scrollLeft = x * e.target.offsetWidth - imageBox.clientWidth / 2;
      imageBox.scrollTop = y * e.target.offsetHeight - imageBox.clientHeight / 2;
    });
  }

  const chooseData = el('#compare');
  const table = el('#math-table');
  function updateScores() {
    const key = chooseData.value;
    const label = chooseData.selectedOptions[0].textContent;
    table.querySelector('.task:last-child').textContent = label;
    const count = key === 'math_ood' ? '90 contest problems' : '30 problems from ' + label;
    table.caption.textContent = '100 held-out problems and ' + count + '. We draw 32 samples per problem. Scores are percentages.';
    table.querySelectorAll('td[data-math-ood]').forEach(cell => {
      const value = cell.getAttribute('data-' + key.replaceAll('_','-'));
      const number = value.replace(/<\/?strong>/g, '');
      if (value.startsWith('<strong>')) {
        const best = document.createElement('strong');
        best.textContent = number;
        cell.replaceChildren(best);
      } else cell.textContent = number;
    });
  }
  chooseData.addEventListener('change', updateScores);
  chooseData.parentElement.hidden = false;
  updateScores();

  const button = el('.copy');
  button.hidden = false;
  let reset;
  button.addEventListener('click', async () => {
    clearTimeout(reset);
    const citation = el('#bibtex code');
    let ok = false;
    try {
      await navigator.clipboard.writeText(citation.textContent.trim());
      ok = true;
    } catch {
      const selection = getSelection();
      selection.selectAllChildren(citation);
      try { ok = document.execCommand('copy'); } catch {}
      if (ok) selection.removeAllRanges();
    }
    button.textContent = ok ? 'Copied' : 'Text selected';
    reset = setTimeout(() => button.textContent = 'Copy BibTeX', 1900);
  });
})();
