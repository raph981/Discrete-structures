/**
 * Entry point: navigation, routing and page rendering.
 *
 * Routes (hash based, so the site works on any static host):
 *   #/                    home page
 *   #/lecture1            lecture 1
 *   #/lecture1/section    lecture 1, scrolled to a section
 *   #/exercise7           exercise sheet 7 (any page id from content/index.js works the same way)
 */
import { COLLECTIONS, findPage } from './content/index.js';
import { renderMath } from './core/math.js';
import { mountWidgets } from './core/widgets.js';

const SITE_TITLE = 'Discrete Structures';

const main = document.getElementById('content');
const nav = document.getElementById('nav');
let currentLectureId = null;

/** Splits the hash into lecture and section id. */
function parseRoute(hash) {
  const [, lectureId = '', sectionId = ''] = hash.replace(/^#/, '').split('/');
  return { lectureId, sectionId };
}

function lectureHref(lecture, section) {
  return `#/${lecture.id}${section ? `/${section.id}` : ''}`;
}

function renderNav() {
  nav.innerHTML = `
    <a class="nav__home" href="#/">Overview</a>
    ${COLLECTIONS.map((collection) => `
      <p class="nav__heading">${collection.heading}</p>
      ${collection.pages.map((page) => `
        <div class="nav__group" data-lecture="${page.id}">
          <a class="nav__lecture" href="${lectureHref(page)}">
            <span class="nav__number">${collection.short}${page.number}</span> ${page.title}
          </a>
          <ol class="nav__sections">
            ${page.sections.map((s) => `<li><a href="${lectureHref(page, s)}" data-section="${s.id}">${s.title}</a></li>`).join('')}
          </ol>
        </div>`).join('')}`).join('')}`;
}

function renderHome() {
  main.innerHTML = `
    <header class="page-header">
      <p class="eyebrow">Interactive lecture companion</p>
      <h1>${SITE_TITLE}</h1>
      <p class="lead">The lecture content explained step by step – with graphs you can draw, drag and experiment with.
      Every definition comes with an example you can change, and every proof with a picture of why it works.</p>
    </header>
    ${COLLECTIONS.map((collection) => `
      <section class="home-collection">
        <h2>${collection.heading}</h2>
        <div class="card-grid">
          ${collection.pages.map((p) => `
            <a class="lecture-card" href="${lectureHref(p)}">
              <span class="lecture-card__number">${collection.name} ${p.number}</span>
              <span class="lecture-card__title">${p.title}</span>
              <span class="lecture-card__summary">${p.summary}</span>
            </a>`).join('')}
        </div>
      </section>`).join('')}`;
  renderMath(main);
}

function renderLecture(lecture, collection) {
  const pages = collection.pages;
  const index = pages.indexOf(lecture);
  const prev = pages[index - 1];
  const next = pages[index + 1];
  const label = (p) => `${collection.short}${p.number}: ${p.title}`;
  main.innerHTML = `
    <header class="page-header">
      <p class="eyebrow">${collection.name} ${lecture.number}</p>
      <h1>${lecture.title}</h1>
      <p class="lead">${lecture.summary}</p>
      <nav class="toc" aria-label="Contents of this page">
        <ol>${lecture.sections.map((s) => `<li><a href="${lectureHref(lecture, s)}">${s.title}</a></li>`).join('')}</ol>
      </nav>
    </header>
    ${lecture.sections.map((s) => `
      <section class="lecture-section" id="${s.id}" aria-labelledby="${s.id}-title">
        <h2 id="${s.id}-title">${s.title}</h2>
        ${s.body}
      </section>`).join('')}
    <nav class="pager" aria-label="${collection.heading}">
      ${prev ? `<a class="pager__prev" href="${lectureHref(prev)}">← ${label(prev)}</a>` : '<span></span>'}
      ${next ? `<a class="pager__next" href="${lectureHref(next)}">${label(next)} →</a>` : ''}
    </nav>`;
  renderMath(main);
  return mountWidgets(main);
}

function highlightNav(lectureId, sectionId) {
  nav.querySelectorAll('.nav__group').forEach((g) => g.classList.toggle('is-active', g.dataset.lecture === lectureId));
  nav.querySelectorAll('[data-section]').forEach((a) => {
    const active = a.closest('.nav__group').dataset.lecture === lectureId && a.dataset.section === sectionId;
    a.toggleAttribute('aria-current', active);
  });
}

async function route() {
  const { lectureId, sectionId } = parseRoute(location.hash);
  const found = findPage(lectureId);
  document.body.classList.remove('nav-open');

  if (!found) {
    currentLectureId = null;
    document.title = SITE_TITLE;
    renderHome();
    highlightNav(null, null);
    window.scrollTo(0, 0);
    return;
  }

  const { page: lecture, collection } = found;
  if (lecture.id !== currentLectureId) {
    currentLectureId = lecture.id;
    document.title = `${collection.short}${lecture.number}: ${lecture.title} · ${SITE_TITLE}`;
    await renderLecture(lecture, collection);
  }
  highlightNav(lecture.id, sectionId);
  const target = sectionId && document.getElementById(sectionId);
  if (target) target.scrollIntoView();
  else window.scrollTo(0, 0);
}

function setupMenuToggle() {
  document.getElementById('menu-toggle').addEventListener('click', () => {
    document.body.classList.toggle('nav-open');
  });
}

renderNav();
setupMenuToggle();
window.addEventListener('hashchange', route);
route();
