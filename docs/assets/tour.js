'use strict';

// The tour is an optional path through four ordinary experiments. No stored progress.
if (new URLSearchParams(location.search).has('tour')) {
  const step = document.currentScript.dataset.step;
  const trail = document.querySelector('.trail');
  trail.querySelector('span').textContent = 'Guided tour · Step ' + step + ' of 4';
  const nav = document.querySelector('.bar nav');
  nav.querySelector('[aria-current]').removeAttribute('aria-current');
  nav.querySelector('a[href$="tour.html"]').setAttribute('aria-current', 'page');
  const controls = document.querySelector('.tour-nav');
  controls.hidden = false;
  // Keep navigation immediately after the activity as well as at the end of the lesson.
  document.querySelector('.lab').after(controls.cloneNode(true));
  document.querySelector('.page-nav').hidden = true;
  document.querySelector('.lesson-next').hidden = true;
}
