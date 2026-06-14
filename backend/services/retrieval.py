import os
import random

from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import Chroma


embedding_model = HuggingFaceEmbeddings(
    model_name="sentence-transformers/all-MiniLM-L6-v2"
)


def get_unit_folder(unit_name):

    unit_name = str(unit_name).strip().lower()

    if unit_name.startswith("unit"):
        return unit_name

    return f"unit {unit_name}"


def retrieve_documents(
    question,
    subject_name,
    unit_name,
    document_type
):

    subject_name = str(subject_name).strip()
    unit_folder = get_unit_folder(unit_name)

    db_path = os.path.join(
        "vector_db",
        subject_name,
        unit_folder,
        document_type
    )

    

    if not os.path.exists(db_path):
        print("Folder not found:", db_path)
        return []

    try:

        vector_db = Chroma(
            persist_directory=db_path,
            embedding_function=embedding_model
        )

        docs = vector_db.similarity_search(
            query=question,
            k=10
        )

        print(
            f"Retrieved {len(docs)} chunks from {document_type}"
        )

        return docs

    except Exception as e:

        print("Retrieval Error:", e)
        return []


def retrieve_from_multiple_sources(
    question,
    subject_name,
    unit_name,
    sources
):

    subject_name = str(subject_name).strip()
    unit_folder = get_unit_folder(unit_name)

    all_docs = []

    for source in sources:

        db_path = os.path.join(
            "vector_db",
            subject_name,
            unit_folder,
            source
        )

        

        if not os.path.exists(db_path):
            print("No vector DB found for", source)
            continue

        try:

            vector_db = Chroma(
                persist_directory=db_path,
                embedding_function=embedding_model
            )

            docs = vector_db.similarity_search(
                query=question,
                k=10
            )

            

            all_docs.extend(docs)

        except Exception as e:

            print(
                f"Error loading {source}: {e}"
            )

    return all_docs


def retrieve_unit_content(
    subject_name,
    unit_name,
    sources=None
):

    subject_name = str(subject_name).strip()

    subject_path = os.path.join(
        "vector_db",
        subject_name
    )

    if not os.path.exists(subject_path):

        return {
            "error": f"Subject '{subject_name}' not uploaded"
        }

    unit_folder = get_unit_folder(unit_name)

    unit_path = os.path.join(
        subject_path,
        unit_folder
    )

    if not os.path.exists(unit_path):

        return {
            "error": f"Unit '{unit_name}' not uploaded for {subject_name}"
        }

    if sources is None:

        sources = [
            "notes",
            "ppts",
            "syllabus",
            "question_bank"
        ]

    retrieval_queries = [
        "important concepts",
        "key topics",
        "definitions",
        "main concepts",
        "important questions",
        "examples",
        "applications",
        "theory concepts"
    ]

    query = random.choice(
        retrieval_queries
    )

    
    docs = retrieve_from_multiple_sources(
        question=query,
        subject_name=subject_name,
        unit_name=unit_name,
        sources=sources
    )

    

    if len(docs) == 0:

        return {
            "error":
            f"No study material found for {subject_name} - {unit_folder}"
        }

    random.shuffle(docs)

    selected_docs = docs[:12]

    content = "\n\n".join(
        doc.page_content
        for doc in selected_docs
    )

    return content

def retrieve_all_unit_content(
    subject_name,
    unit_name,
    sources
):

    subject_name = str(subject_name).strip()
    unit_folder = get_unit_folder(unit_name)

    all_docs = []

    for source in sources:

        db_path = os.path.join(
            "vector_db",
            subject_name,
            unit_folder,
            source
        )

        if not os.path.exists(db_path):
            continue

        try:

            vector_db = Chroma(
                persist_directory=db_path,
                embedding_function=embedding_model
            )

            data = vector_db.get()

            texts = data.get(
                "documents",
                []
            )

            all_docs.extend(texts)

        except Exception as e:

            print(
                f"Error loading {source}: {e}"
            )

    return all_docs

def get_source_content(
    subject_name,
    unit_name,
    source
):

    subject_name = str(subject_name).strip()
    unit_folder = get_unit_folder(unit_name)

    db_path = os.path.join(
        "vector_db",
        subject_name,
        unit_folder,
        source
    )

    if not os.path.exists(db_path):
        return []

    vector_db = Chroma(
        persist_directory=db_path,
        embedding_function=embedding_model
    )

    data = vector_db.get()

    return data.get(
        "documents",
        []
    )

def retrieve_subject_content(
    subject_name,
    question
):

    subject_path = os.path.join(
        "vector_db",
        subject_name
    )

    if not os.path.exists(subject_path):
        return []

    all_docs = []

    for unit_folder in os.listdir(subject_path):

        unit_path = os.path.join(
            subject_path,
            unit_folder
        )

        if not os.path.isdir(unit_path):
            continue

        for source in [
            "notes",
            "ppts",
            "question_bank"
        ]:

            db_path = os.path.join(
                unit_path,
                source
            )

            if not os.path.exists(db_path):
                continue

            try:

                vector_db = Chroma(
                    persist_directory=db_path,
                    embedding_function=embedding_model
                )

                docs = vector_db.similarity_search(
                    query=question,
                    k=3
                )

                all_docs.extend(docs)

            except Exception as e:

                print(
                    f"Error loading {db_path}: {e}"
                )

    return all_docs