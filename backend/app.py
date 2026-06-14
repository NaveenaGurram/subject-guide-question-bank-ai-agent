from importlib.resources import files
from urllib import request
from fastapi import FastAPI, UploadFile, File, Form
from services.document_loader import (
    load_pdf,
    load_docx,
    load_pptx,
    load_image
)
from services.chunking import split_text
from services.embedding import store_chunks
from services.retrieval import retrieve_documents
from pydantic import BaseModel
from services.agent_router import decide_document_type

from services.chat import generate_answer

from typing import List
from fastapi import UploadFile, File

from services.multi_router import decide_sources
from services.retrieval import retrieve_from_multiple_sources
from services.question_bank import generate_question_bank
from services.roadmap import generate_roadmap
from services.quiz import generate_quiz
from services.flashcards import generate_flashcards
from services.study_planner import generate_study_plan
from services.quiz_evaluator import evaluate_quiz
from services.progress_analyzer import get_progress_report
from fastapi.middleware.cors import CORSMiddleware
from database import engine
from models import Base, StudyPlan, Upload
from database import SessionLocal
from models import User
from schemas import RegisterRequest
from auth import hash_password

from schemas import LoginRequest
from auth import verify_password

from services.subject_assistant import ask_subject_question

from fastapi.staticfiles import StaticFiles

import os

from models import QuizResult

from fastapi import Form

app = FastAPI()

Base.metadata.create_all(bind=engine)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:8080",
        "http://localhost:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


UPLOAD_FOLDER = "uploads"

os.makedirs(UPLOAD_FOLDER, exist_ok=True)


@app.get("/")
def home():
    return {"message": "Subject Guide AI Running"}

@app.post("/register")
async def register(
    request: RegisterRequest
):

    db = SessionLocal()

    existing_user = db.query(User).filter(
        User.email == request.email
    ).first()

    if existing_user:

        return {
            "message": "Email already registered"
        }

    new_user = User(
        full_name=request.full_name,
        email=request.email,
        password=hash_password(
            request.password
        )
    )

    db.add(new_user)
    db.commit()

    return {
        "message": "Registration successful"
    }


@app.post("/login")
async def login(
    request: LoginRequest
):

    db = SessionLocal()

    user = db.query(User).filter(
        User.email == request.email
    ).first()

    if not user:
        return {
            "success": False,
            "message": "User not found"
        }

    if not verify_password(
        request.password,
        user.password
    ):
        return {
            "success": False,
            "message": "Invalid password"
        }

    return {
        "success": True,
        "message": "Login successful",
        "user": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email
        }
    }

app.mount(
    "/files",
    StaticFiles(directory="uploads"),
    name="files"
)

@app.post("/upload")
async def upload_file(
    user_id: int = Form(...),
    subject_name: str = Form(...),
    unit_name: str = Form(...),
    document_type: str = Form(...),
    files: List[UploadFile] = File(...)
):

    results = []
    db = SessionLocal()

    for file in files:

        # Check duplicate
        existing_file = db.query(Upload).filter(
            Upload.user_id == user_id,
            Upload.file_name == file.filename,
            Upload.subject_name == subject_name,
            Upload.unit_name == unit_name
        ).first()

        if existing_file:
            results.append({
                "filename": file.filename,
                "status": "Already uploaded"
            })
            continue

        file_path = os.path.join(
            UPLOAD_FOLDER,
            file.filename
        )

        with open(file_path, "wb") as f:
            f.write(await file.read())

        extracted_text = ""

        if file.filename.endswith(".pdf"):
            extracted_text = load_pdf(file_path)

        elif file.filename.endswith(".docx"):
            extracted_text = load_docx(file_path)

        elif file.filename.endswith(".pptx"):
            extracted_text = load_pptx(file_path)

        elif file.filename.lower().endswith(
            (".jpg", ".jpeg", ".png")
        ):
            extracted_text = load_image(file_path)

        chunks = split_text(extracted_text)

        store_chunks(
            chunks,
            subject_name,
            unit_name,
            document_type
        )

        upload_record = Upload(
    user_id=user_id,
    subject_name=subject_name,
    unit_name=unit_name,
    document_type=document_type,
    file_name=file.filename,
    file_path=file_path
)
        print(
    upload_record.user_id,
    upload_record.subject_name,
    upload_record.unit_name,
    upload_record.file_name
)
        db.add(upload_record)

        results.append({
            "filename": file.filename,
            "chunks": len(chunks),
            "status": "Uploaded"
        })

    print("User ID:", user_id)
    print("Uploads before commit:",
    db.query(Upload).count())
    

    db.commit()
    print("Uploads after commit:",
      db.query(Upload).count())
    db.close()

    return {
        "message": "Files processed successfully",
        "files": results
    }

