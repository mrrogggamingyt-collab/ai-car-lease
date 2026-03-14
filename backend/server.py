from fastapi import FastAPI, APIRouter, File, UploadFile, HTTPException, Form
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone
import PyPDF2
import io
import json
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# LLM API Key
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


# ============= MODELS =============

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    name: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Vehicle(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    vin: Optional[str] = None
    make: Optional[str] = None
    model: Optional[str] = None
    year: Optional[int] = None
    msrp: Optional[float] = None

class ContractSLA(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    contract_id: str
    apr_percent: Optional[float] = None
    term_months: Optional[int] = None
    monthly_payment: Optional[float] = None
    down_payment: Optional[float] = None
    residual_value: Optional[float] = None
    mileage_allowance_yr: Optional[int] = None
    mileage_overage_fee: Optional[float] = None
    early_termination_fee: Optional[float] = None
    purchase_option_price: Optional[float] = None
    insurance_requirements: Optional[str] = None
    maintenance_resp: Optional[str] = None
    warranty_summary: Optional[str] = None
    late_fee_policy: Optional[str] = None
    other_terms: Optional[str] = None

class Contract(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: Optional[str] = None
    vehicle_id: Optional[str] = None
    contract_type: str = "lease"  # lease or loan
    doc_status: str = "processing"  # processing, completed, failed
    fairness_score: Optional[float] = None
    red_flag_level: str = "none"  # none, low, medium, high
    extracted_text: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class NegotiationMessage(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    thread_id: str
    role: str  # user or assistant
    content: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class VINLookupResponse(BaseModel):
    success: bool
    data: Optional[Dict[str, Any]] = None
    error: Optional[str] = None


# ============= HELPER FUNCTIONS =============

def extract_text_from_pdf(file_content: bytes) -> str:
    """Extract text from PDF file"""
    try:
        pdf_reader = PyPDF2.PdfReader(io.BytesIO(file_content))
        text = ""
        for page in pdf_reader.pages:
            text += page.extract_text() + "\n"
        return text
    except Exception as e:
        logger.error(f"Error extracting PDF text: {e}")
        return ""

async def extract_sla_with_llm(contract_text: str) -> Dict[str, Any]:
    """Use LLM to extract SLA details from contract"""
    try:
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"contract_extraction_{uuid.uuid4()}",
            system_message="""You are an expert contract analyst. Extract key terms from car lease/loan contracts.
Return ONLY a valid JSON object with these fields (use null for missing values):
{
    "apr_percent": float or null,
    "term_months": int or null,
    "monthly_payment": float or null,
    "down_payment": float or null,
    "residual_value": float or null,
    "mileage_allowance_yr": int or null,
    "mileage_overage_fee": float or null,
    "early_termination_fee": float or null,
    "purchase_option_price": float or null,
    "insurance_requirements": "string or null",
    "maintenance_resp": "string or null",
    "warranty_summary": "string or null",
    "late_fee_policy": "string or null",
    "red_flags": ["list of concerning terms"],
    "contract_type": "lease or loan"
}"""
        ).with_model("openai", "gpt-5.2")
        
        user_message = UserMessage(text=f"Extract key terms from this contract:\n\n{contract_text[:4000]}")
        response = await chat.send_message(user_message)
        
        # Parse JSON response
        response_text = response.strip()
        if response_text.startswith("```json"):
            response_text = response_text.split("```json")[1].split("```")[0].strip()
        elif response_text.startswith("```"):
            response_text = response_text.split("```")[1].split("```")[0].strip()
            
        return json.loads(response_text)
    except Exception as e:
        logger.error(f"Error in LLM extraction: {e}")
        return {}

def calculate_fairness_score(sla_data: Dict[str, Any]) -> tuple[float, str]:
    """Calculate contract fairness score and red flag level"""
    score = 100.0
    red_flags = sla_data.get('red_flags', [])
    
    # Deduct points based on various factors
    if sla_data.get('apr_percent', 0) > 7:
        score -= 15
    if sla_data.get('mileage_overage_fee', 0) > 0.30:
        score -= 10
    if sla_data.get('early_termination_fee', 0) > 500:
        score -= 10
    if len(red_flags) > 0:
        score -= len(red_flags) * 5
        
    # Determine red flag level
    if score >= 80:
        red_flag_level = "none"
    elif score >= 60:
        red_flag_level = "low"
    elif score >= 40:
        red_flag_level = "medium"
    else:
        red_flag_level = "high"
        
    return max(0, score), red_flag_level

async def lookup_vin(vin: str) -> Dict[str, Any]:
    """Lookup vehicle information by VIN using NHTSA API"""
    try:
        import aiohttp
        async with aiohttp.ClientSession() as session:
            url = f"https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVin/{vin}?format=json"
            async with session.get(url) as response:
                if response.status == 200:
                    data = await response.json()
                    results = data.get('Results', [])
                    
                    # Extract key information
                    vehicle_info = {}
                    for result in results:
                        var_name = result.get('Variable', '')
                        value = result.get('Value', '')
                        if value and value != 'Not Applicable':
                            vehicle_info[var_name] = value
                            
                    return {
                        'success': True,
                        'data': vehicle_info
                    }
                else:
                    return {'success': False, 'error': 'VIN lookup failed'}
    except Exception as e:
        logger.error(f"Error looking up VIN: {e}")
        return {'success': False, 'error': str(e)}


# ============= API ROUTES =============

@api_router.get("/")
async def root():
    return {"message": "NIKITHA NAIR - Car Lease Contract Review API"}

@api_router.post("/contracts/upload")
async def upload_contract(file: UploadFile = File(...)):
    """Upload and process a contract PDF"""
    try:
        # Read file content
        content = await file.read()
        
        # Extract text from PDF
        extracted_text = extract_text_from_pdf(content)
        
        if not extracted_text:
            raise HTTPException(status_code=400, detail="Could not extract text from PDF")
        
        # Create contract record
        contract = Contract(
            extracted_text=extracted_text,
            doc_status="processing"
        )
        
        # Save contract to database
        contract_dict = contract.model_dump()
        contract_dict['created_at'] = contract_dict['created_at'].isoformat()
        contract_dict['updated_at'] = contract_dict['updated_at'].isoformat()
        await db.contracts.insert_one(contract_dict)
        
        # Extract SLA using LLM
        sla_data = await extract_sla_with_llm(extracted_text)
        
        # Calculate fairness score
        fairness_score, red_flag_level = calculate_fairness_score(sla_data)
        
        # Save SLA data
        contract_sla = ContractSLA(
            contract_id=contract.id,
            apr_percent=sla_data.get('apr_percent'),
            term_months=sla_data.get('term_months'),
            monthly_payment=sla_data.get('monthly_payment'),
            down_payment=sla_data.get('down_payment'),
            residual_value=sla_data.get('residual_value'),
            mileage_allowance_yr=sla_data.get('mileage_allowance_yr'),
            mileage_overage_fee=sla_data.get('mileage_overage_fee'),
            early_termination_fee=sla_data.get('early_termination_fee'),
            purchase_option_price=sla_data.get('purchase_option_price'),
            insurance_requirements=sla_data.get('insurance_requirements'),
            maintenance_resp=sla_data.get('maintenance_resp'),
            warranty_summary=sla_data.get('warranty_summary'),
            late_fee_policy=sla_data.get('late_fee_policy'),
        )
        
        await db.contract_sla.insert_one(contract_sla.model_dump())
        
        # Update contract status
        await db.contracts.update_one(
            {"id": contract.id},
            {"$set": {
                "doc_status": "completed",
                "fairness_score": fairness_score,
                "red_flag_level": red_flag_level,
                "contract_type": sla_data.get('contract_type', 'lease'),
                "updated_at": datetime.now(timezone.utc).isoformat()
            }}
        )
        
        return {
            "success": True,
            "contract_id": contract.id,
            "fairness_score": fairness_score,
            "red_flag_level": red_flag_level,
            "sla_data": contract_sla.model_dump(),
            "red_flags": sla_data.get('red_flags', [])
        }
        
    except Exception as e:
        logger.error(f"Error processing contract: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/contracts/{contract_id}")
async def get_contract(contract_id: str):
    """Get contract details with SLA"""
    try:
        contract = await db.contracts.find_one({"id": contract_id}, {"_id": 0})
        if not contract:
            raise HTTPException(status_code=404, detail="Contract not found")
            
        sla = await db.contract_sla.find_one({"contract_id": contract_id}, {"_id": 0})
        
        return {
            "contract": contract,
            "sla": sla
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching contract: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/contracts")
async def list_contracts():
    """List all contracts"""
    try:
        contracts = await db.contracts.find({}, {"_id": 0}).to_list(100)
        return {"contracts": contracts}
    except Exception as e:
        logger.error(f"Error listing contracts: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/vin/lookup")
async def vin_lookup(vin: str = Form(...)):
    """Lookup vehicle information by VIN"""
    try:
        result = await lookup_vin(vin)
        return result
    except Exception as e:
        logger.error(f"Error in VIN lookup: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/negotiation/chat")
async def negotiation_chat(thread_id: str = Form(...), message: str = Form(...)):
    """AI negotiation assistant chatbot"""
    try:
        # Get chat history
        history = await db.negotiation_messages.find(
            {"thread_id": thread_id}, 
            {"_id": 0}
        ).sort("created_at", 1).to_list(50)
        
        # Save user message
        user_msg = NegotiationMessage(
            thread_id=thread_id,
            role="user",
            content=message
        )
        user_msg_dict = user_msg.model_dump()
        user_msg_dict['created_at'] = user_msg_dict['created_at'].isoformat()
        await db.negotiation_messages.insert_one(user_msg_dict)
        
        # Create chat with context
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=thread_id,
            system_message="""You are an expert car lease and loan negotiation assistant. 
Help users understand their contracts and provide strategies to negotiate better terms.
Give specific, actionable advice on:
- Questions to ask dealers
- Common negotiation tactics
- Red flags to watch for
- Industry standards and fair terms
Be concise, friendly, and empowering."""
        ).with_model("openai", "gpt-5.2")
        
        # Get AI response
        user_message = UserMessage(text=message)
        response = await chat.send_message(user_message)
        
        # Save assistant message
        assistant_msg = NegotiationMessage(
            thread_id=thread_id,
            role="assistant",
            content=response
        )
        assistant_msg_dict = assistant_msg.model_dump()
        assistant_msg_dict['created_at'] = assistant_msg_dict['created_at'].isoformat()
        await db.negotiation_messages.insert_one(assistant_msg_dict)
        
        return {
            "success": True,
            "response": response
        }
        
    except Exception as e:
        logger.error(f"Error in negotiation chat: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/negotiation/history/{thread_id}")
async def get_negotiation_history(thread_id: str):
    """Get negotiation chat history"""
    try:
        messages = await db.negotiation_messages.find(
            {"thread_id": thread_id}, 
            {"_id": 0}
        ).sort("created_at", 1).to_list(100)
        
        return {"messages": messages}
    except Exception as e:
        logger.error(f"Error fetching chat history: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/price/estimate")
async def estimate_price(make: str, model: str, year: int):
    """Get price estimation for a vehicle"""
    try:
        # Mock price estimation (in production, integrate with real APIs)
        base_prices = {
            "Toyota": {"Camry": 26000, "Corolla": 21000, "RAV4": 29000},
            "Honda": {"Civic": 23000, "Accord": 27000, "CR-V": 30000},
            "Ford": {"F-150": 35000, "Escape": 28000, "Explorer": 37000}
        }
        
        base_price = base_prices.get(make, {}).get(model, 25000)
        current_year = datetime.now().year
        depreciation = (current_year - year) * 0.1
        estimated_price = base_price * (1 - depreciation)
        
        return {
            "success": True,
            "make": make,
            "model": model,
            "year": year,
            "estimated_price": round(estimated_price, 2),
            "price_range": {
                "low": round(estimated_price * 0.9, 2),
                "high": round(estimated_price * 1.1, 2)
            }
        }
    except Exception as e:
        logger.error(f"Error estimating price: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
