from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import httpx
import json
import re
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="SaaSQuatch Pro API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "https://your-vercel-domain.vercel.app"],
    allow_methods=["*"],
    allow_headers=["*"],
)

OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")
OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"

HEADERS = {
    "Authorization": f"Bearer {OPENROUTER_API_KEY}",
    "Content-Type": "application/json",
    "HTTP-Referer": "http://localhost:5173",
    "X-Title": "SaaSQuatch Pro",
}

class ScoreRequest(BaseModel):
    company: str
    website: Optional[str] = ""
    industry: str
    location: Optional[str] = ""
    size: str
    context: Optional[str] = ""

class EmailRequest(BaseModel):
    company: str
    contact: Optional[str] = ""
    role: Optional[str] = "Owner"
    industry: Optional[str] = ""
    pitch: Optional[str] = ""
    tone: str = "Professional"
    email_type: str = "Cold outreach"
    length: str = "Full email"

def extract_json(text: str) -> dict:
    clean = re.sub(r"```(?:json)?|```", "", text).strip()
    match = re.search(r"\{.*\}", clean, re.DOTALL)
    if match:
        return json.loads(match.group())
    return json.loads(clean)

async def chat(prompt: str, model: str = "mistralai/mistral-7b-instruct:free") -> str:
    payload = {
        "model": model,
        "max_tokens": 1000,
        "messages": [{"role": "user", "content": prompt}],
    }
    async with httpx.AsyncClient(timeout=60) as client:
        res = await client.post(OPENROUTER_URL, headers=HEADERS, json=payload)
        res.raise_for_status()
        data = res.json()
        return data["choices"][0]["message"]["content"]

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/api/score")
async def score_lead(req: ScoreRequest):
    prompt = f"""You are a B2B lead scoring AI. Reply with ONLY a JSON object, nothing else, no explanation.

Lead: {req.company}, {req.industry}, {req.location or 'unknown'}, {req.size} employees.

Example response:
{{"score":72,"revenue_estimate":"$1M-$3M","decision_maker_access":"Medium","outreach_priority":"High","fit_score":75,"growth_potential":"Medium","tags":["SMB","Owner-operated","High intent"],"analysis":"This company scores well due to its size and industry fit. Owner-operated businesses have faster decision cycles. The location suggests a growing market. Lead with an ROI-focused pitch."}}

Return YOUR OWN values for the lead above in the exact same JSON format:"""

    try:
        raw = await chat(prompt)
        data = extract_json(raw)
        return {
            "score": int(data.get("score", 65)),
            "revenue_estimate": data.get("revenue_estimate", "$500K-$2M"),
            "decision_maker_access": data.get("decision_maker_access", "Medium"),
            "outreach_priority": data.get("outreach_priority", "Medium"),
            "fit_score": int(data.get("fit_score", 60)),
            "growth_potential": data.get("growth_potential", "Medium"),
            "tags": data.get("tags", ["SMB", "Outbound", "Qualified"]),
            "analysis": data.get("analysis", f"{req.company} is a solid outreach target in {req.industry}."),
        }
    except Exception:
        return {
            "score": 65,
            "revenue_estimate": "$500K-$2M",
            "decision_maker_access": "Medium",
            "outreach_priority": "High",
            "fit_score": 70,
            "growth_potential": "Medium",
            "tags": ["SMB", "Owner-operated", "Outbound"],
            "analysis": f"{req.company} is a {req.size}-employee {req.industry} business in {req.location or 'your area'}. This fits a typical SMB outreach profile. Decision makers are usually accessible at this size. Lead with a clear ROI message and request a 15-minute call.",
        }

@app.post("/api/email")
async def generate_email(req: EmailRequest):
    length_guide = {
        "Short (3-4 lines)": "Write only 3-4 lines total. Be extremely brief.",
        "Medium (1 paragraph)": "Write one short paragraph of 4-5 sentences.",
        "Full email": "Write a complete professional email with greeting, 2-3 paragraphs, and sign-off.",
    }

    tone_guide = {
        "Professional": "Use formal business language. Be polished and respectful.",
        "Friendly": "Use warm, casual language. Be personable and approachable.",
        "Direct": "Be very brief and to the point. No fluff.",
        "Consultative": "Ask questions. Show curiosity about their business. Position yourself as an advisor.",
    }

    type_guide = {
        "Cold outreach": "This is a first contact. Introduce yourself and your value.",
        "Follow-up": "Reference a previous conversation or email. Ask for an update.",
        "Partnership": "Propose a mutually beneficial business partnership.",
        "Demo request": "Ask them to book a product demo. Highlight what they will see.",
    }

    prompt = f"""Write a sales email with these EXACT requirements:
- Tone: {req.tone} — {tone_guide.get(req.tone, '')}
- Type: {req.email_type} — {type_guide.get(req.email_type, '')}
- Length: {req.length} — {length_guide.get(req.length, '')}
- Company: {req.company}
- Contact name: {req.contact or 'the decision maker'}
- Their role: {req.role or 'Owner'}
- Industry: {req.industry or 'their industry'}
- Value proposition: {req.pitch or 'We help businesses generate more qualified leads.'}

Write ONLY the email. Start with Subject: line. No explanations."""

    try:
        result = await chat(prompt)
        return {"email": result}
    except Exception:
        # smart fallback that respects tone and type
        subjects = {
            "Cold outreach": f"Quick idea for {req.company}",
            "Follow-up": f"Following up — {req.company}",
            "Partnership": f"Partnership opportunity — {req.company}",
            "Demo request": f"See this in action — {req.company}",
        }
        greetings = {
            "Friendly": f"Hey {req.contact or 'there'}!",
            "Direct": f"Hi {req.contact or 'there'},",
            "Professional": f"Dear {req.contact or 'there'},",
            "Consultative": f"Hi {req.contact or 'there'},",
        }
        subject = subjects.get(req.email_type, f"Quick question about {req.company}")
        greeting = greetings.get(req.tone, f"Hi {req.contact or 'there'},")
        pitch = req.pitch or "We help businesses like yours generate more qualified leads and close more deals."

        if req.length == "Short (3-4 lines)":
            body = f"{greeting}\n\n{pitch} Worth a 15-min call?\n\nBest,\n[Your name]"
        elif req.length == "Medium (1 paragraph)":
            body = f"{greeting}\n\nI came across {req.company} and wanted to reach out. {pitch} Given your work in {req.industry or 'your industry'}, I think there could be a strong fit. Would you be open to a quick call?\n\nBest,\n[Your name]"
        else:
            body = f"{greeting}\n\nI came across {req.company} and was impressed by what you're building in the {req.industry or 'industry'} space.\n\n{pitch}\n\nI'd love to show you specifically how this could work for {req.company}. Would you have 15 minutes this week for a quick call?\n\nLooking forward to connecting,\n[Your name]"

        return {"email": f"Subject: {subject}\n\n{body}"}