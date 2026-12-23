/** Navigation and progressive scroll effects remain usable without animation. */
document.documentElement.classList.add('js');
const toggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.nav');
function closeMenu() {
  navigation.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', 'Open navigation');
}
toggle.addEventListener('click', () => {
  const open = navigation.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
});
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeMenu();
});
const elements = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, {threshold: 0.12});
  elements.forEach(element => observer.observe(element));
} else elements.forEach(element => element.classList.add('visible'));

/** Case studies share a single accessible native dialog to keep the overview concise. */
const caseDialog = document.getElementById('case-dialog');
const detailData = JSON.parse(document.getElementById('portfolio-detail-data').textContent);
const caseContent = document.getElementById('case-content');
let previousFocus = null;

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function section(title, className = '') {
  const element = node('section', 'case-section' + (className ? ' ' + className : ''));
  element.append(node('h3', '', title));
  return element;
}

function openDetail(id, trigger) {
  const data = detailData[id];
  if (!data) return;
  const alreadyOpen = caseDialog.open;
  if (!alreadyOpen) previousFocus = trigger || document.activeElement;
  caseContent.replaceChildren();
  const title = node('h2', '', data.title);
  title.id = 'case-title';
  caseContent.append(node('p', 'case-meta', data.type), title, node('p', 'case-overview', data.overview));

  if (data.metrics?.length) {
    const metrics = node('div', 'case-metrics');
    data.metrics.forEach(([value, label]) => {
      const metric = node('div', 'case-metric');
      metric.append(node('strong', '', value), node('span', '', label));
      metrics.append(metric);
    });
    caseContent.append(metrics);
  }
  if (data.problem) {
    const problem = section('The challenge');
    problem.append(node('p', '', data.problem));
    caseContent.append(problem);
  }
  const work = section('My contributions');
  const list = node('ul');
  data.contributions.forEach(item => list.append(node('li', '', item)));
  work.append(list);
  caseContent.append(work);

  const outcome = section('Outcome & impact', 'case-result');
  outcome.append(node('p', '', data.outcome));
  caseContent.append(outcome);

  const stack = section('Technology & expertise');
  const stackTags = node('div', 'tags');
  data.stack.forEach(skill => stackTags.append(node('span', '', skill)));
  stack.append(stackTags);
  caseContent.append(stack);

  if (data.related?.length || data.links?.length) {
    const links = section(data.related?.length ? 'Related projects' : 'Resources');
    const group = node('div', 'case-related');
    (data.related || []).forEach(([label, target]) => {
      const button = node('button', '', label);
      button.type = 'button';
      button.addEventListener('click', () => openDetail(target));
      group.append(button);
    });
    (data.links || []).forEach(([label, url]) => {
      const link = node('a', '', label);
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      group.append(link);
    });
    links.append(group);
    caseContent.append(links);
  }
  caseDialog.querySelector('.case-kicker').textContent = data.related || !data.problem ? 'Experience details' : 'Project case study';
  if (!alreadyOpen) {
    caseDialog.showModal();
    document.body.classList.add('case-open');
  }
  caseDialog.scrollTop = 0;
  caseDialog.querySelector('.case-close').focus({preventScroll:true});
}
document.querySelectorAll('[data-detail]').forEach(button => {
  button.addEventListener('click', event => {
    event.stopPropagation();
    openDetail(button.dataset.detail, button);
  });
});
document.querySelectorAll('[data-card-detail]').forEach(card => {
  card.addEventListener('click', event => {
    if (!event.target.closest('button, a') && !window.getSelection()?.toString()) {
      openDetail(card.dataset.cardDetail, card.querySelector('[data-detail]'));
    }
  });
});
caseDialog.querySelector('.case-close').addEventListener('click', () => caseDialog.close());
caseDialog.addEventListener('click', event => {
  if (event.target === caseDialog && event.clientX !== 0 && event.clientY !== 0) {
    const bounds = caseDialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) {
      caseDialog.close();
    }
  }
});
caseDialog.addEventListener('close', () => {
  document.body.classList.remove('case-open');
  previousFocus?.focus({preventScroll:true});
  previousFocus = null;
});
