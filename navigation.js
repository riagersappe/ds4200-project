// Three main tabs, with eight individual visualization steps.
const pages = document.querySelectorAll('.page');
const slides = document.querySelectorAll('.story-card');
const tabs = document.querySelectorAll('[data-page]');
const stepTabs = document.querySelector('.step-tabs');
let currentStep = 0;
const chapters = [
  ['01 / Temporal patterns', 'How does utilization change over time?'],
  ['02 / Geographic variation', 'How does utilization differ across states?'],
  ['03 / Reimbursement patterns', 'How do prescription counts relate to spending?']
];
slides.forEach((slide, i) => {
  const button = document.createElement('button');
  button.textContent = i + 1;
  button.title = slide.querySelector('h3').textContent.trim();
  button.setAttribute('aria-label', `Visualization ${i + 1}: ${button.title}`);
  button.addEventListener('click', () => go('analysis', i));
  stepTabs.append(button);
});
function showStep() {
  slides.forEach((slide, i) => { slide.hidden = i !== currentStep; });
  const chapter = chapters[currentStep < 2 ? 0 : currentStep < 5 ? 1 : 2];
  document.getElementById('chapter').textContent = chapter[0];
  document.getElementById('story-question').textContent = chapter[1];
  document.getElementById('step-count').textContent =
    `Visualization ${currentStep + 1} of ${slides.length}`;
  document.getElementById('step-type').textContent =
    slides[currentStep].querySelector('.chart-heading span:last-child').textContent.trim();
  document.getElementById('story-progress').style.width =
    `${(currentStep + 1) / slides.length * 100}%`;
  [...stepTabs.children].forEach((button, i) => {
    if (i === currentStep) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
  });
  document.getElementById('previous').textContent = currentStep === 0
    ? '← Introduction' : '← Previous visualization';
  document.getElementById('next').textContent = currentStep === slides.length - 1
    ? 'View findings →' : 'Next visualization →';
  if (typeof loadChart === 'function') loadChart(slides[currentStep]);
}
function render() {
  const [requested, step] = location.hash.slice(1).split('/');
  const page = ['overview', 'analysis', 'findings'].includes(requested)
    ? requested : 'overview';
  if (page === 'analysis' && step !== undefined) {
    currentStep = Math.max(0, Math.min(slides.length - 1, Number(step) - 1 || 0));
  }
  pages.forEach(section => { section.hidden = section.id !== page; });
  tabs.forEach(tab => {
    if (tab.dataset.page === page) tab.setAttribute('aria-current', 'page');
    else tab.removeAttribute('aria-current');
  });
  if (page === 'analysis') showStep();
  window.scrollTo(0, 0);
}
function go(page, step = currentStep) {
  const hash = page === 'analysis' ? `#analysis/${step + 1}` : `#${page}`;
  if (location.hash === hash) render();
  else location.hash = hash;
}
document.querySelectorAll('[data-go]').forEach(button => {
  button.addEventListener('click', () => go(button.dataset.go,
    button.closest('#overview') ? 0 : currentStep));
});
document.getElementById('previous').addEventListener('click', () => {
  if (currentStep === 0) go('overview');
  else go('analysis', currentStep - 1);
});
document.getElementById('next').addEventListener('click', () => {
  if (currentStep === slides.length - 1) go('findings');
  else go('analysis', currentStep + 1);
});
window.addEventListener('hashchange', render);
render();
