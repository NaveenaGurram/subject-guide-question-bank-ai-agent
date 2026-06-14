import os

from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import Chroma


embedding_model = HuggingFaceEmbeddings(
    model_name="sentence-transformers/all-MiniLM-L6-v2"
)


def store_chunks(
    chunks,
    subject_name,
    unit_name,
    document_type
):

    subject_name = str(subject_name).strip()

    unit_name = str(unit_name).strip().lower()

    if unit_name.startswith("unit"):
        unit_folder = unit_name
    else:
        unit_folder = f"unit {unit_name}"

    db_path = os.path.join(
        "vector_db",
        subject_name,
        unit_folder,
        document_type
    )

    os.makedirs(
        db_path,
        exist_ok=True
    )

    vector_db = Chroma.from_texts(
        texts=chunks,
        embedding=embedding_model,
        persist_directory=db_path
    )

    

    return vector_db