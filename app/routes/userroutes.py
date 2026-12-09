
from flask import Blueprint

from app.controllers.usercontroller import UserController

class UserRoutes:
    def __init__(self):
        """Create the blueprint and controller objects."""
        self.bp = Blueprint("user", __name__)
        self.controller = UserController()

    def registerBlueprint(self):
        self.bp.route("/")(self.controller.home)
        self.bp.route("/createusers")(self.controller.createUsers)
        self.bp.route("/login")(self.controller.login)
        return self.bp
