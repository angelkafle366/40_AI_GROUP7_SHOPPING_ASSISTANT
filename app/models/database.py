import pymysql
import config


class Database:
    """Handles all MySQL work for the app."""

    def __init__(self):
        """Open a database connection when the object is created."""
        self.__connection = pymysql.connect(
            host=config.MYSQL_HOST,
            port=config.MYSQL_PORT,
            user=config.MYSQL_USER,
            password=config.MYSQL_PASSWORD,
            database=config.MYSQL_DATABASE,
            cursorclass=pymysql.cursors.DictCursor,
            connect_timeout=5,
        )

    def fetch_one(self, query, params=None):
        """Run a query and return ONE result (or None)."""
        cursor = self.__connection.cursor()
        cursor.execute(query, params)
        result = cursor.fetchone()
        cursor.close()
        return result

    def fetch_all(self, query, params=None):
        """Run a query and return ALL results as a list."""
        cursor = self.__connection.cursor()
        cursor.execute(query, params)
        results = cursor.fetchall()
        cursor.close()
        return results

    def execute(self, query, params=None):
        """Run a query that changes data (INSERT, UPDATE, DELETE)."""
        cursor = self.__connection.cursor()
        cursor.execute(query, params)
        self.__connection.commit()
        cursor.close()

    def close(self):
        """Close the database connection."""
        self.__connection.close()

    @staticmethod
    def check_connection():
        """Try to connect and run SELECT 1. Returns True/False."""
        try:
            db = Database()
            db.fetch_one("SELECT 1 AS ok")
            db.close()
            return True
        except Exception:
            return False

    @staticmethod
    def create_tables():
        """Create the database tables if they do not exist yet."""
        db = Database()
        db.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(100) NOT NULL UNIQUE,
                password VARCHAR(255) NOT NULL,
                role VARCHAR(20) NOT NULL DEFAULT 'user',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        if config.ADMIN_EMAIL and config.ADMIN_PASSWORD:
            from werkzeug.security import generate_password_hash

            admin = db.fetch_one(
                "SELECT * FROM users WHERE email = %s", (config.ADMIN_EMAIL,)
            )
            password_hash = generate_password_hash(config.ADMIN_PASSWORD)
            if not admin:
                db.execute(
                    "INSERT INTO users (name, email, password, role) "
                    "VALUES (%s, %s, %s, %s)",
                    (
                        config.ADMIN_NAME,
                        config.ADMIN_EMAIL,
                        password_hash,
                        "admin",
                    ),
                )
            else:
                db.execute(
                    "UPDATE users SET name = %s, password = %s, role = %s "
                    "WHERE id = %s",
                    (
                        config.ADMIN_NAME,
                        password_hash,
                        "admin",
                        admin["id"],
                    ),
                )

        db.execute("""
            CREATE TABLE IF NOT EXISTS organizations (
                id INT AUTO_INCREMENT PRIMARY KEY,
                owner_user_id INT NOT NULL,
                name VARCHAR(160) NOT NULL,
                status VARCHAR(20) NOT NULL DEFAULT 'active',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                INDEX idx_organizations_status (status),
                INDEX idx_organizations_created_at (created_at),
                CONSTRAINT fk_organizations_owner
                    FOREIGN KEY (owner_user_id) REFERENCES users(id)
            )
        """)

        db.execute("""
            CREATE TABLE IF NOT EXISTS chatbots (
                id INT AUTO_INCREMENT PRIMARY KEY,
                organization_id INT NOT NULL,
                name VARCHAR(160) NOT NULL,
                status VARCHAR(20) NOT NULL DEFAULT 'active',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                INDEX idx_chatbots_organization (organization_id),
                INDEX idx_chatbots_status (status),
                CONSTRAINT fk_chatbots_organization
                    FOREIGN KEY (organization_id) REFERENCES organizations(id)
            )
        """)

        db.execute("""
            CREATE TABLE IF NOT EXISTS conversations (
                id INT AUTO_INCREMENT PRIMARY KEY,
                chatbot_id INT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                INDEX idx_conversations_chatbot (chatbot_id),
                INDEX idx_conversations_created_at (created_at),
                CONSTRAINT fk_conversations_chatbot
                    FOREIGN KEY (chatbot_id) REFERENCES chatbots(id)
            )
        """)

        db.close()
