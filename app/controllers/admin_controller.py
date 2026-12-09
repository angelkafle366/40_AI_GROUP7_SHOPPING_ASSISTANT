
from functools import wraps

import pymysql
from flask import (
    abort,
    current_app,
    flash,
    redirect,
    render_template,
    request,
    session,
    url_for,
)
from flask_wtf import FlaskForm
from werkzeug.security import check_password_hash
from wtforms import PasswordField, StringField, SubmitField
from wtforms.validators import DataRequired, Length

import config
from app.models.database import Database


class AdminLoginForm(FlaskForm):
    email = StringField(
        "Admin email",
        validators=[DataRequired(), Length(max=100)],
    )
    password = PasswordField("Password", validators=[DataRequired()])
    submit = SubmitField("Sign in")


def admin_required(view):
    @wraps(view)
    def wrapped(self, *args, **kwargs):
        if not session.get("admin_user_id"):
            return redirect(url_for("admin.login"))
        return view(self, *args, **kwargs)

    return wrapped


class AdminController:
    def login(self):
        if session.get("admin_user_id"):
            return redirect(url_for("admin.dashboard"))

        form = AdminLoginForm()
        configured = bool(config.ADMIN_EMAIL and config.ADMIN_PASSWORD)

        if form.validate_on_submit():
            if not configured:
                flash(
                    "Configure ADMIN_EMAIL and ADMIN_PASSWORD in your .env file first.",
                    "error",
                )
            elif form.email.data.strip().lower() != config.ADMIN_EMAIL:
                flash("Invalid admin email or password.", "error")
            else:
                db = None
                try:
                    db = Database()
                    admin = db.fetch_one(
                        "SELECT id, name, email, password FROM users "
                        "WHERE email = %s AND role = %s",
                        (config.ADMIN_EMAIL, "admin"),
                    )
                except pymysql.MySQLError as error:
                    current_app.logger.error("Admin sign-in database error: %s", error)
                    flash("Admin sign-in is temporarily unavailable.", "error")
                    return render_template(
                        "admin_login.html", form=form, configured=configured
                    ), 503
                finally:
                    if db is not None:
                        db.close()

                if admin and check_password_hash(admin["password"], form.password.data):
                    session.clear()
                    session["admin_user_id"] = admin["id"]
                    session["admin_user_name"] = admin["name"]
                    session.permanent = True
                    return redirect(url_for("admin.dashboard"))

                flash("Invalid admin email or password.", "error")

        return render_template(
            "admin_login.html",
            form=form,
            configured=configured,
        )

    @admin_required
    def logout(self):
        session.clear()
        flash("You have been signed out.", "success")
        return redirect(url_for("admin.login"))

    @admin_required
    def dashboard(self):
        db = None
        try:
            db = Database()
            metrics = db.fetch_one("""
                SELECT
                    (SELECT COUNT(*) FROM organizations) AS organizations,
                    (SELECT COUNT(*) FROM chatbots WHERE status = 'active') AS active_chatbots,
                    (SELECT COUNT(*) FROM conversations) AS conversations
            """)
            registrations = db.fetch_all("""
                SELECT o.id, o.name, o.status, o.created_at,
                       u.name AS owner_name, u.email AS owner_email
                FROM organizations AS o
                JOIN users AS u ON u.id = o.owner_user_id
                ORDER BY o.created_at DESC
                LIMIT 8
            """)
            activity = db.fetch_all("""
                SELECT activity_type, organization_name, occurred_at
                FROM (
                    SELECT 'Registration' AS activity_type,
                           o.name AS organization_name,
                           o.created_at AS occurred_at
                    FROM organizations AS o
                    UNION ALL
                    SELECT 'Conversation' AS activity_type,
                           o.name AS organization_name,
                           c.created_at AS occurred_at
                    FROM conversations AS c
                    JOIN chatbots AS b ON b.id = c.chatbot_id
                    JOIN organizations AS o ON o.id = b.organization_id
                ) AS platform_activity
                ORDER BY occurred_at DESC
                LIMIT 8
            """)
        except pymysql.MySQLError as error:
            current_app.logger.error("Admin dashboard database error: %s", error)
            abort(503, description="Dashboard data is temporarily unavailable.")
        finally:
            if db is not None:
                db.close()

        return render_template(
            "admin_dashboard.html",
            metrics=metrics,
            registrations=registrations,
            activity=activity,
        )

    @admin_required
    def organizations(self):
        db = None
        try:
            db = Database()
            organizations = db.fetch_all("""
                SELECT o.id, o.name, o.status, o.created_at,
                       u.name AS owner_name, u.email AS owner_email,
                       (SELECT COUNT(*) FROM chatbots AS b
                        WHERE b.organization_id = o.id) AS chatbot_count,
                       (SELECT COUNT(*) FROM conversations AS c
                        JOIN chatbots AS b ON b.id = c.chatbot_id
                        WHERE b.organization_id = o.id) AS conversation_count
                FROM organizations AS o
                JOIN users AS u ON u.id = o.owner_user_id
                ORDER BY o.created_at DESC
            """)
        except pymysql.MySQLError as error:
            current_app.logger.error("Organization management database error: %s", error)
            abort(503, description="Organization data is temporarily unavailable.")
        finally:
            if db is not None:
                db.close()

        return render_template(
            "admin_organizations.html",
            organizations=organizations,
        )

    @admin_required
    def update_organization_status(self, organization_id):
        status = request.form.get("status")
        if status not in {"active", "inactive"}:
            abort(400, description="Invalid organization status.")

        db = None
        try:
            db = Database()
            organization = db.fetch_one(
                "SELECT id FROM organizations WHERE id = %s",
                (organization_id,),
            )
            if not organization:
                abort(404)
            db.execute(
                "UPDATE organizations SET status = %s WHERE id = %s",
                (status, organization_id),
            )
        except pymysql.MySQLError as error:
            current_app.logger.error("Organization update database error: %s", error)
            abort(503, description="Organization status could not be updated.")
        finally:
            if db is not None:
                db.close()

        flash("Organization status updated.", "success")
        return redirect(url_for("admin.organizations"))
