
from flask import Flask, render_template, jsonify, request, make_response
import sqlite3
import uuid
from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo

app = Flask(__name__)

DATABASE = Path(__file__).resolve().parent / "coffee.db"

THOUGHTS = [
    "Believe in yourself. Your little steps matter! 💖",
    "You are stronger than you think. Keep shining! ✨",
    "Today is another chance to make something beautiful! 🌸",
    "Your smile can brighten someone's entire day! 😊",
    "Don't rush. Beautiful things take time! 🌷",
    "You deserve all the happiness you give to others! 💕",
    "Dream big, start small, and keep going! 🌈",
    "Be proud of how far you have come! 🦋",
    "A fresh day brings fresh possibilities! ☀️",
    "You are doing better than you realise! 💗",
    "Let kindness be your superpower today! 🌻",
    "Every little effort is a step towards success! ⭐",
    "Your story is still being beautifully written! 📖",
    "Choose happiness, even in the little things! 🌼",
    "You don't have to be perfect to be amazing! 💜",
    "Keep going. Your future self will thank you! ☕"
]


def get_db():
    conn = sqlite3.connect(str(DATABASE))
    conn.row_factory = sqlite3.Row
    return conn


def today():
    return datetime.now(ZoneInfo("Asia/Kolkata")).date().isoformat()


def init_db():
    conn = get_db()

    # COFFEE ITEMS TABLE
    conn.execute("""
        CREATE TABLE IF NOT EXISTS items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            votes INTEGER DEFAULT 0
        )
    """)

    # DAILY THOUGHT TABLE
    conn.execute("""
        CREATE TABLE IF NOT EXISTS daily_choices (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            visitor_id TEXT NOT NULL,
            thought_date TEXT NOT NULL,
            selected_number INTEGER NOT NULL,
            thought TEXT NOT NULL,
            UNIQUE(visitor_id, thought_date)
        )
    """)

    # CUSTOMER REVIEWS TABLE
    conn.execute("""
        CREATE TABLE IF NOT EXISTS reviews (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            rating INTEGER NOT NULL,
            message TEXT NOT NULL,
            created_at TEXT NOT NULL
        )
    """)

    count = conn.execute(
        "SELECT COUNT(*) FROM items"
    ).fetchone()[0]

    if count == 0:
        coffees = [
            ("Cappuccino", 0),
            ("Latte", 0),
            ("Espresso", 0),
            ("Mocha", 0),
            ("Americano", 0),
            ("Cold Coffee", 0)
        ]

        conn.executemany(
            "INSERT INTO items (name, votes) VALUES (?, ?)",
            coffees
        )

    conn.commit()
    conn.close()


def get_visitor_id():
    return request.cookies.get("kd_visitor_id")


def create_response(data, visitor_id=None, status=200):
    response = make_response(jsonify(data), status)

    if visitor_id:
        response.set_cookie(
            "kd_visitor_id",
            visitor_id,
            max_age=365 * 24 * 60 * 60,
            httponly=True,
            samesite="Lax"
        )

    return response


@app.route("/")
def home():
    visitor_id = get_visitor_id()

    if not visitor_id:
        visitor_id = str(uuid.uuid4())

    response = make_response(render_template("index.html"))

    response.set_cookie(
        "kd_visitor_id",
        visitor_id,
        max_age=365 * 24 * 60 * 60,
        httponly=True,
        samesite="Lax"
    )

    return response


# COFFEE VOTING AND LEADERBOARD

@app.route("/items")
def get_items():
    conn = get_db()

    items = conn.execute(
        "SELECT * FROM items ORDER BY votes DESC, id ASC"
    ).fetchall()

    conn.close()

    return jsonify([dict(item) for item in items])


@app.route("/items/<int:item_id>/vote", methods=["POST"])
def vote(item_id):
    conn = get_db()

    cursor = conn.execute(
        "UPDATE items SET votes = votes + 1 WHERE id = ?",
        (item_id,)
    )

    if cursor.rowcount == 0:
        conn.close()
        return jsonify({"error": "Coffee not found"}), 404

    conn.commit()

    item = conn.execute(
        "SELECT * FROM items WHERE id = ?",
        (item_id,)
    ).fetchone()

    conn.close()

    return jsonify(dict(item))


