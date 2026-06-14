import re
import random

from services.retrieval import (
    retrieve_from_multiple_sources
)

from services.chat import generate_answer


def generate_flashcards(
    subject_name,
    unit_name
):

    retrieval_queries = [
        "important concepts",
        "definitions",
        "key topics",
        "important questions",
        "applications",
        "examples",
        "theory concepts"
    ]

    query = random.choice(retrieval_queries)

    docs = retrieve_from_multiple_sources(
        question=f"{query} {random.randint(1,1000)}",
        subject_name=subject_name,
        unit_name=unit_name,
        sources=[
            "notes",
            "ppts",
            "question_bank"
        ]
    )

    if not docs:
        return {
            "error": "No study material found."
        }

    random.shuffle(docs)
    docs = docs[:12]

    context = "\n\n".join(
        [doc.page_content for doc in docs]
    )

    prompt = f"""
Generate exactly 10 revision flashcards.

Subject: {subject_name}
Unit: {unit_name}

Use ONLY the provided study material.

IMPORTANT RULES:

- Generate exactly 10 flashcards.
- Questions must be short.
- Answers must be short.
- Answer length maximum 15 words.
- Answer must not exceed 2 lines.
- No paragraphs.
- No examples.
- No explanations.
- No numbering.
- No markdown.

Return ONLY in this format:

Q: What is Normalization?
A: Process of reducing redundancy.

Q: What is BCNF?
A: Every determinant must be a candidate key.
"""

    response = generate_answer(
        prompt,
        context
    )

    cards = []

    pattern = r"Q:\s*(.*?)\s*A:\s*(.*?)(?=\n\s*Q:|$)"

    matches = re.findall(
        pattern,
        response,
        re.DOTALL
    )

    for question, answer in matches:

        answer = answer.replace("\n", " ")

        words = answer.split()

        answer = " ".join(words[:15])

        cards.append({
            "front": question.strip(),
            "back": answer.strip()
        })

    if len(cards) == 0:
        return {
            "error": "Unable to generate flashcards."
        }

    return {
        "subject": subject_name,
        "unit": unit_name,
        "cards": cards
    }