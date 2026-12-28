"""Maha AI Talent backend: receives enquiries and serves the admin site on its own subdomain."""
import csv, io, os, re, smtplib, threading, time
from collections import defaultdict, deque
from datetime import timedelta
from email.message import EmailMessage
from functools import wraps

import click
import pymysql
from dotenv import load_dotenv
from flask import Flask, Response, abort, jsonify, request, send_from_directory, session
from werkzeug.security import check_password_hash, generate_password_hash

load_dotenv()
env = os.environ.get
if not env("SECRET_KEY") or len(env("SECRET_KEY")) < 32:
    raise SystemExit("Set SECRET_KEY in .env to a random string of at least 32 characters.")

app = Flask(__name__, static_folder=None)
app.config.update(MAX_CONTENT_LENGTH=32 * 1024, SECRET_KEY=env("SECRET_KEY"), SESSION_COOKIE_NAME="maha_admin", SESSION_COOKIE_HTTPONLY=True,
                  SESSION_COOKIE_SAMESITE="Strict", SESSION_COOKIE_SECURE=env("SECURE_COOKIE") == "1", PERMANENT_SESSION_LIFETIME=timedelta(hours=10))
if env("TRUST_PROXY") == "1":  # behind nginx, aaPanel or Render: read the visitor's real address
    from werkzeug.middleware.proxy_fix import ProxyFix
    app.wsgi_app = ProxyFix(app.wsgi_app, x_for=1, x_proto=1)

ADMIN_HOST = env("ADMIN_HOST", "admin.localhost:5000").lower()
ADMIN_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "admin")
STAGES = ["new", "contacted", "qualified", "shortlist", "won"]
EMAIL = re.compile(r"[^@\s]+@[^@\s]+\.[^@\s]{2,}")
LIMITS = {"need": 80, "sector": 80, "role": 160, "where": 160, "name": 120, "company": 160, "email": 254, "country": 80, "message": 4000, "source": 60}
REQUIRED = ("need", "sector", "name", "company", "email", "country")
COLUMNS = ("id", "created_at", "status", "need", "sector", "role", "location", "name", "company", "email", "country", "message", "source")
DUMMY = generate_password_hash("no such user")
hits = defaultdict(deque)


def db():
    ssl = {"ca": env("DB_CA")} if env("DB_CA") else None
    return pymysql.connect(host=env("DB_HOST", "localhost"), port=int(env("DB_PORT", "3306")), user=env("DB_USER", "root"), password=env("DB_PASSWORD", ""),
                           database=env("DB_NAME", "maha_talent"), charset="utf8mb4", ssl=ssl, connect_timeout=8, cursorclass=pymysql.cursors.DictCursor)


def ask(sql, args=(), one=False):
    with db() as c, c.cursor() as q:
        q.execute(sql, args)
        return q.fetchone() if one else q.fetchall()


def too_many(key, limit, window=600):
    now, q = time.time(), hits[key]
    while q and q[0] < now - window:
        q.popleft()
    if len(q) >= limit:
        return True
    q.append(now)
    return False


def body():
    data = request.get_json(silent=True)
    return data if isinstance(data, dict) else {}


# ---------------------------------------------------------------- public: the website's form

@app.after_request
def headers(r):
    if request.path in ("/api/leads", "/api/health"):
        r.headers["Access-Control-Allow-Origin"] = env("ALLOWED_ORIGIN", "http://localhost:8000")
        r.headers["Access-Control-Allow-Headers"] = "Content-Type"
        r.headers["Vary"] = "Origin"
    else:
        r.headers["Content-Security-Policy"] = "default-src 'self'; style-src 'self' https://cdn.jsdelivr.net; style-src-attr 'unsafe-inline'; font-src https://cdn.jsdelivr.net; img-src 'self' data:; frame-ancestors 'none'; form-action 'self'; base-uri 'none'"
        r.headers["X-Robots-Tag"] = "noindex, nofollow"
        r.headers["Cache-Control"] = "no-store"
    r.headers["X-Content-Type-Options"] = "nosniff"
    r.headers["Referrer-Policy"] = "same-origin"
    return r