# DAILY THOUGHT - GET STATUS

@app.route("/daily-thought", methods=["GET"])
def get_daily_thought():
    visitor_id = get_visitor_id()

    if not visitor_id:
        return jsonify({"error": "Please refresh the page."}), 400

    conn = get_db()

    choice = conn.execute("""
        SELECT selected_number, thought
        FROM daily_choices
        WHERE visitor_id = ? AND thought_date = ?
    """, (visitor_id, today())).fetchone()

    conn.close()

    if choice:
        return jsonify({
            "chosen": True,
            "number": choice["selected_number"],
            "thought": choice["thought"]
        })

    return jsonify({"chosen": False})


# DAILY THOUGHT - SAVE CHOICE

@app.route("/daily-thought", methods=["POST"])
def choose_daily_thought():
    visitor_id = get_visitor_id()

    if not visitor_id:
        return jsonify({"error": "Please refresh the page."}), 400

    data = request.get_json(silent=True) or {}
    number = data.get("number")

    if not isinstance(number, int) or isinstance(number, bool) or not 1 <= number <= 8:
        return jsonify({"error": "Choose a number from 1 to 8."}), 400

    current_date = today()

    thought_index = (
        datetime.now(ZoneInfo("Asia/Kolkata")).date().toordinal()
        + number - 1
    ) % len(THOUGHTS)

    thought = THOUGHTS[thought_index]

    conn = get_db()

    try:
        conn.execute("""
            INSERT INTO daily_choices
            (visitor_id, thought_date, selected_number, thought)
            VALUES (?, ?, ?, ?)
        """, (visitor_id, current_date, number, thought))

        conn.commit()

        result = {
            "chosen": True,
            "number": number,
            "thought": thought
        }

        conn.close()
        return jsonify(result)

    except sqlite3.IntegrityError:
        choice = conn.execute("""
            SELECT selected_number, thought
            FROM daily_choices
            WHERE visitor_id = ? AND thought_date = ?
        """, (visitor_id, current_date)).fetchone()

        conn.close()

        return jsonify({
            "error": "You've already selected your number today!",
            "chosen": True,
            "number": choice["selected_number"],
            "thought": choice["thought"]
        }), 409


# CUSTOMER REVIEWS - GET ALL REVIEWS

@app.route("/reviews", methods=["GET"])
def get_reviews():
    conn = get_db()

    reviews = conn.execute("""
        SELECT * FROM reviews ORDER BY id DESC
    """).fetchall()

    conn.close()

    return jsonify([dict(review) for review in reviews])


# CUSTOMER REVIEWS - SUBMIT REVIEW

@app.route("/reviews", methods=["POST"])
def add_review():
    data = request.get_json(silent=True) or {}

    name = str(data.get("name", "")).strip()
    message = str(data.get("message", "")).strip()
    rating = data.get("rating")

    if not name or not message or rating is None:
        return jsonify({"error": "Please fill all fields."}), 400

    if len(name) > 50 or len(message) > 500:
        return jsonify({
            "error": "Name must be under 50 characters and review under 500 characters."
        }), 400

    if isinstance(rating, bool):
        return jsonify({"error": "Invalid rating."}), 400

    try:
        rating = int(rating)
    except (ValueError, TypeError):
        return jsonify({"error": "Invalid rating."}), 400

    if not 1 <= rating <= 5:
        return jsonify({"error": "Rating must be between 1 and 5."}), 400

    conn = get_db()

    conn.execute("""
        INSERT INTO reviews (name, rating, message, created_at)
        VALUES (?, ?, ?, ?)
    """, (
        name,
        rating,
        message,
        datetime.now(ZoneInfo("Asia/Kolkata")).strftime("%d-%m-%Y %I:%M %p")
    ))

    conn.commit()
    conn.close()

    return jsonify({
        "message": "Review submitted successfully!"
    }), 201


# INITIALIZE DATABASE

init_db()


if __name__ == "__main__":
    app.run(debug=True)
