from typing import Optional
from app.config import get_settings
from app.models import Article
from app.services.llm_provider import get_llm_provider

CATEGORIES = [
    "AI models and LLMs",
    "Machine learning and deep learning",
    "AI research and scientific papers",
    "AI engineering and infrastructure",
    "Multimodal AI",
    "AI agents and automation",
    "Robotics and autonomous systems",
    "AI startups and business",
    "Open-source AI",
    "AI policy and safety",
]

CATEGORY_KEYWORDS: dict[str, list[str]] = {
    "AI models and LLMs": ["llm", "language model", "gpt", "claude", "gemini", "llama", "mistral", "transformer", "reasoning", "token"],
    "Machine learning and deep learning": ["neural", "gradient", "backprop", "optimization", "diffusion", "architecture", "training", "loss"],
    "AI research and scientific papers": ["arxiv", "paper", "benchmark", "ablation", "theorem", "empirical", "state-of-the-art", "evaluation"],
    "AI engineering and infrastructure": ["inference", "vllm", "gpu", "cuda", "quantization", "serving", "latency", "throughput", "compiler", "rag"],
    "Multimodal AI": ["vision", "audio", "video", "image", "speech", "multimodal", "vlm", "text-to-video", "ocr"],
    "AI agents and automation": ["agent", "tool use", "mcp", "workflow", "orchestration", "autonomous", "function calling", "planning"],
    "Robotics and autonomous systems": ["robot", "embodied", "manipulation", "sim-to-real", "autonomous", "navigation", "actuator"],
    "AI startups and business": ["funding", "acquisition", "valuation", "enterprise", "startup", "revenue", "partnership", "launch"],
    "Open-source AI": ["open source", "open-source", "open weights", "apache", "mit license", "hugging face", "github", "weights"],
    "AI policy and safety": ["safety", "alignment", "regulation", "governance", "red team", "guardrail", "evals", "policy", "watermark"],
}


def classify_category(title: str, text: str) -> str:
    combined = f"{title} {text}".lower()
    best_cat = "AI research and scientific papers"
    best_score = 0
    for cat, keywords in CATEGORY_KEYWORDS.items():
        score = sum(1 for kw in keywords if kw in combined)
        if score > best_score:
            best_score = score
            best_cat = cat
    return best_cat


def score_importance(title: str, text: str, source: str) -> float:
    score = 62.0
    combined = f"{title} {text}".lower()
    high_signal_sources = {"openai", "google deepmind", "anthropic", "meta ai", "nvidia", "arxiv", "hugging face"}
    if any(s in source.lower() for s in high_signal_sources):
        score += 14.0
    high_signal_terms = ["breakthrough", "release", "open-weight", "open source", "reasoning", "inference", "architecture", "benchmark", "state-of-the-art", "agent"]
    score += min(18.0, sum(3.0 for t in high_signal_terms if t in combined))
    return round(min(98.0, score), 1)


def adapt_summary_for_level(summary: str, category: str, level: str) -> str:
    """Adapts article summary tone and jargon density to beginner, intermediate, or expert."""
    norm = "advanced" if level == "expert" else level
    if norm == "beginner":
        return f"[Plain English] {summary} (Focuses on real-world impact in {category} without heavy technical jargon.)"
    if norm == "advanced":
        return f"[Expert Telemetry] {summary} (Key architectural & optimization implications within {category}.)"
    return summary