def notify(lead):
    if not (env("SMTP_HOST") and env("NOTIFY_TO")):
        return
    try:
        m = EmailMessage()
        m["Subject"] = re.sub(r"[\r\n]+", " ", f"New brief: {lead['need']} from {lead['company']}")
        m["From"], m["To"], m["Reply-To"] = env("SMTP_USER"), env("NOTIFY_TO"), lead["email"]
        m.set_content("\n".join(f"{k.capitalize()}: {v}" for k, v in lead.items() if v))
        with smtplib.SMTP(env("SMTP_HOST"), int(env("SMTP_PORT", "587")), timeout=15) as s:
            s.starttls()
            s.login(env("SMTP_USER"), env("SMTP_PASSWORD"))
            s.send_message(m)
    except Exception:
        app.logger.exception("Lead saved, but the notification email failed")


@app.post("/api/leads")
def create():
    data = body()
    if not data:
        return jsonify(error="Send the form as JSON."), 400
    if data.get("website"):  # hidden field that only bots fill in
        return jsonify(ok=True), 201
    if too_many(("form", request.remote_addr), 6):
        return jsonify(error="Too many enquiries. Try again in a few minutes."), 429
    lead = {k: str(data.get(k) or "").strip()[:n] for k, n in LIMITS.items()}
    if not EMAIL.fullmatch(lead["email"]):
        return jsonify(error="Check the email address."), 400
    if data.get("type") == "subscribe":
        with db() as c, c.cursor() as q:
            q.execute("INSERT IGNORE INTO subscribers (email) VALUES (%s)", (lead["email"].lower(),))
            c.commit()
        return jsonify(ok=True), 201
    missing = [k for k in REQUIRED if not lead[k]]
    if missing:
        return jsonify(error="Missing: " + ", ".join(missing)), 400
    with db() as c, c.cursor() as q:
        q.execute("INSERT INTO leads (need,sector,role,location,name,company,email,country,message,source) VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)", tuple(lead.values()))
        q.execute("INSERT INTO lead_events (lead_id,kind,detail) VALUES (%s,'created','Sent from the website')", (q.lastrowid,))
        c.commit()
    threading.Thread(target=notify, args=(lead,), daemon=True).start()
    return jsonify(ok=True), 201


@app.get("/api/health")
def health():
    ask("SELECT 1")
    return jsonify(ok=True)


# ---------------------------------------------------------------- admin: only on the subdomain

def admin_site(f):
    @wraps(f)
    def inner(*a, **k):
        if request.host.lower() != ADMIN_HOST:
            abort(404)
        return f(*a, **k)
    return inner


def signed_in(f):
    @admin_site
    @wraps(f)
    def inner(*a, **k):
        if not session.get("user"):
            return jsonify(error="Sign in first."), 401
        if request.method != "GET" and request.headers.get("X-Requested-With") != "admin":
            return jsonify(error="Request refused."), 403
        return f(*a, **k)
    return inner


@app.get("/")
@admin_site
def admin_page():
    return send_from_directory(ADMIN_DIR, "index.html")


@app.get("/<path:name>")
@admin_site
def admin_file(name):
    return send_from_directory(ADMIN_DIR, name)


@app.post("/api/admin/login")
@admin_site
def login():
    d = body()
    name, password = str(d.get("username") or "").strip().lower()[:60], str(d.get("password") or "")[:200]
    if too_many(("login", request.remote_addr), 10) or too_many(("user", name), 10):
        return jsonify(error="Too many attempts. Wait ten minutes and try again."), 429
    row = ask("SELECT username, password_hash FROM admins WHERE username=%s", (name,), one=True)
    if not check_password_hash(row["password_hash"] if row else DUMMY, password) or not row:
        return jsonify(error="The username or password is wrong."), 401
    hits.pop(("user", name), None)
    session.clear()
    session.permanent = True
    session["user"] = row["username"]
    return jsonify(user=row["username"])


