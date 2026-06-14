from services.topic_extractor import extract_unit_topics


def generate_study_plan(
    subject_name,
    total_units,
    days_left,
    hours_per_day
):

    all_topics = []

    # Extract topics from selected units
    for unit in range(1, total_units + 1):
        print("\n===================")
        print("UNIT:", unit)
        data = extract_unit_topics(
            subject_name,
            str(unit)
        )
        if data.get("success") is False:
            continue
        for topic in data.get("topics", []):

            main_topic = topic.get(
                "main_topic",
                ""
            )

            subs = topic.get(
                "sub_topics",
                []
            )

            if main_topic:
                all_topics.append(main_topic)

            all_topics.extend(subs)

    if len(all_topics) == 0:

        return {
            "success": False,
        "message":
        "Syllabus files have not been uploaded for the selected units."
        }

    import math
    topics_per_day = max(
        1,
        math.ceil(len(all_topics) / days_left)
    )

    study_plan = []

    topic_index = 0

    for day in range(1, days_left + 1):

        daily_topics = all_topics[
            topic_index:
            topic_index + topics_per_day
        ]

        topic_index += topics_per_day

        if len(daily_topics) == 0:
            break

        study_plan.append({
            "day": f"Day {day}",
            "title": f"Study Session {day}",
            "topics": daily_topics,
            "duration":
            f"{hours_per_day} Hours"
        })

        # Revision every 4th day
        if day % 4 == 0:

            study_plan.append({
                "day": f"Day {day}",
                "title": "Revision",
                "topics":
                ["Revise previously covered topics"],
                "duration":
                f"{hours_per_day} Hours"
            })

    # Mock Test
    study_plan.append({
        "day": "Final Day",
        "title": "Mock Test",
        "topics":
        ["Complete Syllabus"],
        "duration":
        f"{hours_per_day} Hours"
    })

    return {
        "subject": subject_name,
        "days_left": days_left,
        "hours_per_day": hours_per_day,
        "tasks": study_plan
    }