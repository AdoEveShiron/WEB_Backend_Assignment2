const Song = require('../models/songs.model');
const errorBody = require('../utils/errorBody');

const sendNotFound = (res) => res.status(404).json(errorBody(404, 'Song not found'));

async function list(req, res) {
  const songs = await Song.findAll({ artist: req.query.artist });
  res.status(200).json({ count: songs.length, data: songs });
}

async function getOne(req, res) {
  const song = await Song.findById(req.params.id);
  if (!song) return sendNotFound(res);
  return res.status(200).json({ data: song });
}

async function create(req, res) {
  const song = await Song.create(req.body);
  res
    .status(201)
    .set('Location', `${req.baseUrl}/${song.id}`)
    .json({ data: song });
}

async function replace(req, res) {
  const song = await Song.replace(req.params.id, req.body);
  if (!song) return sendNotFound(res);
  return res.status(200).json({ data: song });
}

async function update(req, res) {
  const song = await Song.update(req.params.id, req.body);
  if (!song) return sendNotFound(res);
  return res.status(200).json({ data: song });
}

async function remove(req, res) {
  const removed = await Song.remove(req.params.id);
  if (!removed) return sendNotFound(res);
  return res.status(204).end();
}

module.exports = { list, getOne, create, replace, update, remove };