def build_deterministic_learning_module(article: Article, level: str) -> dict:
    """Builds a structured 9-section learning module without fabricating external facts."""
    title = article.title
    summary = article.summary
    cat = article.category
    source = article.source

    depth_note = {
        "beginner": "Explained using everyday analogies and clear intuition, avoiding heavy jargon.",
        "intermediate": "Balanced engineering perspective covering system design, tradeoffs, and implementation patterns.",
        "advanced": "Deep architectural and mathematical framing focused on bottlenecks, scaling laws, and research assumptions.",
    }[level]

    what_happened = (
        f"{summary} (Source: {source}, Category: {cat}). "
        f"[{level.capitalize()} view: {depth_note}]"
    )
    why_it_matters = (
        f"Developments in {cat} directly shape how AI systems are trained, evaluated, and deployed in production. "
        f"For practitioners, '{title}' highlights a shift in capability, cost-efficiency, or tooling reliability."
    )
    if level == "beginner":
        technical_deep_dive = (
            f"At a high level, systems in {cat} work by converting raw inputs (text, images, or signals) into numerical "
            "representations called embeddings, then passing them through layered neural networks that predict the best next output. "
            f"This update focuses on improving how reliably and efficiently that pipeline runs."
        )
        first_principles = (
            "1. Representation: Computers turn words or pixels into vectors of numbers.\n"
            "2. Pattern Learning: Models adjust internal weights during training to minimize prediction error.\n"
            "3. Generalization: Good architectures apply learned patterns to unseen tasks without memorizing."
        )
        math_foundations = (
            "Core intuition: Models minimize a loss function L(θ) = E[error(y_pred, y_true)] by nudging parameters θ "
            "in the opposite direction of the gradient: θ_new = θ_old - η · ∇L(θ)."
        )
    elif level == "intermediate":
        technical_deep_dive = (
            f"Within {cat}, modern pipelines combine attention-based backbones, structured post-training (SFT/RL), "
            "and optimized serving runtimes (KV-cache management, quantization, batched scheduling). "
            f"'{title}' intersects with how teams balance latency, memory bandwidth, and accuracy."
        )
        first_principles = (
            "1. Compute vs. Memory Bandwidth: Autoregressive decoding is often memory-bandwidth bound rather than FLOPs-bound.\n"
            "2. Inductive Bias & Data Quality: Architecture gains plateau quickly without curated, verifiable training signals.\n"
            "3. Evaluation Validity: Benchmarks must guard against contamination and measure real-world task completion."
        )
        math_foundations = (
            "Scaled Dot-Product Attention: Attention(Q, K, V) = softmax((Q K^T) / √d_k) V. "
            "Scaling by 1/√d_k prevents dot-product magnitudes from pushing softmax into vanishing-gradient regions."
        )
    else:
        technical_deep_dive = (
            f"From an advanced systems and research standpoint in {cat}, '{title}' should be analyzed across three axes: "
            "(1) asymptotic compute/memory complexity O(N) vs O(N²), (2) gradient/reward variance during optimization, and "
            "(3) distribution shift under out-of-domain or multi-step tool-use trajectories."
        )
        first_principles = (
            "1. Information Bottleneck & Capacity Allocation: Sparse or adaptive compute allocates FLOPs proportional to token/step difficulty.\n"
            "2. Optimization Stability: Second-order curvature, learning-rate warmup, and KL-regularization govern policy collapse.\n"
            "3. Systems Co-design: Hardware utilization (MFU) depends on kernel fusion, tensor/pipeline parallelism, and KV-cache paging."
        )
        math_foundations = (
            "Objective formulation in policy/model optimization: "
            "J(θ) = E_{x~D, y~π_θ}[ R(x, y) - β · D_KL(π_θ(·|x) || π_ref(·|x)) ], "
            "balancing reward maximization R(x,y) against divergence from the reference distribution π_ref."
        )

    practical_applications = (
        f"• Engineering teams can evaluate how '{title}' impacts latency, cost per million tokens, or reliability in {cat}.\n"
        "• Product builders can prototype workflows using standardized APIs and benchmark against existing baselines.\n"
        "• Researchers can inspect the primary source for reproducibility details and ablation studies."
    )
    limitations = (
        "• Automated summaries cannot verify unpublished benchmarks or proprietary training datasets.\n"
        "• Real-world production performance often differs from curated evaluation suites due to domain shift and latency constraints.\n"
        "• Always consult the original source publication before making architectural commitments."
    )
    learn_next = [
        {"title": f"Primary Source: {title}", "type": "Paper / Source", "url": article.source_url},
        {"title": "Attention Is All You Need (Transformer Foundations)", "type": "Paper", "url": "https://arxiv.org/abs/1706.03762"},
        {"title": "Hugging Face Open-Source LLM Course", "type": "Tutorial", "url": "https://huggingface.co/learn/llm-course"},
    ]
    quiz = [
        {
            "question": f"Which primary domain does '{title}' belong to?",
            "options": [cat, "Legacy Relational Databases", "Manual Hardware Soldering", "Static HTML Styling"],
            "correct_index": 0,
            "explanation": f"This update is classified under {cat} based on its source ({source}) and technical focus.",
        },
        {
            "question": "Why is it important to verify benchmarks against primary sources?",
            "options": [
                "Benchmarks can suffer from data contamination or narrow evaluation setups",
                "Primary sources never contain technical details",
                "All AI models perform identically on every task",
                "Latency does not matter in production",
            ],
            "correct_index": 0,
            "explanation": "Evaluating methodology, dataset splits, and real-world constraints in the primary source prevents over-reliance on headline numbers.",
        },
        {
            "question": "What is a key first-principles tradeoff in modern AI inference?",
            "options": [
                "Balancing model capability against latency, memory bandwidth, and serving cost",
                "Increasing font size to improve token throughput",
                "Removing all validation checks to speed up training",
                "Avoiding numerical representations",
            ],
            "correct_index": 0,
            "explanation": "Production AI systems must optimize accuracy alongside latency, memory bandwidth, and compute cost.",
        },
    ]

    return {
        "what_happened": what_happened,
        "why_it_matters": why_it_matters,
        "technical_deep_dive": technical_deep_dive,
        "first_principles": first_principles,
        "math_foundations": math_foundations,
        "practical_applications": practical_applications,
        "limitations": limitations,
        "learn_next": learn_next,
        "quiz": quiz,
        "is_ai_generated": False,
    }


