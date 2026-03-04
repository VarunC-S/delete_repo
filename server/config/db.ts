import Database from "better-sqlite3";
import bcrypt from "bcryptjs";

const db = new Database("ott.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT DEFAULT 'user',
    is_subscribed INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS movies (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    genre TEXT,
    thumbnail_url TEXT,
    video_url TEXT,
    price REAL DEFAULT 0,
    is_premium INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS purchases (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    movie_id INTEGER,
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(movie_id) REFERENCES movies(id)
  );
`);

// Seed Admin if not exists
const adminExists = db.prepare("SELECT * FROM users WHERE email = ?").get("admin@streamvibe.com");
if (!adminExists) {
  const hashedPassword = bcrypt.hashSync("admin123", 10);
  db.prepare("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)").run(
    "Admin User",
    "admin@streamvibe.com",
    hashedPassword,
    "admin"
  );
}

// Seed some movies if empty
const movieCount = db.prepare("SELECT COUNT(*) as count FROM movies").get().count;
if (movieCount === 0) {
  const sampleMovies = [
    { title: "Cosmic Journey", description: "A trip through the stars.", genre: "Sci-Fi", thumbnail: "https://picsum.photos/seed/space/800/450", video: "https://www.w3schools.com/html/mov_bbb.mp4", price: 0, premium: 0 },
    { title: "Ocean Deep", description: "Exploring the mysteries of the blue.", genre: "Nature", thumbnail: "https://picsum.photos/seed/ocean/800/450", video: "https://www.w3schools.com/html/movie.mp4", price: 9.99, premium: 1 },
    { title: "Urban Pulse", description: "Life in the big city.", genre: "Documentary", thumbnail: "https://picsum.photos/seed/city/800/450", video: "https://www.w3schools.com/html/mov_bbb.mp4", price: 4.99, premium: 1 }
  ];
  const insertMovie = db.prepare("INSERT INTO movies (title, description, genre, thumbnail_url, video_url, price, is_premium) VALUES (?, ?, ?, ?, ?, ?, ?)");
  sampleMovies.forEach(m => insertMovie.run(m.title, m.description, m.genre, m.thumbnail, m.video, m.price, m.premium));
}

export default db;
