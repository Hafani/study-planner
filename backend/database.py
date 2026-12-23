import os

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

load_dotenv()
DATABASE_URL = os.environ["DATABASE_URL"]

#engine manages connections to PostgresSQL
engine = create_engine(DATABASE_URL, echo=False)

#create session which makes one conversation with database
SessionLocal= sessionmaker(bind=engine)

#every class table inherits from base , so SQLAlchemy knows about them
class Base(DeclarativeBase):
    pass

#each request gets its own session and must close afterwards
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()