from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, Field, model_validator

StrengthBasis = Literal["yield", "flexural", "compressive", "ultimate-tensile"]


class Strict(BaseModel):
    # Unknown fields are rejected, so a typo like "yeildStrengthMPa" is an error, not ignored
    model_config = ConfigDict(extra="forbid")


class Properties(Strict):
    # Same ranges as the Mongoose Material model from Milestone 3
    yieldStrengthMPa: float = Field(gt=0, le=5000, allow_inf_nan=False)
    elasticModulusGPa: float = Field(gt=0, le=1000, allow_inf_nan=False)
    corrosionResistance: float = Field(ge=1, le=10, allow_inf_nan=False)
    biocompatibility: float = Field(ge=1, le=10, allow_inf_nan=False)
    costTier: float = Field(ge=1, le=5, allow_inf_nan=False)


class Candidate(Strict):
    materialId: str = Field(min_length=1, max_length=64)
    name: str = Field(min_length=1, max_length=80)
    strengthBasis: StrengthBasis
    properties: Properties


class Weights(Strict):
    yieldStrengthMPa: float = Field(ge=0, le=1000, allow_inf_nan=False)
    elasticModulusGPa: float = Field(ge=0, le=1000, allow_inf_nan=False)
    corrosionResistance: float = Field(ge=0, le=1000, allow_inf_nan=False)
    biocompatibility: float = Field(ge=0, le=1000, allow_inf_nan=False)
    costTier: float = Field(ge=0, le=1000, allow_inf_nan=False)

    @model_validator(mode="after")
    def at_least_one_positive(self):
        total = (
            self.yieldStrengthMPa
            + self.elasticModulusGPa
            + self.corrosionResistance
            + self.biocompatibility
            + self.costTier
        )
        if total <= 0:
            raise ValueError("At least one weight must be greater than zero")
        return self


class Constraints(Strict):
    minYieldStrengthMPa: Optional[float] = Field(default=None, ge=0, allow_inf_nan=False)


class RankRequest(Strict):
    candidates: list[Candidate] = Field(min_length=1, max_length=200)
    weights: Weights
    constraints: Constraints = Field(default_factory=Constraints)
    # If set, only materials whose strength was measured this way are ranked
    strengthBasisFilter: Optional[StrengthBasis] = None
    includeSensitivity: bool = False

    @model_validator(mode="after")
    def unique_ids(self):
        ids = [c.materialId for c in self.candidates]
        if len(ids) != len(set(ids)):
            raise ValueError("materialId values must be unique")
        return self


# ---- Response models (shape matches Selection.result from Milestone 3) ----


class WeightsUsed(BaseModel):
    yieldStrengthMPa: float
    elasticModulusGPa: float
    corrosionResistance: float
    biocompatibility: float
    costTier: float


class Excluded(BaseModel):
    materialId: str
    name: str
    reason: str


class RankedItem(BaseModel):
    rank: int
    materialId: str
    name: str
    closeness: float
    explanation: str


class MaterialRange(BaseModel):
    materialId: str
    name: str
    baseRank: int
    bestRank: int
    worstRank: int


class Sensitivity(BaseModel):
    scenarios: int
    topStableIn: int
    topStable: bool
    ranges: list[MaterialRange]
    note: str


class RankResponse(BaseModel):
    method: str = "TOPSIS"
    weightsUsed: WeightsUsed
    excluded: list[Excluded]
    ranking: list[RankedItem]
    warnings: list[str]
    sensitivity: Optional[Sensitivity] = None
