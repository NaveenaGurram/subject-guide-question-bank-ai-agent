import json
import re

from services.chat import generate_answer
from services.retrieval import get_source_content


def extract_unit_topics(
    subject_name,
    unit_name
):

    syllabus_docs = get_source_content(
        subject_name=subject_name,
        unit_name=unit_name,
        source="syllabus"
    )

    if len(syllabus_docs) == 0:
        return {
            "success": False,
        "message": f"Syllabus file for Unit {unit_name} has not been uploaded yet.",
        "unit_title": "",
        "topics": []
        }

    syllabus_text = "\n\n".join(syllabus_docs)

    prompt = f"""
You are an academic syllabus analyzer.

Extract ONLY the details for:

UNIT {unit_name}

Return ONLY valid JSON.

JSON Format:

{{
  "unit_title": "",
  "topics": [
    {{
      "main_topic": "",
      "sub_topics": []
    }}
  ]
}}

Rules:

1. Extract ONLY UNIT {unit_name}.
2. Ignore other units.
3. Preserve topic names exactly.
4. Group subtopics under their main topic.
5. Return valid JSON only.
6. Do not use markdown.
7. Do not write explanations.

Syllabus:

{syllabus_text}
"""

    response = generate_answer(
        prompt,
        syllabus_text
    )

    try:

        response = re.sub(
            r"```json|```",
            "",
            response
        ).strip()

        data = json.loads(response)

        if "unit_title" not in data:
            data["unit_title"] = ""

        if "topics" not in data:
            data["topics"] = []

        return data

    except Exception as e:

        print(
            "Topic Extraction Error:",
            e
        )

        print(
            "Raw Response:",
            response
        )

        return {
            "success": False,
    "message": "Unable to extract topics from syllabus.",
    "unit_title": "",
    "topics": []
        }