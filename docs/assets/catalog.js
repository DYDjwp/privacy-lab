'use strict';

(() => {
  const list = document.querySelector('.catalog');
  const search = document.querySelector('#search');
  const count = document.querySelector('#count');
  const empty = document.querySelector('#no-results');
  const topics = [...document.querySelectorAll('.topics button')];
  const views = [...document.querySelectorAll('.views button')];
  const entries = [...list.children].map(item => ({
    item,
    text: [item.dataset.topic, item.dataset.keywords, item.textContent].join(' ').toLowerCase()
  }));

  function select(buttons, current) {
    for (const button of buttons) button.setAttribute('aria-pressed', String(button === current));
  }

  function filter() {
    const topic = topics.find(button => button.getAttribute('aria-pressed') === 'true');
    const terms = search.value.toLowerCase().trim().split(/\s+/);
    let matches = 0;
    for (const {item, text} of entries) {
      const inTopic = topic === topics[0] || item.dataset.topic === topic.textContent;
      item.hidden = !(inTopic && terms.every(term => text.includes(term)));
      if (!item.hidden) matches++;
    }
    count.firstChild.nodeValue = String(matches);
    count.lastElementChild.textContent = matches === 1 ? ' experiment' : ' experiments';
    empty.hidden = matches > 0;
  }

  for (const button of topics) {
    button.onclick = () => {
      select(topics, button);
      filter();
    };
  }
  for (const button of views) {
    button.onclick = () => {
      select(views, button);
      list.classList.toggle('list', button === views[1]);
    };
  }
  empty.querySelector('button').onclick = () => {
    search.value = '';
    select(topics, topics[0]);
    filter();
    search.focus();
  };
  search.addEventListener('input', filter);
  document.addEventListener('keydown', event => {
    if (event.key !== '/' || event.target === search || event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    search.focus();
  });

  document.querySelector('#controls').hidden = false;
  document.querySelector('.search').hidden = false;
  window.addEventListener('pageshow', filter);
  filter();
})();
