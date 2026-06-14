def decide_document_type(question):

    question = question.lower()

    syllabus_keywords = [
        "unit",
        "syllabus",
        "topic",
        "topics",
        "curriculum",
        "chapter"
    ]

    question_bank_keywords = [
        "important questions",
        "question bank",
        "previous questions",
        "mcq",
        "viva",
        "2 marks",
        "5 marks",
        "10 marks"
    ]

    study_plan_keywords = [
        "study plan",
        "roadmap",
        "schedule"
    ]

    for word in syllabus_keywords:
        if word in question:
            return "syllabus"

    for word in question_bank_keywords:
        if word in question:
            return "question_bank"

    for word in study_plan_keywords:
        if word in question:
            return "syllabus"

    return "notes"