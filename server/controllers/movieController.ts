import db from "../config/db.ts";

export const getMovies = (req: any, res: any) => {
  const movies = db.prepare("SELECT id, title, description, genre, thumbnail_url, price, is_premium FROM movies").all();
  res.json(movies);
};

export const getMovieById = (req: any, res: any) => {
  const movie: any = db.prepare("SELECT * FROM movies WHERE id = ?").get(req.params.id);
  if (!movie) return res.status(404).json({ error: "Movie not found" });

  // Check access
  const hasPurchased = db.prepare("SELECT * FROM purchases WHERE user_id = ? AND movie_id = ?").get(req.user.id, movie.id);
  const user: any = db.prepare("SELECT is_subscribed FROM users WHERE id = ?").get(req.user.id);
  
  const canWatch = req.user.role === 'admin' || !movie.is_premium || user.is_subscribed || hasPurchased;

  if (!canWatch) {
    const { video_url, ...metadata } = movie;
    return res.json({ ...metadata, locked: true });
  }

  res.json({ ...movie, locked: false });
};

export const createMovie = (req: any, res: any) => {
  const { title, description, genre, thumbnail_url, video_url, price, is_premium } = req.body;
  const result = db.prepare("INSERT INTO movies (title, description, genre, thumbnail_url, video_url, price, is_premium) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .run(title, description, genre, thumbnail_url, video_url, price, is_premium ? 1 : 0);
  res.status(201).json({ id: result.lastInsertRowid });
};

export const updateMovie = (req: any, res: any) => {
  const { title, description, genre, thumbnail_url, video_url, price, is_premium } = req.body;
  db.prepare("UPDATE movies SET title=?, description=?, genre=?, thumbnail_url=?, video_url=?, price=?, is_premium=? WHERE id=?")
    .run(title, description, genre, thumbnail_url, video_url, price, is_premium ? 1 : 0, req.params.id);
  res.json({ success: true });
};

export const deleteMovie = (req: any, res: any) => {
  db.prepare("DELETE FROM movies WHERE id = ?").run(req.params.id);
  res.json({ success: true });
};

export const purchaseMovie = (req: any, res: any) => {
  try {
    db.prepare("INSERT INTO purchases (user_id, movie_id) VALUES (?, ?)").run(req.user.id, req.params.id);
    res.json({ success: true });
  } catch (e) {
    res.status(400).json({ error: "Already purchased" });
  }
};

export const subscribe = (req: any, res: any) => {
  db.prepare("UPDATE users SET is_subscribed = 1 WHERE id = ?").run(req.user.id);
  res.json({ success: true });
};
