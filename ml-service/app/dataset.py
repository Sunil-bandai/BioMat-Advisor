import csv
import statistics
from collections import Counter
from pathlib import Path


DATASET_PATH = Path(__file__).resolve().parents[2] / "new" / "BioMat_Full_Dataset.csv"

PROPERTY_COLUMNS = {
    "yieldStrengthMPa": "yieldStrengthMPa",
    "elasticModulusGPa": "elasticModulusGPa",
    "corrosionResistance": "corrosionResistance",
    "biocompatibility": "biocompatibility",
    "costTier": "costTier",
}


def median(values: list[float]) -> float:
    if not values:
        raise ValueError("Cannot aggregate an empty property list")
    value = statistics.median(values)
    return float(value)


def load_rows(path: Path | None = None) -> list[dict[str, str]]:
    dataset_path = path or DATASET_PATH
    with dataset_path.open("r", encoding="utf-8-sig", newline="") as handle:
        return list(csv.DictReader(handle))


def aggregate_dataset(path: Path | None = None) -> list[dict]:
    rows = load_rows(path)
    grouped: dict[str, list[dict[str, str]]] = {}
    for row in rows:
        grouped.setdefault(row["name"].strip(), []).append(row)

    materials = []
    for name, observations in grouped.items():
        basis_counts = Counter(row["strengthBasis"] for row in observations)
        strength_basis = max(basis_counts, key=lambda basis: (basis_counts[basis], -observations.index(next(r for r in observations if r["strengthBasis"] == basis))))
        canonical = [row for row in observations if row["strengthBasis"] == strength_basis]

        strength_values = [
            float(row["yieldStrengthMPa"])
            for row in canonical
            if row["yieldStrengthMPa"].strip()
        ]
        if not strength_values:
            strength_values = [
                float(row["yieldStrengthMPa"])
                for row in observations
                if row["yieldStrengthMPa"].strip()
            ]

        def median_property(column: str) -> float:
            values = [
                float(row[column])
                for row in observations
                if row[column].strip()
            ]
            return median(values)

        applications = sorted({row["applications"].strip() for row in observations if row["applications"].strip()})
        category = observations[0]["category"].strip()
        materials.append({
            "name": name,
            "category": category,
            "applications": applications,
            "strengthBasis": strength_basis,
            "properties": {
                "yieldStrengthMPa": median(strength_values),
                "elasticModulusGPa": median_property("elasticModulusGPa"),
                "corrosionResistance": median_property("corrosionResistance"),
                "biocompatibility": median_property("biocompatibility"),
                "costTier": median_property("costTier"),
            },
        })
    return sorted(materials, key=lambda material: material["name"].lower())
