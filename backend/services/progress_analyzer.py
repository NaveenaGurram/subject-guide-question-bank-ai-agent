from database import SessionLocal
from models import QuizResult


def get_progress_report(user_id):

    db = SessionLocal()

    quizzes = db.query(QuizResult).filter(
        QuizResult.user_id == user_id
    ).all()

    if len(quizzes) == 0:

        db.close()

        return {
            "message": "No quiz attempts found.",
            "total_attempts": 0
        }

    total_percentage = 0

    strong_units = []
    weak_units = []

    subject_stats = {}

    quiz_history = []

    for quiz in quizzes:

        percentage = quiz.percentage

        total_percentage += percentage

        if percentage >= 75:

            strong_units.append(
                f"{quiz.subject_name} - Unit {quiz.unit_name}"
            )

        elif percentage < 50:

            weak_units.append(
                f"{quiz.subject_name} - Unit {quiz.unit_name}"
            )

        if quiz.subject_name not in subject_stats:

            subject_stats[quiz.subject_name] = {
                "attempts": 0,
                "total_percentage": 0
            }

        subject_stats[
            quiz.subject_name
        ]["attempts"] += 1

        subject_stats[
            quiz.subject_name
        ]["total_percentage"] += percentage

        quiz_history.append({
            "subject": quiz.subject_name,
            "unit": quiz.unit_name,
            "score": quiz.score,
            "total_questions": quiz.total_questions,
            "percentage": percentage,
            "attempted_at": str(
                quiz.attempted_at
            )
        })

    overall_progress = round(
        total_percentage / len(quizzes),
        2
    )

    subject_wise_progress = {}

    for subject, data in subject_stats.items():

        avg = round(
            data["total_percentage"]
            / data["attempts"],
            2
        )

        subject_wise_progress[subject] = {
            "average_percentage": avg,
            "attempts": data["attempts"]
        }

    recommendations = []

    if weak_units:

        recommendations.append(
            "Revise weak units before attempting advanced quizzes."
        )

    if overall_progress < 50:

        recommendations.append(
            "Focus on fundamentals and study guides."
        )

    elif overall_progress < 75:

        recommendations.append(
            "Practice more quizzes and flashcards."
        )

    else:

        recommendations.append(
            "Excellent progress. Start revision and mock tests."
        )

    db.close()

    return {
        "overall_progress": overall_progress,
        "subject_wise_progress": subject_wise_progress,
        "strong_units": strong_units,
        "weak_units": weak_units,
        "recommendations": recommendations,
        "total_attempts": len(quizzes),
        "quiz_history": quiz_history
    }