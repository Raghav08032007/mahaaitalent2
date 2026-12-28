# Maha AI Talent website

Website: HTML, CSS and JavaScript with Three.js. No build step.
Backend: Flask + MySQL, in `server/`.

- `index.html`: pages and fixed text
- `js/content.js`: services, sectors, terms, articles, contact details, `leadEndpoint`
- `js/details.js`: the 12 service and sector pages, including what each presenter says
- `js/work.js`: the seven activities, the example, ways to buy, research products, sources
- `js/crowd.js`: the 3D people, their formations, background colours
- `js/site.js`: page changes, theme, forms, calculator, carousel
- `css/site.css`: colours, themes, layout
- `film/`: sixteen moving films (`heatmap` is drawn from scratch; its column heights are an illustration, not data). `-4k.mp4` is 3840 pixels wide for large screens, `.mp4` is the light copy for phones and small cards, `.jpg` is the first frame
- `people/`: realistic people adapted from Microsoft Rocketbox (MIT licence, keep `LICENSE-people.txt`)

## Run it on your computer

1. Website: `python -m http.server 8000`, then open http://localhost:8000
2. Database: open `server/schema.sql` in MySQL Workbench and run it, then run `server/first-admin.sql`. This creates the admin account from your login file
3. Backend:
   ```
   cd server
   pip install -r requirements.txt
   copy .env.example .env          (fill in DB_PASSWORD and SECRET_KEY)
   python app.py
   ```
4. On your own computer the form finds the backend by itself (`localEndpoint` in `js/content.js`)
5. Admin: http://admin.localhost:5000 (Chrome and Edge understand this address without any setup)

To change the password: `flask --app app add-admin mahadevan`

## Put it online

Example names: `mahaaitalent.com` for the website, `admin.mahaaitalent.com` for the admin.

1. **DNS:** add an A record for the website and one for `admin`, both pointing to your server.
2. **Website:** a static site with this folder, without `server/`.
3. **Backend on aaPanel:** create a Python project from `server/`, start command `gunicorn -b 127.0.0.1:5000 app:app`.
   Add a site for `admin.mahaaitalent.com` with a reverse proxy to `http://127.0.0.1:5000` that passes the `Host` header, and turn on SSL.
   On Render instead: a web service from `server/`, start command `gunicorn app:app`, with `admin.mahaaitalent.com` as a custom domain.
4. **`.env` on the server:** `ALLOWED_ORIGIN=https://mahaaitalent.com`, `ADMIN_HOST=admin.mahaaitalent.com`, `SECURE_COOKIE=1`, `TRUST_PROXY=1`, a new `SECRET_KEY`.
5. In `js/content.js` set `leadEndpoint: 'https://admin.mahaaitalent.com/api/leads'`

The admin answers only on `ADMIN_HOST`. Any other address gets "not found". Keep `.env` private.