class QuestionRequest(BaseModel):
    subject_name: str
    question: str


@app.post("/ask")
async def ask_question(
    request: QuestionRequest
):

    result = ask_subject_question(
        request.subject_name,
        request.question
    )

    return result

class QuestionBankRequest(BaseModel):
    subject_name: str
    unit_name: str

@app.post("/question-bank")
async def question_bank(request: QuestionBankRequest):

    result = generate_question_bank(
        request.subject_name,
        request.unit_name
    )

    return result

class RoadmapRequest(BaseModel):
    subject_name: str

@app.post("/roadmap")
async def roadmap(request: RoadmapRequest):

    result = generate_roadmap(
        request.subject_name
    )

    return result

class QuizRequest(BaseModel):
    subject_name: str
    unit_name: str
    difficulty: str = "medium"

@app.post("/quiz")
async def quiz(request: QuizRequest):



    result = generate_quiz(
        request.subject_name,
        request.unit_name,
        request.difficulty
    )

    

    return result

class FlashcardsRequest(BaseModel):
    subject_name: str
    unit_name: str

@app.post("/flashcards")
async def flashcards(request: FlashcardsRequest):

    result = generate_flashcards(
        request.subject_name,
        request.unit_name
    )

    return result

class StudyPlannerRequest(BaseModel):
    user_id: int
    subject_name: str
    total_units: int
    days_left: int
    hours_per_day: int

@app.post("/study-planner")
async def create_study_plan(
    request: StudyPlannerRequest
):



    result = generate_study_plan(

        request.subject_name,
        request.total_units,
        request.days_left,
        request.hours_per_day
    )
    if result.get("success") is False:
        return result
    db = SessionLocal()

    plan = StudyPlan(
    user_id=request.user_id,
    subject_name=request.subject_name,
    total_units=request.total_units,
    days_left=request.days_left,
    hours_per_day=request.hours_per_day,
    tasks=result["tasks"],
    progress={}
)

    db.add(plan)
    db.commit()
    db.close()

    return result

from typing import List
from pydantic import BaseModel


class QuizSubmission(BaseModel):

    user_id: int

    quiz_id: str

    student_answers: List[str]

@app.post("/submit-quiz")
async def submit_quiz(
    request: QuizSubmission
):

    result = evaluate_quiz(
        request.user_id,
        request.quiz_id,
        request.student_answers
    )
    print(result)
    return result

@app.get("/progress/{user_id}")
async def progress(user_id: int):

    return get_progress_report(user_id)

@app.get("/uploads/{user_id}")
async def get_uploads(user_id: int):

    db = SessionLocal()

    uploads = db.query(Upload).filter(
        Upload.user_id == user_id
    ).all()

    result = []

    for u in uploads:
        result.append({
            "id": u.id,
            "file_name": u.file_name,
            "subject_name": u.subject_name,
            "document_type": u.document_type,
            "file_url": f"http://localhost:8000/files/{u.file_name}",
            "created_at": u.uploaded_at
        })

    db.close()

    return result

@app.delete("/upload/{upload_id}")
async def delete_upload(upload_id: int):

    db = SessionLocal()

    upload = db.query(Upload).filter(
        Upload.id == upload_id
    ).first()

    if not upload:
        db.close()
        return {"message": "File not found"}

    if os.path.exists(upload.file_path):
        os.remove(upload.file_path)

    db.delete(upload)

    db.commit()
    db.close()

    return {
        "message": "File deleted successfully"
    }


@app.get("/dashboard/{user_id}")
async def dashboard_stats(user_id: int):

    db = SessionLocal()

    total_documents = db.query(Upload).filter(
        Upload.user_id == user_id
    ).count()

    total_subjects = db.query(
        Upload.subject_name
    ).filter(
        Upload.user_id == user_id
    ).distinct().count()

    quiz_results = db.query(QuizResult).filter(
        QuizResult.user_id == user_id
    ).all()

    quizzes_taken = len(quiz_results)

    average_score = 0

    if quizzes_taken > 0:

        average_score = round(
            sum(
                q.percentage
                for q in quiz_results
            ) / quizzes_taken,
            2
        )

    db.close()

    return {
        "subjects": total_subjects,
        "documents": total_documents,
        "quizzes_taken": quizzes_taken,
        "average_score": average_score
    }

