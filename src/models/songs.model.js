const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');

const DATA_FILE = path.join(__dirname, '..', '..', 'data', 'songs.json');
const REQUIRED_FIELDS = ['title', 'artist'];

const isNonEmptyString = (value) => typeof value === 'string' && value.trim().length > 0;

const rules = {
  title: (v) => (isNonEmptyString(v) ? null : 'title must be a non-empty string'),
  artist: (v) => (isNonEmptyString(v) ? null : 'artist must be a non-empty string'),
  genre: (v) => (isNonEmptyString(v) ? null : 'genre must be a non-empty string'),
  durationSec: (v) =>
    Number.isInteger(v) && v > 0 ? null : 'durationSec must be an integer greater than 0',
};

// partial = true for PATCH: only the fields that were sent are checked.
// Fields outside the variant (id, createdAt, updatedAt, ...) are dropped.
function validate(body, { partial = false } = {}) {
  const errors = [];
  const value = {};

  for (const [field, check] of Object.entries(rules)) {
    if (!Object.hasOwn(body, field)) {
      if (!partial && REQUIRED_FIELDS.includes(field)) errors.push(`${field} is required`);
      continue;
    }

    const problem = check(body[field]);
    if (problem) {
      errors.push(problem);
    } else {
      value[field] = typeof body[field] === 'string' ? body[field].trim() : body[field];
    }
  }

  if (partial && Object.keys(value).length === 0 && errors.length === 0) {
    errors.push('at least one valid field must be sent');
  }

  return { errors, value };
}

async function readAll() {
  try {
    return JSON.parse(await fs.readFile(DATA_FILE, 'utf8'));
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
    await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
    await fs.writeFile(DATA_FILE, '[]\n', 'utf8');
    return [];
  }
}

async function writeAll(songs) {
  const tmpFile = `${DATA_FILE}.tmp`;
  await fs.writeFile(tmpFile, `${JSON.stringify(songs, null, 2)}\n`, 'utf8');
  await fs.rename(tmpFile, DATA_FILE);
}

// Read-modify-write operations run one after another so parallel requests
// cannot overwrite each other's changes.
let queue = Promise.resolve();
function runExclusive(task) {
  const result = queue.then(task);
  queue = result.catch(() => {});
  return result;
}

async function findAll({ artist } = {}) {
  const songs = await readAll();
  if (artist === undefined) return songs;
  const wanted = String(artist).toLowerCase();
  return songs.filter((song) => String(song.artist).toLowerCase() === wanted);
}

async function findById(id) {
  const songs = await readAll();
  return songs.find((song) => song.id === id) ?? null;
}

function create(data) {
  return runExclusive(async () => {
    const songs = await readAll();
    const now = new Date().toISOString();
    const song = { id: crypto.randomUUID(), ...data, createdAt: now, updatedAt: now };
    songs.push(song);
    await writeAll(songs);
    return song;
  });
}

// Shared by replace() and update(). Returns null when the id does not exist.
function modify(id, buildSong) {
  return runExclusive(async () => {
    const songs = await readAll();
    const index = songs.findIndex((song) => song.id === id);
    if (index === -1) return null;

    songs[index] = { ...buildSong(songs[index]), updatedAt: new Date().toISOString() };
    await writeAll(songs);
    return songs[index];
  });
}

const replace = (id, data) =>
  modify(id, (old) => ({ id: old.id, ...data, createdAt: old.createdAt }));

const update = (id, data) => modify(id, (old) => ({ ...old, ...data }));

function remove(id) {
  return runExclusive(async () => {
    const songs = await readAll();
    const index = songs.findIndex((song) => song.id === id);
    if (index === -1) return false;

    songs.splice(index, 1);
    await writeAll(songs);
    return true;
  });
}

module.exports = { validate, findAll, findById, create, replace, update, remove };
