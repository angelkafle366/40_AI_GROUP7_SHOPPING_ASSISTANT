
from flask import Blueprint, jsonify

from app.models.database import Database


class ApiRoutes:
    def __init__(self):
        """Create the API blueprint."""
        self.bp = Blueprint("api", __name__)

    def health(self):
        """Report application and database availability."""
        db_ok = Database.check_connection()
        body = {
            "status": "ok" if db_ok else "degraded",
            "app": "Kinzo",
            "database": "connected" if db_ok else "unreachable",
        }
        return jsonify(body), (200 if db_ok else 503)

    def registerBlueprint(self):
        self.bp.route("/health", methods=["GET"])(self.health)
        return self.bp