@app.post("/api/admin/logout")
@signed_in
def logout():
    session.clear()
    return jsonify(ok=True)


def plain(row):
    return {k: v.isoformat() if hasattr(v, "isoformat") else v for k, v in row.items()}


@app.get("/api/admin/leads")
@signed_in
def leads():
    rows = ask("SELECT * FROM leads ORDER BY id DESC LIMIT 2000")
    subs = ask("SELECT COUNT(*) n FROM subscribers", one=True)["n"]
    return jsonify(user=session["user"], leads=[plain(r) for r in rows], subscribers=subs)


@app.get("/api/admin/leads/<int:lead>/events")
@signed_in
def events(lead):
    return jsonify([plain(r) for r in ask("SELECT kind, detail, by_user, created_at FROM lead_events WHERE lead_id=%s ORDER BY id DESC", (lead,))])


@app.patch("/api/admin/leads/<int:lead>")
@signed_in
def move(lead):
    d, user = body(), session["user"]
    with db() as c, c.cursor() as q:
        q.execute("SELECT status, reached FROM leads WHERE id=%s FOR UPDATE", (lead,))
        row = q.fetchone()
        if not row:
            return jsonify(error="That lead no longer exists."), 404
        to = d.get("status")
        if to is not None:
            if to not in STAGES + ["lost"]:
                return jsonify(error="Unknown stage."), 400
            if to != row["status"]:
                reached = max(row["reached"], STAGES.index(to)) if to in STAGES else row["reached"]
                q.execute("UPDATE leads SET status=%s, reached=%s WHERE id=%s", (to, reached, lead))
                q.execute("INSERT INTO lead_events (lead_id,kind,detail,by_user) VALUES (%s,'moved',%s,%s)", (lead, f"{row['status']} > {to}", user))
        note = str(d.get("note") or "").strip()[:2000]
        if note:
            q.execute("INSERT INTO lead_events (lead_id,kind,detail,by_user) VALUES (%s,'note',%s,%s)", (lead, note, user))
        c.commit()
    return jsonify(plain(ask("SELECT * FROM leads WHERE id=%s", (lead,), one=True)))


@app.delete("/api/admin/leads/<int:lead>")
@signed_in
def remove(lead):  # for people who ask for their details to be deleted
    with db() as c, c.cursor() as q:
        q.execute("DELETE FROM leads WHERE id=%s", (lead,))
        c.commit()
    return jsonify(ok=True)


def safe(v):  # a leading quote stops spreadsheets from running text as a formula
    v = "" if v is None else str(v)
    return "'" + v if v.startswith(("=", "+", "-", "@")) else v


@app.get("/api/admin/leads.csv")
@signed_in
def export():
    out = io.StringIO()
    w = csv.writer(out)
    w.writerow(COLUMNS)
    w.writerows([safe(r[k]) for k in COLUMNS] for r in ask(f"SELECT {','.join(COLUMNS)} FROM leads ORDER BY id DESC"))
    return Response(out.getvalue(), mimetype="text/csv", headers={"Content-Disposition": "attachment; filename=leads.csv"})


@app.cli.command("add-admin")
@click.argument("username")
@click.password_option()
def add_admin(username, password):
    """Create an admin, or change the password of an existing one."""
    if len(password) < 12:
        raise click.ClickException("Use at least 12 characters.")
    with db() as c, c.cursor() as q:
        q.execute("INSERT INTO admins (username,password_hash) VALUES (%s,%s) ON DUPLICATE KEY UPDATE password_hash=VALUES(password_hash)", (username.strip().lower(), generate_password_hash(password)))
        c.commit()
    click.echo("Saved.")


if __name__ == "__main__":
    app.run(port=int(env("PORT", "5000")))
