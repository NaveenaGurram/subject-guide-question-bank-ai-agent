from services.quiz import quiz_store

from database import SessionLocal
from models import QuizResult


def evaluate_quiz(
    user_id,
    quiz_id,
    student_answers
):

    if quiz_id not in quiz_store:

        return {
            "error": "Quiz not found."
        }

    quiz_data = quiz_store[quiz_id]

    correct_answers = quiz_data["correct_answers"]

    total_questions = len(correct_answers)

    score = 0

    results = []

    for i in range(total_questions):

        correct = correct_answers[i]

        student = (
            student_answers[i]
            if i < len(student_answers)
            else "Not Answered"
        )

        is_correct = (
            student == correct
        )

        if is_correct:
            score += 1

        results.append({
            "question_no": i + 1,
            "student_answer": student,
            "correct_answer": correct,
            "result": (
                "Correct"
                if is_correct
                else "Wrong"
            )
        })

    percentage = round(
        (score / total_questions) * 100,
        2
    )

    if percentage >= 80:
        performance = "Excellent"

    elif percentage >= 60:
        performance = "Good"

    elif percentage >= 40:
        performance = "Average"

    else:
        performance = "Needs Improvement"



    # Save in database
    db = SessionLocal()

    quiz_record = QuizResult(
    user_id=user_id,
    subject_name=quiz_data["subject"],
    unit_name=quiz_data["unit"],
    score=score,
    total_questions=total_questions,
    percentage=percentage
)

    db.add(quiz_record)
    db.commit()
    db.close()

    return {
        "subject": quiz_data["subject"],
        "unit": quiz_data["unit"],
        "score": score,
        "total_questions": total_questions,
        "percentage": percentage,
        "performance": performance,
        "results": results
    }