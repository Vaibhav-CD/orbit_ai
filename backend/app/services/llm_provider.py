import json
from abc import ABC, abstractmethod
from typing import Optional
import httpx

from app.config import Settings, get_settings


class LLMProvider(ABC):
    name: str = "base"

    @abstractmethod
    async def generate_text(self, system_prompt: str, user_prompt: str, temperature: float = 0.3) -> str:
        raise NotImplementedError

    async def generate_json(self, system_prompt: str, user_prompt: str) -> Optional[dict]:
        raw = await self.generate_text(
            system_prompt + "\nReturn valid JSON only, with no markdown fences.",
            user_prompt,
            temperature=0.2,
        )
        cleaned = raw.strip()
        if cleaned.startswith("```"):
            lines = cleaned.splitlines()
            cleaned = "\n".join(lines[1:-1] if lines[-1].startswith("```") else lines[1:])
        try:
            return json.loads(cleaned)
        except json.JSONDecodeError:
            return None


class OpenAIProvider(LLMProvider):
    name = "openai"

    def __init__(self, api_key: str, model: str = "gpt-4o-mini", base_url: str = "https://api.openai.com/v1"):
        self.api_key = api_key
        self.model = model or "gpt-4o-mini"
        self.base_url = (base_url or "https://api.openai.com/v1").rstrip("/")

    async def generate_text(self, system_prompt: str, user_prompt: str, temperature: float = 0.3) -> str:
        async with httpx.AsyncClient(timeout=45.0) as client:
            resp = await client.post(
                f"{self.base_url}/chat/completions",
                headers={"Authorization": f"Bearer {self.api_key}", "Content-Type": "application/json"},
                json={
                    "model": self.model,
                    "temperature": temperature,
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt},
                    ],
                },
            )
            resp.raise_for_status()
            data = resp.json()
            return data["choices"][0]["message"]["content"]


class AnthropicProvider(LLMProvider):
    name = "anthropic"

    def __init__(self, api_key: str, model: str = "claude-3-5-haiku-latest"):
        self.api_key = api_key
        self.model = model or "claude-3-5-haiku-latest"

    async def generate_text(self, system_prompt: str, user_prompt: str, temperature: float = 0.3) -> str:
        async with httpx.AsyncClient(timeout=45.0) as client:
            resp = await client.post(
                "https://api.anthropic.com/v1/messages",
                headers={
                    "x-api-key": self.api_key,
                    "anthropic-version": "2023-06-01",
                    "content-type": "application/json",
                },
                json={
                    "model": self.model,
                    "max_tokens": 2048,
                    "temperature": temperature,
                    "system": system_prompt,
                    "messages": [{"role": "user", "content": user_prompt}],
                },
            )
            resp.raise_for_status()
            data = resp.json()
            return data["content"][0]["text"]


class GeminiProvider(LLMProvider):
    name = "gemini"

    def __init__(self, api_key: str, model: str = "gemini-2.0-flash"):
        self.api_key = api_key
        self.model = model or "gemini-2.0-flash"

    async def generate_text(self, system_prompt: str, user_prompt: str, temperature: float = 0.3) -> str:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{self.model}:generateContent"
        async with httpx.AsyncClient(timeout=45.0) as client:
            resp = await client.post(
                url,
                params={"key": self.api_key},
                json={
                    "system_instruction": {"parts": [{"text": system_prompt}]},
                    "contents": [{"parts": [{"text": user_prompt}]}],
                    "generationConfig": {"temperature": temperature},
                },
            )
            resp.raise_for_status()
            data = resp.json()
            return data["candidates"][0]["content"]["parts"][0]["text"]


class MockProvider(LLMProvider):
    name = "mock"

    async def generate_text(self, system_prompt: str, user_prompt: str, temperature: float = 0.3) -> str:
        return (
            "[Demo Mode — No external LLM API key configured] "
            "Based on the article context, this development focuses on improving model efficiency, "
            "reasoning reliability, or developer workflow integration. Configure `LLM_PROVIDER` and "
            "`LLM_API_KEY` in `.env` to enable live LLM synthesis."
        )


def get_llm_provider(settings: Optional[Settings] = None) -> LLMProvider:
    cfg = settings or get_settings()
    if cfg.is_demo_llm:
        return MockProvider()
    provider = cfg.llm_provider.lower().strip()
    if provider == "openai":
        return OpenAIProvider(cfg.llm_api_key, cfg.llm_model, cfg.llm_base_url)
    if provider == "anthropic":
        return AnthropicProvider(cfg.llm_api_key, cfg.llm_model)
    if provider == "gemini":
        return GeminiProvider(cfg.llm_api_key, cfg.llm_model)
    return MockProvider()
