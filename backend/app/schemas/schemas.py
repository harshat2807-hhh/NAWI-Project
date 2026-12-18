from pydantic import BaseModel, EmailStr, Field, ConfigDict

class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6)

class InstrumentCreate(BaseModel):
    model_config=ConfigDict(extra='ignore')
    manufacturer: str
    model: str
    serial_number: str
    instrument_type: str
    accuracy_class: str
    max_capacity: float = Field(gt=0)
    min_capacity: float = Field(ge=0)
    verification_e: float = Field(gt=0)
    actual_d: float|None = Field(default=None,gt=0)
    applicant_name: str|None=None

class TestSessionCreate(BaseModel):
    instrument_id: int

class ObservationCreate(BaseModel):
    test_module: str
    sequence: int=1
    load_value: float|None=None
    indication: float|None=None
    reference_value: float|None=None

class CalculationRequest(BaseModel):
    test_module: str
    observations: list[dict]

class ImportPreview(BaseModel):
    columns: list[str]
    rows: list[dict]
