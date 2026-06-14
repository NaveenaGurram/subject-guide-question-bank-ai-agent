from services.retrieval import retrieve_from_multiple_sources
from services.chat import generate_answer


def generate_roadmap(subject_name):

    docs = retrieve_from_multiple_sources(
        question="syllabus roadmap",
        subject_name=subject_name,
        sources=["syllabus"]
    )

    if not docs:
        return {
            "error": "No syllabus found."
        }

    context = "\n\n".join(
        [doc.page_content for doc in docs]
    )

    prompt = f"""
You are an expert academic mentor.

Using ONLY the syllabus provided below,
create a complete study roadmap.

Syllabus:
{context}

Generate:

1. Subject Overview

2. Week-by-Week Study Plan

3. Unit-wise Learning Order

4. High Weightage Topics

5. Topics Requiring Extra Practice

6. Revision Strategy

7. Exam Preparation Strategy

8. Last Week Revision Plan

Make the roadmap suitable for semester exam preparation.

Give detailed content.
"""

    roadmap = generate_answer(
        prompt,
        context
    )

    return {
        "subject": subject_name,
        "roadmap": roadmap
    }