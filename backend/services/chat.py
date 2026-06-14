import os

from dotenv import load_dotenv
from langchain_groq import ChatGroq

load_dotenv()

llm = ChatGroq(
    groq_api_key=os.getenv("GROQ_API_KEY"),
    model_name="llama-3.3-70b-versatile",
    temperature = 0
)

def generate_answer(question, context):

    prompt = f"""
Context:
{context}

Task:
{question}

Generate a detailed academic answer using the context.
If possible, explain concepts with examples and important points.
"""

    response = llm.invoke(prompt)

    return response.content