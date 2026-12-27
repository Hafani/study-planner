from datetime import date
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field
from pydantic import EmailStr
from pydantic.alias_generators import to_camel

class CamelModel(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        validate_by_name=True,
        validate_by_alias=True,
        from_attributes=True,
    )

#client sends this to create a model
class ModuleCreate(CamelModel):
    code: str = Field(min_length=1, max_length=20)
    name: str = Field(min_length=1, max_length=100)
    semester: Literal[1, 2]
    exam_date: date | None = None

#client sends to PATCH to update exam date
class ModuleUpdate(CamelModel):
    exam_date: date | None

#what the api sends back
class ModuleOut(ModuleCreate):
    id: int
    user_id: int

class UserCreate(CamelModel):
    email: EmailStr                                       
    password: str = Field(min_length=8, max_length=128)  

class UserOut(CamelModel):
    id: int
    email: str

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
