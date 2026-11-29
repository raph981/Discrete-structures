/**
 * Registry of all pages: lectures and exercise sheets.
 *
 * To add a lecture:         create js/content/lectureNN.js (see lecture01.js), import it, append to LECTURES.
 * To add an exercise sheet: create js/content/exerciseNN.js (see exercise07.js), import it, append to EXERCISES.
 * Navigation, the home page and previous/next links are generated from COLLECTIONS.
 *
 * @typedef {Object} Section
 * @property {string} id      anchor (unique within the page)
 * @property {string} title
 * @property {string} body    HTML (see content/blocks.js)
 *
 * @typedef {Object} Page
 * @property {string} id      route id, e.g. "lecture3" or "exercise7"
 * @property {number} number
 * @property {string} title
 * @property {string} summary
 * @property {Section[]} sections
 *
 * @typedef {Object} Collection
 * @property {string} key
 * @property {string} heading   e.g. "Lectures"
 * @property {string} name      singular, e.g. "Lecture"
 * @property {string} short     prefix in the navigation, e.g. "L"
 * @property {Page[]} pages
 */
import lecture01 from './lecture01.js';
import lecture02 from './lecture02.js';
import lecture03 from './lecture03.js';
import lecture04 from './lecture04.js';
import lecture05 from './lecture05.js';
import lecture06 from './lecture06.js';
import lecture07 from './lecture07.js';
import lecture08 from './lecture08.js';
import lecture09 from './lecture09.js';
import lecture10 from './lecture10.js';
import lecture11 from './lecture11.js';
import lecture12 from './lecture12.js';
import lecture13 from './lecture13.js';
import lecture14 from './lecture14.js';
import exercise07 from './exercise07.js';

/** @type {Page[]} */
export const LECTURES = [
  lecture01, lecture02, lecture03, lecture04, lecture05, lecture06, lecture07,
  lecture08, lecture09, lecture10, lecture11, lecture12, lecture13, lecture14,
];

/** @type {Page[]} */
export const EXERCISES = [exercise07];

/** @type {Collection[]} */
export const COLLECTIONS = [
  { key: 'lectures', heading: 'Lectures', name: 'Lecture', short: 'L', pages: LECTURES },
  { key: 'exercises', heading: 'Exercise sheets', name: 'Exercise sheet', short: 'Sheet', pages: EXERCISES },
];

/** Finds a page and the collection it belongs to. */
export function findPage(id) {
  for (const collection of COLLECTIONS) {
    const page = collection.pages.find((p) => p.id === id);
    if (page) return { page, collection };
  }
  return null;
}
