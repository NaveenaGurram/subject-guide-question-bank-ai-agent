import json
import re

from services.retrieval import retrieve_from_multiple_sources
from services.chat import generate_answer


def get_topic_details(
    subject_name,
    unit_name,
    topic
):

    docs = retrieve_from_multiple_sources(
        question=topic,
        subject_name=subject_name,
        unit_name=unit_name,
        sources=[
            "notes",
            "ppts",
            "question_bank"
        ]
    )

    if len(docs) == 0:

        return {
        "success": False,
        "topic": topic,
        "message": f"'{topic}' was not found in the uploaded notes, PPTs, or PDFs."
    }

    MAX_CHARS = 8000

    context = ""

    for doc in docs:

        content = doc.page_content

        if len(context) + len(content) > MAX_CHARS:
            break

        context += "\n\n" + content

    prompt = f"""
You are an expert academic tutor.

Generate complete topic details.

Topic:
{topic}

Use ONLY the provided context.

Return ONLY valid JSON.

JSON Format:

{{
    "topic": "",
    "overview": "",
    "explanation": "",
    "keywords": [],
    "keyPoints": [],
    "examples": [],
    "conclusion": ""
}}

Rules:

- overview = 3 to 5 lines
- explanation = detailed but simple
- keywords = exactly 10 keywords
- keyPoints = exactly 10 points
- examples = 3 to 5 examples if available
- conclusion = short summary
- Return JSON only
- No markdown
- No explanations outside JSON

Context:

{context}
"""

    response = generate_answer(
        prompt,
        context
    )

    try:

        response = re.sub(
            r"```json|```",
            "",
            response
        ).strip()

        result = json.loads(response)

        required_keys = [
            "topic",
            "overview",
            "explanation",
            "keywords",
            "keyPoints",
            "examples",
            "conclusion"
        ]

        for key in required_keys:

            if key not in result:

                if key in [
                    "keywords",
                    "keyPoints",
                    "examples"
                ]:
                    result[key] = []
                else:
                    result[key] = ""

        return result

    except Exception as e:

        print(
            "Topic Details JSON Error:",
            e
        )

        print(
            "Raw Response:",
            response
        )

        return {
    "success": False,
    "topic": topic,
    "message": "Unable to generate topic details. Please try again."
}