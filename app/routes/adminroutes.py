
from flask import Blueprint

from app.controllers.admincontroller import AdminController


class AdminRoutes:
    def __init__(self):
        """Create the admin blueprint and controller."""
        self.bp = Blueprint("admin", __name__)
        self.controller = AdminController()

    def registerBlueprint(self):
        self.bp.add_url_rule(
            "/login",
            view_func=self.controller.login,
            methods=["GET", "POST"],
        )
        self.bp.add_url_rule(
            "/",
            view_func=self.controller.dashboard,
            endpoint="dashboard",
        )
        self.bp.add_url_rule(
            "/dashboard",
            view_func=self.controller.dashboard,
        )
        self.bp.add_url_rule(
            "/logout",
            view_func=self.controller.logout,
            methods=["POST"],
        )
        self.bp.add_url_rule(
            "/organizations",
            view_func=self.controller.organizations,
        )
        self.bp.add_url_rule(
            "/organizations/<int:organization_id>/status",
            view_func=self.controller.update_organization_status,
            methods=["POST"],
        )
        return self.bp