async def generate_learning_module_content(article: Article, level: str) -> dict:
    settings = get_settings()
    if settings.is_demo_llm:
        return build_deterministic_learning_module(article, level)

    provider = get_llm_provider(settings)
    system_prompt = (
        "You are ORBIT's Senior AI Educator. Generate an accurate, rigorous 9-section learning module "
        f"at the '{level}' level. Never fabricate benchmarks, dates, or claims not supported by the source. "
        "If details are not in the provided context, state that explicitly."
    )
    user_prompt = (
        f"Title: {article.title}\nSource: {article.source}\nURL: {article.source_url}\n"
        f"Category: {article.category}\nSummary: {article.summary}\n\n"
        "Return a JSON object with keys: what_happened, why_it_matters, technical_deep_dive, "
        "first_principles, math_foundations, practical_applications, limitations, "
        "learn_next (array of {title, type, url}), quiz (array of 3 objects with {question, options, correct_index, explanation})."
    )
    try:
        data = await provider.generate_json(system_prompt, user_prompt)
        if data and "what_happened" in data and "quiz" in data:
            data["is_ai_generated"] = True
            return data
    except Exception:
        pass
    return build_deterministic_learning_module(article, level)


async def answer_followup_question(article: Article, level: str, question: str) -> tuple[str, str, bool]:
    settings = get_settings()
    provider = get_llm_provider(settings)
    if settings.is_demo_llm:
        answer = (
            f"**[Demo Mode Assistant — {level.capitalize()} Level]**\n\n"
            f"Regarding **{article.title}** ({article.source}):\n"
            f"- **Context**: {article.summary}\n"
            f"- **Your question**: \"{question}\"\n\n"
            "In Demo Mode, ORBIT provides structured guidance grounded in the article metadata rather than live LLM inference. "
            "To unlock dynamic Q&A, set `LLM_PROVIDER` (e.g. `openai`, `anthropic`, or `gemini`) and `LLM_API_KEY` in `backend/.env`. "
            f"You can also inspect the primary source directly at {article.source_url}."
        )
        return answer, "mock", True

    system_prompt = (
        f"You are ORBIT's AI Research Tutor explaining at the {level} level. "
        "Answer concisely, accurately, and clearly. Do not invent benchmarks or unverified facts."
    )
    user_prompt = (
        f"Article: {article.title}\nSource: {article.source} ({article.source_url})\n"
        f"Category: {article.category}\nSummary: {article.summary}\n\nUser Question: {question}"
    )
    try:
        answer = await provider.generate_text(system_prompt, user_prompt)
        return answer, provider.name, False
    except Exception as exc:
        return (
            f"Live LLM call failed ({type(exc).__name__}). Falling back to article summary: {article.summary}",
            provider.name,
            True,
        )
