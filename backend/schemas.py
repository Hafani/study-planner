from datetime import date
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

#client sends this to create a model
class ModuleCreate(BaseModel):
    code: str = Field(min_length=1, max_length=20)
    name: str = Field(min_length=1, max_length=100)
    semester: Literal[1, 2]
    exam_date: date | None = None

#client sends to PATCH to update exam date
class ModuleUpdate(BaseModel):
    exam_date: date | None

#what the api sends back
class ModuleOut(ModuleCreate):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int