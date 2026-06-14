def decide_sources(question):

    question = question.lower()

    # Study Guide
    if (
        "study guide" in question or
        "summary" in question or
        "notes" in question or
        "revision" in question
    ):
        return [
            "syllabus",
            "notes",
            "ppts",
            "question_bank"
        ]

    # Question Generation
    elif (
        "important questions" in question or
    "question bank" in question or
    "mcq" in question or
    "viva" in question or
    "2 marks" in question or
    "5 marks" in question or
    "10 marks" in question
    ):
        return [
            "syllabus",
            "notes",
            "ppts",
            "question_bank"
        ]

    # Syllabus Related
    elif (
        "unit" in question or
        "topic" in question or
        "topics" in question or
        "curriculum" in question or
        "syllabus" in question
    ):
        return [
            "syllabus"
        ]

    # Concept Explanation
    else:
        return [
            "syllabus",
            "notes",
            "ppts"
        ]