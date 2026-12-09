from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from pypdf import PdfReader
from google import genai
import csv
import io
import os

if os.path.exists(".env"):
    with open(".env") as f:
        for line in f:
            if "=" in line and not line.strip().startswith("#"):
                k, v = line.strip().split("=", 1)
                os.environ[k] = v.strip().strip('"').strip("'")

client = genai.Client()
MODEL_ID = "gemini-3.5-flash-lite"

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    message: str
    mode: str = "chat"

@app.get("/")
def home():
    return {"status": "My AI Workspace Backend with Gemini AI is Running!"}

@app.post("/api/chat")
def chat_endpoint(req: ChatRequest):
    text = req.message.strip()
    if req.mode == "code":
        prompt = f"You are an expert coding assistant for Python, C++, SQL, and Web Dev. Analyze, debug, and explain this code clearly:\n\n{text}"
    else:
        prompt = f"You are a helpful AI Workspace Assistant CRITICAL LANGUAGE RULE: Match the exact language of the user message. If the user writes in English, reply 100% in clear, professional English with zero Hindi/Hinglish words. Reply in Hinglish ONLY if the user message itself is written in Hinglish.\n\n{text}"

    try:
        response = client.models.generate_content(
            model=MODEL_ID,
            contents=prompt,
        )
        return {"reply": response.text}
    except Exception as e:
        return {"reply": f"Gemini API Error: {str(e)}"}

@app.post("/api/pdf")
async def upload_pdf(file: UploadFile = File(...)):
    contents = await file.read()
    reader = PdfReader(io.BytesIO(contents))
    num_pages = len(reader.pages)
    extracted_text = ""
    for page in reader.pages[:25]:
        extracted_text += (page.extract_text() or "") + "\n"

    if not extracted_text.strip():
        try:
            ocr_prompt = "This is a scanned or image-based PDF. Extract all text, tables, and diagram details accurately, and provide a comprehensive, well-structured, and detailed explanation organized into:\n1. Document Overview and Core Purpose\n2. Detailed Section-by-Section Explanation\n3. Key Takeaways and Important Points"
            res = client.models.generate_content(model=MODEL_ID, contents=[genai.types.Part.from_bytes(data=contents, mime_type="application/pdf"), ocr_prompt])
            return {"filename": file.filename, "pages": num_pages, "preview": res.text}
        except Exception as e:
            return {"filename": file.filename, "pages": num_pages, "preview": f"Scanned PDF OCR Error: {str(e)}"}

    try:
        prompt = f"Provide a comprehensive, well-structured, and detailed explanation of this PDF document. Organize your response clearly with:\n1. Document Overview and Core Purpose\n2. Detailed Section-by-Section Explanation (cover all main topics, definitions, and processes in depth)\n3. Key Takeaways and Actionable Points\n\nPDF Content:\n{extracted_text[:24000]}"
        response = client.models.generate_content(
            model=MODEL_ID,
            contents=prompt,
        )
        summary = response.text
    except Exception as e:
        summary = f"Extracted Text:\n{extracted_text[:600]}\n\n(AI Summary Error: {str(e)})"

    return {
        "filename": file.filename,
        "pages": num_pages,
        "preview": summary
    }

@app.post("/api/analytics")
async def analyze_csv(file: UploadFile = File(...)):
    contents = await file.read()
    text = contents.decode("utf-8-sig", errors="replace")
    reader = list(csv.DictReader(io.StringIO(text)))
    columns = list(reader[0].keys()) if reader else []

    stats = []
    chart_data = []

    for col in columns:
        values = [row[col].strip() for row in reader if row.get(col) is not None and row[col].strip() != ""]
        missing = len(reader) - len(values)
        nums = []
        for v in values:
            try:
                nums.append(float(v))
            except ValueError:
                pass

        if len(nums) > 0 and len(nums) >= len(values) * 0.7:
            mean_val = round(sum(nums) / len(nums), 2)
            stats.append({
                "column": col,
                "type": "Numeric",
                "missing": missing,
                "mean": mean_val,
                "min": round(min(nums), 2),
                "max": round(max(nums), 2), "sum": round(sum(nums), 2)
            })
            if len(chart_data) < 8:
                chart_data.append({"label": col[:15], "value": mean_val})
        else:
            freq = {}
            for v in values:
                freq[v] = freq.get(v, 0) + 1
            top_val = max(freq, key=freq.get) if freq else "N/A"
            stats.append({
                "column": col,
                "type": "Categorical",
                "missing": missing,
                "mean": f"Top: {top_val}",
                "min": "-",
                "max": f"{len(freq)} unique"
            })
            if not chart_data and 1 < len(freq) <= 10:
                chart_data = [{"label": k[:15], "value": v} for k, v in list(freq.items())[:8]]

    ai_insight = "No insights generated."
    if reader:
        try:
            prompt = (
                f"You are an expert Data Scientist. Respond in clear, professional English. Give 3 short, actionable bullet-point insights from this CSV summary:\n"
                f"File: {file.filename}, Rows: {len(reader)}, Stats: {stats}, Sample: {reader[:10]}"
            )
            res = client.models.generate_content(model=MODEL_ID, contents=prompt)
            ai_insight = res.text
        except Exception as e:
            ai_insight = f"AI Insight unavailable: {str(e)}"

    return {
        "filename": file.filename,
        "rows": len(reader),
        "columns": len(columns),
        "column_names": columns,
        "stats": stats,
        "chart_data": chart_data,
        "ai_insight": ai_insight,
        "sample": reader[:5], "dataset_context": f"File: {file.filename}, Rows: {len(reader)}, Columns: {columns}, Stats: {stats}, All_Rows: {reader[:100]}"
    }