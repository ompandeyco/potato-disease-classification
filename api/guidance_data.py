"""Loader for the static, verified bilingual agricultural guidance JSON dataset."""
from typing import Optional
import json
import os

_GUIDANCE_JSON_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "guidance_data.json")


def _load_guidance_dataset() -> tuple[dict, dict]:
    with open(_GUIDANCE_JSON_PATH, "r", encoding="utf-8") as f:
        payload = json.load(f)
    disclaimer = payload.get("disclaimer", {})
    classes = payload.get("classes", {})
    return disclaimer, classes


DISCLAIMER_BY_LANG, GUIDANCE_BY_CLASS = _load_guidance_dataset()


def get_guidance_for_class(predicted_class: str) -> Optional[dict]:
    """Return bilingual verified guidance (plus top-level 'en' fields for compatibility)."""
    entry = GUIDANCE_BY_CLASS.get(predicted_class)
    if entry is None:
        return None

    en_data = {
        **entry["en"],
        "disclaimer": DISCLAIMER_BY_LANG.get("en", ""),
    }
    hi_data = {
        **entry["hi"],
        "disclaimer": DISCLAIMER_BY_LANG.get("hi", ""),
    }

    return {
        **en_data,
        "translations": {
            "en": en_data,
            "hi": hi_data,
        },
    }
