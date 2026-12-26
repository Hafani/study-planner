from datetime import date

from sqlalchemy import CheckConstraint, ForeignKey, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from database import Base

#user table : modules belong to user
class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(String(255), unique=True)
    password_hash: Mapped[str] = mapped_column(String(255))

#modules table
class Module(Base):
    __tablename__ = "modules"
    __table_args__ = (
        # Rules the DATABASE enforces
        CheckConstraint("semester IN (1, 2)", name="semester_is_1_or_2"),
        UniqueConstraint("user_id", "code", name="one_code_per_user"),   # no duplicates
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    #foreign key: to match user id so that deleting a user deletes their modules
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"))
    code: Mapped[str] = mapped_column(String(20))
    name: Mapped[str] = mapped_column(String(100))
    semester: Mapped[int]
    exam_date: Mapped[date | None]