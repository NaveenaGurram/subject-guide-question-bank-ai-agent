from services.multi_router import decide_sources
from services.retrieval import retrieve_from_multiple_sources
from services.chat import generate_answer


def generate_question_bank(subject_name, unit_name):

    query = f"question bank for {unit_name}"

    sources = decide_sources(query)

    docs = retrieve_from_multiple_sources(
        query,
        subject_name,
        sources
    )

    if not docs:
        return {
            "error": "No study material found."
        }

    context = "\n\n".join(
        [doc.page_content for doc in docs]
    )

    prompt = f"""
You are an expert university examiner.

Using ONLY the provided context,
generate a complete Question Bank.

Context:
{context}

Unit:
{unit_name}

Generate:

1. 20 Multiple Choice Questions (MCQs)
   - Include 4 options
   - Mark the correct answer

2. 10 Two-Mark Questions

3. 10 Five-Mark Questions

4. 5 Ten-Mark Questions

5. 10 Viva Questions

Rules:
- Questions should cover all important topics.
- Questions should be suitable for semester exams.
- Do not repeat questions.
- Use proper formatting.
"""

    question_bank = generate_answer(
        prompt,
        context
    )

    return {
        "subject": subject_name,
        "unit": unit_name,
        "sources_used": sources,
        "question_bank": question_bank
    }