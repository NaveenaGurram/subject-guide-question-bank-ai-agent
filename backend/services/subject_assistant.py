from services.retrieval import retrieve_subject_content
from services.chat import generate_answer


def ask_subject_question(
    subject_name,
    question
):

    docs = retrieve_subject_content(
        subject_name=subject_name,
        question=question
    )

    if len(docs) == 0:

        fallback_prompt = f"""
Provide a short academic explanation.

Topic:
{question}

Requirements:
- Simple language
- Important points
- 5 to 10 lines
"""

        fallback_answer = generate_answer(
            fallback_prompt,
            ""
        )

        return {
            "success": False,
            "answer":
                "This topic was not found in the uploaded study material.\n\n"
                + fallback_answer,
            "sources": []
        }

    context = ""

    source_names = set()

    for doc in docs[:8]:

        context += "\n\n" + doc.page_content

        if "source" in doc.metadata:
            source_names.add(
                doc.metadata["source"]
            )

    prompt = f"""
Answer ONLY using the provided study material.

Question:
{question}

Context:
{context}

Rules:
- Give a detailed answer.
- Use bullet points where useful.
- Explain concepts clearly.
- Do not use outside knowledge.
"""

    answer = generate_answer(
        prompt,
        context
    )

    return {
        "success": True,
        "answer": answer,
        "sources": list(source_names)
    }