@app.get("/recent-activity/{user_id}")
async def recent_activity(user_id: int):

    db = SessionLocal()

    uploads = (
        db.query(Upload)
        .filter(Upload.user_id == user_id)
        .order_by(Upload.uploaded_at.desc())
        .limit(5)
        .all()
    )

    quizzes = (
        db.query(QuizResult)
        .filter(QuizResult.user_id == user_id)
        .order_by(QuizResult.attempted_at.desc())
        .limit(5)
        .all()
    )

    activities = []

    for upload in uploads:

        activities.append({
            "type": "upload",
            "title": f"Uploaded {upload.file_name}",
            "subject_name": upload.subject_name,
            "document_type": upload.document_type,
            "uploaded_at": upload.uploaded_at
        })

    for quiz in quizzes:

        activities.append({
            "type": "quiz",
            "title": f"Completed Quiz - {quiz.subject_name} Unit {quiz.unit_name}",
            "subject_name": quiz.subject_name,
            "percentage": quiz.percentage,
            "uploaded_at": quiz.attempted_at
        })

    activities.sort(
        key=lambda x: x["uploaded_at"],
        reverse=True
    )

    db.close()

    return activities[:10]

from services.topic_extractor import extract_unit_topics

class UnitTopicsRequest(BaseModel):
    subject_name: str
    unit_name: str


@app.post("/unit-topics")
async def unit_topics(request: UnitTopicsRequest):

    result = extract_unit_topics(
        request.subject_name,
        request.unit_name
    )
    return result


from services.topic_details import get_topic_details

class TopicRequest(BaseModel):
    subject_name: str
    unit_name: str
    topic: str

@app.post("/topic-details")
async def topic_details(request: TopicRequest):

    result = get_topic_details(
        request.subject_name,
        request.unit_name,
        request.topic
    )

    return result

import os

@app.get("/subjects")
async def get_subjects():

    vector_db_path = "vector_db"

    if not os.path.exists(vector_db_path):
        return {
            "subjects": []
        }

    subjects = [
        folder
        for folder in os.listdir(vector_db_path)
        if os.path.isdir(
            os.path.join(vector_db_path, folder)
        )
    ]

    return {
        "subjects": subjects
    }

@app.get("/study-plan/{user_id}")
async def get_latest_study_plan(user_id: int):

    db = SessionLocal()

    plan = (
        db.query(StudyPlan)
        .filter(StudyPlan.user_id == user_id)
        .order_by(StudyPlan.created_at.desc())
        .first()
    )

    db.close()

    if not plan:
        return {
            "success": False
        }

    completed = len(
        [v for v in plan.progress.values() if v]
    )

    total = len(plan.tasks)

    return {
        "success": True,
        "subject_name": plan.subject_name,
        "tasks": plan.tasks,
        "progress": plan.progress,
        "completed": completed,
        "total": total
    }

@app.put("/study-plan-progress")
async def update_progress(data: dict):

    db = SessionLocal()

    plan = db.query(StudyPlan).filter(
        StudyPlan.user_id == data["user_id"]
    ).order_by(
        StudyPlan.created_at.desc()
    ).first()

    if not plan:
        return {"success": False}

    plan.progress = data["progress"]

    db.commit()
    db.close()

    return {"success": True}

@app.delete("/study-plan/{user_id}")
async def delete_study_plan(user_id: int):

    db = SessionLocal()

    plans = db.query(StudyPlan).filter(
        StudyPlan.user_id == user_id
    ).all()

    print("TOTAL PLANS FOUND:", len(plans))

    for plan in plans:
        db.delete(plan)

    db.commit()
    db.close()

    return {
        "success": True,
        "message": "All study plans deleted"
    }

class UpdateProfileRequest(BaseModel):
    full_name: str

@app.put("/profile/{user_id}")
async def update_profile(
    user_id: int,
    request: UpdateProfileRequest
):
    db = SessionLocal()

    user = db.query(User).filter(
        User.id == user_id
    ).first()

    if not user:
        db.close()
        return {
            "success": False,
            "message": "User not found"
        }

    user.full_name = request.full_name

    db.commit()
    db.close()

    return {
        "success": True,
        "message": "Profile updated"
    }