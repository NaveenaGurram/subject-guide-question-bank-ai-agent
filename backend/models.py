


from pydantic import BaseModel

from sqlalchemy import Column, Integer, String, DateTime, JSON
from datetime import datetime
from database import Base

class User(Base):

    __tablename__ = "users"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    full_name = Column(
        String,
        nullable=False
    )

    email = Column(
        String,
        unique=True,
        nullable=False
    )

    password = Column(
        String,
        nullable=False
    )

class Upload(Base):
    __tablename__ = "uploads"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer)

    subject_name = Column(String)

    unit_name = Column(String)

    document_type = Column(String)

    file_name = Column(String)

    file_path = Column(String)

    uploaded_at = Column(
    DateTime,
    default=datetime.utcnow
)
    
class QuizResult(Base):

    __tablename__ = "quiz_results"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    user_id = Column(
        Integer,
        nullable=False
    )

    subject_name = Column(
        String,
        nullable=False
    )

    unit_name = Column(
        String,
        nullable=False
    )

    score = Column(
        Integer,
        nullable=False
    )

    total_questions = Column(
        Integer,
        nullable=False
    )

    percentage = Column(
        Integer,
        nullable=False
    )

    attempted_at = Column(
        DateTime,
        default=datetime.utcnow
    )




class StudyPlan(Base):
    __tablename__ = "study_plans"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(Integer)

    subject_name = Column(String)

    total_units = Column(Integer)

    days_left = Column(Integer)

    hours_per_day = Column(Integer)

    tasks = Column(JSON)

    progress = Column(JSON, default={})

    created_at = Column(DateTime, default=datetime.utcnow)
