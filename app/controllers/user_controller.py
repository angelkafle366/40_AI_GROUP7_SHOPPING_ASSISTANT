from flask import render_template
class UserController:
    def __init__(self):
        pass
    def home(self):
        # Landing page (frontend stage). Backend features plug in later.
        return render_template("home.html")
    def createUsers(self):
        #  all business login here
        # data control garne user register garne code yaha aauxa 
        # yo main login center ho!
        # yo sanga database connect hunxa ani sabai function kam garxa!
        return render_template("about.html")
    def login(self):
        return "login"


    def adminchnages(self):
        return "changes"
