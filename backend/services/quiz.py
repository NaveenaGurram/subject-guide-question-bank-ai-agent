import json
import uuid
import random

from services.retrieval import retrieve_unit_content
from services.chat import generate_answer

quiz_store = {}


def generate_quiz(
    subject_name,
    unit_name,
    difficulty="medium"
):

    result = retrieve_unit_content(
        subject_name,
        unit_name,
        sources=[
            "notes",
            "ppts",
            "question_bank"
        ]
    )

    # Subject / Unit validation
    if isinstance(result, dict):
        return result

    context = result

    if not context or len(context.strip()) == 0:
        return {
            "error": f"No study material found for {subject_name} - Unit {unit_name}"
        }

    prompt = f"""
You are an expert university examiner.

Generate EXACTLY 10 MCQs from the provided study material.

IMPORTANT:

Difficulty Rules:

EASY:
- Direct definitions
- Basic concepts
- Recall questions

MEDIUM:
- Concept understanding
- Application-based questions
- Comparisons

HARD:
- Analytical questions
- Scenario-based questions
- Tricky conceptual questions

Selected Difficulty:
{difficulty}

Rules:

1. Use ONLY the provided study material.
2. Do NOT use outside knowledge.
3. Cover different topics from the unit.
4. Generate exactly 10 questions.
5. Return valid JSON only.
6. No markdown.
7. No code blocks.
8. No extra text.

JSON Format:

[
  {{
    "question":"Question text",
    "options": {{
      "A":"Option A",
      "B":"Option B",
      "C":"Option C",
      "D":"Option D"
    }},
    "correct_answer":"A",
    "explanation":"Explanation"
  }}
]

Study Material:

{context}
"""

    response = generate_answer(
        prompt,
        ""
    )

    # Clean LLM output
    response = response.strip()

    response = (
        response
        .replace("```json", "")
        .replace("```", "")
        .strip()
    )

    try:
        questions = json.loads(response)

    except Exception as e:

        

        return {
            "error": "Quiz generation failed",
            "details": str(e),
            "raw_output": response
        }

    if not isinstance(questions, list):
        return {
            "error": "Invalid quiz format returned by AI"
        }

    random.shuffle(questions)

    quiz_id = str(uuid.uuid4())

    quiz_store[quiz_id] = {
        "subject": subject_name,
        "unit": unit_name,
        "correct_answers": [
            q["correct_answer"]
            for q in questions
        ]
    }

    

    return {
        "quiz_id": quiz_id,
        "subject": subject_name,
        "unit": unit_name,
        "difficulty": difficulty,
        "questions": questions
    }