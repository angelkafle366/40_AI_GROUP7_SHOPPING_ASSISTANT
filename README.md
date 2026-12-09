# 40_AI_GROUP7_SHOPPING_ASSISTANT

## Run locally

1. Copy `.env.example` to `.env`.
2. Set `SECRET_KEY`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `.env`.
   Generate a key with `python -c "import secrets; print(secrets.token_urlsafe(32))"`.
3. Configure the MySQL connection values in `.env`.
4. Install dependencies with `python -m pip install -r requirements.txt`.
5. Start the app with `python run.py`.

The app creates the admin account from the configured environment values and
stores its password as a hash. The admin panel is available at
`http://127.0.0.1:5000/admin/login`. Admin forms use CSRF protection and
session-based authentication. The database creates the organization, chatbot,
and conversation tables when the app starts.
