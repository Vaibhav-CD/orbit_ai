from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session

from app.models import Article, DailyActivity, GlossaryTerm, LearningModule, Tool, WeeklyReport


def seed_initial_data(db: Session) -> None:
    if db.query(Article).count() > 0:
        return

    now = datetime.now(timezone.utc)

    demo_articles = [
        {
            "title": "Test-Time Compute Scaling & Verifiable Reasoning in Frontier Models",
            "slug": "test-time-compute-scaling-verifiable-reasoning",
            "source": "OpenAI News & Research [Demo Sample]",
            "source_url": "https://openai.com/research/",
            "published_at": now - timedelta(hours=6),
            "category": "AI models and LLMs",
            "importance_score": 96.0,
            "summary": "Allocating adaptive compute during inference allows reasoning models to search, verify, and self-correct multi-step solutions before emitting final answers.",
            "tags": ["Reasoning", "Test-Time Compute", "RLVR"],
            "is_demo": True,
        },
        {
            "title": "Model Context Protocol (MCP): Standardizing Agent-to-Tool Interfaces",
            "slug": "model-context-protocol-standardizing-agent-interfaces",
            "source": "Anthropic News [Demo Sample]",
            "source_url": "https://modelcontextprotocol.io/",
            "published_at": now - timedelta(hours=14),
            "category": "AI agents and automation",
            "importance_score": 93.5,
            "summary": "An open protocol enabling LLM applications to connect cleanly to data sources, local tools, and remote services via a unified client-server architecture.",
            "tags": ["Agents", "MCP", "Tool Use"],
            "is_demo": True,
        },
        {
            "title": "DeepSeek-R1 & Group Relative Policy Optimization (GRPO) for Open Reasoning",
            "slug": "deepseek-r1-grpo-open-reasoning",
            "source": "arXiv cs.CL [Demo Sample]",
            "source_url": "https://arxiv.org/abs/2501.12948",
            "published_at": now - timedelta(days=1, hours=3),
            "category": "Open-source AI",
            "importance_score": 95.0,
            "summary": "Open-weight reasoning models trained with Group Relative Policy Optimization demonstrate emergent chain-of-thought verification without a separate critic network.",
            "tags": ["Open Weights", "GRPO", "RL"],
            "is_demo": True,
        },
        {
            "title": "FlashAttention-3 & FP8 Asynchronous Kernel Pipelining on Hopper GPUs",
            "slug": "flashattention-3-fp8-asynchronous-pipelining",
            "source": "AI Engineering & arXiv [Demo Sample]",
            "source_url": "https://arxiv.org/abs/2407.08608",
            "published_at": now - timedelta(days=1, hours=10),
            "category": "AI engineering and infrastructure",
            "importance_score": 90.0,
            "summary": "Exploiting hardware asynchrony and low-precision FP8 tensor cores dramatically reduces attention memory bottlenecks and boosts long-context serving throughput.",
            "tags": ["CUDA", "Attention", "FP8", "Inference"],
            "is_demo": True,
        },
        {
            "title": "Native Multimodal Vision-Language-Action Models for Dexterous Robotics",
            "slug": "native-multimodal-vla-dexterous-robotics",
            "source": "Google DeepMind [Demo Sample]",
            "source_url": "https://deepmind.google/discover/blog/",
            "published_at": now - timedelta(days=2),
            "category": "Robotics and autonomous systems",
            "importance_score": 88.5,
            "summary": "Vision-Language-Action (VLA) architectures unify semantic web knowledge with continuous low-level motor control trajectories for generalist robots.",
            "tags": ["Robotics", "VLA", "Embodied AI"],
            "is_demo": True,
        },
        {
            "title": "Speculative Decoding with Eagle-Style Draft Heads for 3x Token Throughput",
            "slug": "speculative-decoding-eagle-draft-heads",
            "source": "Hugging Face Papers [Demo Sample]",
            "source_url": "https://huggingface.co/papers",
            "published_at": now - timedelta(days=2, hours=12),
            "category": "AI research and scientific papers",
            "importance_score": 87.0,
            "summary": "Lightweight draft heads predict multiple future tokens in parallel, letting the target LLM verify them in a single forward pass with zero quality loss.",
            "tags": ["Speculative Decoding", "Latency", "Serving"],
            "is_demo": True,
        },
        {
            "title": "Unified Autoregressive & Diffusion Transformers for High-Fidelity Video",
            "slug": "unified-autoregressive-diffusion-transformers-video",
            "source": "Meta AI [Demo Sample]",
            "source_url": "https://ai.meta.com/research/",
            "published_at": now - timedelta(days=3),
            "category": "Multimodal AI",
            "importance_score": 86.0,
            "summary": "Hybrid token-and-latent architectures align temporal physics consistency with instruction-following prompt control across long video clips.",
            "tags": ["Multimodal", "Diffusion", "Video"],
            "is_demo": True,
        },
        {
            "title": "Sparse Autoencoders & Mechanistic Interpretability at Frontier Scale",
            "slug": "sparse-autoencoders-mechanistic-interpretability",
            "source": "AI Safety & Alignment [Demo Sample]",
            "source_url": "https://transformer-circuits.pub/",
            "published_at": now - timedelta(days=3, hours=18),
            "category": "AI policy and safety",
            "importance_score": 89.0,
            "summary": "Decomposing polysemantic neural activations into monosemantic features enables steering, auditing, and safety verification inside large models.",
            "tags": ["Interpretability", "Safety", "SAE"],
            "is_demo": True,
        },
        {
            "title": "Muon & Second-Order Matrix Orthogonalization Optimizers Outperform AdamW",
            "slug": "muon-second-order-optimizers-outperform-adamw",
            "source": "PyTorch & ML Research [Demo Sample]",
            "source_url": "https://pytorch.org/blog/",
            "published_at": now - timedelta(days=4),
            "category": "Machine learning and deep learning",
            "importance_score": 85.5,
            "summary": "Newton-Schulz orthogonalization of 2D weight updates improves training sample efficiency and reduces optimizer memory overhead on large transformers.",
            "tags": ["Optimizers", "Training", "Deep Learning"],
            "is_demo": True,
        },
        {
            "title": "Enterprise Shift Toward Small Specialized Models & Compound AI Systems",
            "slug": "enterprise-shift-small-specialized-models-compound-ai",
            "source": "MIT Technology Review [Demo Sample]",
            "source_url": "https://www.technologyreview.com/topic/artificial-intelligence/",
            "published_at": now - timedelta(days=4, hours=14),
            "category": "AI startups and business",
            "importance_score": 83.0,
            "summary": "Production teams increasingly pair fast 7B-14B distilled models with retrieval, routers, and deterministic guardrails to cut inference spend.",
            "tags": ["Enterprise", "Compound AI", "Distillation"],
            "is_demo": True,
        },
    ]

    article_objs: list[Article] = []
    for item in demo_articles:
        art = Article(**item)
        db.add(art)
        article_objs.append(art)
    db.flush()

    # Pre-populate rich Learning Modules for the top article across all 3 levels
    top_art = article_objs[0]
    for lvl, mod in [
        (
            "beginner",
            {
                "what_happened": "AI labs discovered that letting a model 'think' for a few extra seconds before answering—by generating private reasoning steps and checking its own work—dramatically improves accuracy on math, coding, and logic.",
                "why_it_matters": "Previously, AI got smarter mainly by making models bigger during training. Now, we have a second lever: giving models more thinking time at answer time.",
                "technical_deep_dive": "Instead of outputting the final answer in one straight pass, the model generates hidden chain-of-thought tokens, tests hypotheses, backtracks when it spots an error, and then outputs the verified solution.",
                "first_principles": "Think of Daniel Kahneman's 'System 1 vs. System 2' thinking: fast intuition (one-pass prediction) vs. slow, deliberate step-by-step verification.",
                "math_foundations": "Expected accuracy P(correct) increases as the number of verification samples N grows: P(at least one valid path) = 1 - (1 - p)^N when paired with a reliable verifier.",
                "practical_applications": "• Complex code debugging & architectural planning\n• Scientific & mathematical proof checking\n• Multi-step financial or legal document analysis",
                "limitations": "• Higher latency and token cost per query\n• Overthinking simple questions wastes compute\n• Verification only works well when correctness can be checked",
                "learn_next": [
                    {"title": "OpenAI Learning to Reason Overview", "type": "Documentation", "url": "https://openai.com/research/"},
                    {"title": "Let's Verify Step by Step (PRM Paper)", "type": "Paper", "url": "https://arxiv.org/abs/2305.20050"},
                ],
                "quiz": [
                    {
                        "question": "What is the core idea behind test-time compute scaling?",
                        "options": [
                            "Allocating extra computation during inference to reason and verify before answering",
                            "Deleting training data after deployment",
                            "Making the user interface brighter",
                            "Reducing the context window to 10 tokens",
                        ],
                        "correct_index": 0,
                        "explanation": "Test-time compute trades extra inference tokens/time for multi-step search and self-verification.",
                    },
                    {
                        "question": "Which tradeoff does test-time compute introduce?",
                        "options": ["Higher latency and token cost per complex query", "Zero memory usage", "Inability to process text", "Automatic hardware upgrades"],
                        "correct_index": 0,
                        "explanation": "Generating reasoning tokens takes more time and compute per request.",
                    },
                    {
                        "question": "When is self-verification most effective?",
                        "options": ["In verifiable domains like code, math, and formal logic", "When guessing random lottery numbers", "When no prompt is given", "Only on single-word answers"],
                        "correct_index": 0,
                        "explanation": "Code execution, unit tests, and math proofs provide objective verification signals.",
                    },
                ],
            },
        ),
        (
            "intermediate",
            {
                "what_happened": "Modern reasoning models combine reinforcement learning with verifiable rewards (RLVR) and dynamic inference-time search to scale performance smoothly with test-time compute.",
                "why_it_matters": "Smaller models equipped with test-time search and verification can match or surpass much larger single-pass models on structured reasoning benchmarks.",
                "technical_deep_dive": "During RL post-training, the model is rewarded for reaching verifiable final outcomes (unit test pass, exact math match). At inference, it samples structured reasoning trajectories, using implicit backtracking or Process Reward Models (PRMs) to prune dead ends.",
                "first_principles": "1. Asymmetric Verification: Checking a solution (e.g., running unit tests) is often O(1) easier than generating it.\n2. Search + Learning: Combining policy priors with tree/trajectory search compounds capability.",
                "math_foundations": "RLVR objective: max_θ E_{x~D, y~π_θ}[ R_verifiable(x, y) - β · D_KL(π_θ(y|x) || π_ref(y|x)) ], where R_verifiable ∈ {0, 1}.",
                "practical_applications": "• Automated SWE agents running test suites iteratively\n• Routing simple queries to fast non-reasoning models and hard queries to reasoning models\n• Synthetic data generation for distilling faster student models",
                "limitations": "• Susceptible to reward hacking if verifiers are weak\n• Long reasoning traces saturate KV-cache memory in serving clusters\n• Less effective on open-ended creative tasks without clear verifiers",
                "learn_next": [
                    {"title": "Scaling LLM Test-Time Compute Optimally (Snell et al.)", "type": "Paper", "url": "https://arxiv.org/abs/2408.03314"},
                    {"title": "DeepSeek-R1 Technical Report", "type": "Paper", "url": "https://arxiv.org/abs/2501.12948"},
                ],
                "quiz": [
                    {
                        "question": "What does RLVR stand for in reasoning post-training?",
                        "options": [
                            "Reinforcement Learning with Verifiable Rewards",
                            "Recursive Linear Vector Regression",
                            "Random Layer Value Reduction",
                            "Real-time Latency Video Rendering",
                        ],
                        "correct_index": 0,
                        "explanation": "RLVR trains models against objective verifiers like code execution or math checkers.",
                    },
                    {
                        "question": "What is a major serving bottleneck of long chain-of-thought traces?",
                        "options": ["KV-cache memory growth and sequential decoding latency", "CSS rendering speed", "DNS lookup timeouts", "Disk partitioning"],
                        "correct_index": 0,
                        "explanation": "Long autoregressive traces expand the KV cache and require sequential memory-bound decoding steps.",
                    },
                    {
                        "question": "How do production systems control cost when using reasoning models?",
                        "options": ["Query routing: using fast models for simple tasks and reasoning models for hard tasks", "Disabling all APIs", "Always using maximum reasoning tokens", "Removing prompts"],
                        "correct_index": 0,
                        "explanation": "Adaptive routing reserves expensive test-time compute for complex queries.",
                    },
                ],
            },
        ),
        (
            "advanced",
            {
                "what_happened": "Test-time compute scaling establishes a second empirical scaling law alongside pre-training FLOPs, driven by RLVR/GRPO policy optimization and KV-cache-aware inference scheduling.",
                "why_it_matters": "Shifts frontier capability investment from purely scaling pre-training parameter counts to optimizing compute-optimal allocation between training FLOPs and inference-time trajectory search.",
                "technical_deep_dive": "Under GRPO (Group Relative Policy Optimization), advantage A_i = (r_i - mean(r)) / std(r) is computed across a group of G sampled completions without a value/critic model, cutting memory by ~50%. Inference engines pair prefix-caching with speculative decoding to amortize long reasoning rollouts.",
                "first_principles": "Compute-Optimal Tradeoff: Given a fixed total FLOP budget C = C_train + N_queries · C_infer, optimal allocation shifts toward C_infer when query difficulty is high and verification is cheap.",
                "math_foundations": "GRPO clipped surrogate objective:\nJ_GRPO(θ) = E[ (1/G) Σ_i min( ρ_i A_i, clip(ρ_i, 1-ε, 1+ε) A_i ) - β D_KL(π_θ || π_ref) ]\nwhere ρ_i = π_θ(o_i|q) / π_old(o_i|q).",
                "practical_applications": "• Designing compute-optimal inference routers with learned difficulty estimators\n• Building RLVR pipelines for domain-specific compilers, SQL, and formal verification\n• Distilling long-CoT trajectories into compact 7B/14B models",
                "limitations": "• Policy entropy collapse if β (KL penalty) is miscalibrated\n• Outcome-only rewards can reinforce flawed intermediate reasoning ('lucky guesses')\n• Throughput degrades sharply under high batch concurrency due to KV-cache pressure",
                "learn_next": [
                    {"title": "DeepSeek-R1: Incentivizing Reasoning via RL", "type": "Paper", "url": "https://arxiv.org/abs/2501.12948"},
                    {"title": "Scaling LLM Test-Time Compute Optimally", "type": "Paper", "url": "https://arxiv.org/abs/2408.03314"},
                ],
                "quiz": [
                    {
                        "question": "How does GRPO reduce memory overhead compared to standard PPO?",
                        "options": [
                            "It estimates baselines from a group of sampled outputs instead of training a separate critic network",
                            "It removes all attention layers",
                            "It quantizes gradients to 1-bit integers",
                            "It skips tokenization",
                        ],
                        "correct_index": 0,
                        "explanation": "Eliminating the critic/value model saves significant GPU memory during RL post-training.",
                    },
                    {
                        "question": "What risk arises when training purely with outcome-based rewards?",
                        "options": [
                            "The model may reinforce flawed intermediate reasoning that accidentally reaches the right answer",
                            "The model stops outputting tokens",
                            "The GPU clock speed drops to zero",
                            "Embeddings become 1-dimensional",
                        ],
                        "correct_index": 0,
                        "explanation": "Outcome-only supervision does not directly penalize invalid intermediate steps if the final answer happens to match.",
                    },
                    {
                        "question": "Which serving optimization directly helps long-CoT multi-sample rollouts?",
                        "options": ["Prefix caching (sharing prompt KV-cache across sampled trajectories)", "Disabling batching", "Using HTTP/1.0", "Increasing image resolution"],
                        "correct_index": 0,
                        "explanation": "Prefix caching avoids recomputing the shared prompt KV-cache across G parallel samples.",
                    },
                ],
            },
        ),
    ]:
        db.add(LearningModule(article_id=top_art.id, level=lvl, **mod, is_ai_generated=False))

    demo_tools = [
        {
            "name": "vLLM",
            "slug": "vllm",
            "category": "Deployment and inference tools",
            "tagline": "High-throughput, memory-efficient LLM inference and serving engine",
            "what_it_does": "Serves open-weight LLMs with PagedAttention, continuous batching, speculative decoding, and OpenAI-compatible APIs.",
            "why_it_matters": "Eliminates KV-cache memory fragmentation, enabling up to 2-4x higher serving throughput on the same GPU hardware.",
            "features": ["PagedAttention KV-cache management", "Continuous batching", "FP8 / AWQ / GPTQ quantization", "OpenAI-compatible server"],
            "pricing": "Open-source (Apache 2.0) — free; pay only for your GPU compute.",
            "official_url": "https://vllm.ai/",
            "docs_url": "https://docs.vllm.ai/",
            "use_cases": ["Self-hosting Llama/Qwen/DeepSeek models", "High-concurrency internal AI gateways"],
            "is_open_source": True,
            "is_demo": True,
        },
        {
            "name": "LangGraph",
            "slug": "langgraph",
            "category": "Agent frameworks",
            "tagline": "Stateful, cyclic graph orchestration for reliable multi-step AI agents",
            "what_it_does": "Models agent workflows as stateful directed graphs with cycles, human-in-the-loop checkpoints, and durable execution.",
            "why_it_matters": "Moves agents beyond brittle linear chains into inspectable, resumable state machines.",
            "features": ["Stateful graph execution", "Time-travel & checkpointing", "Human-in-the-loop interrupts", "Streaming token & state updates"],
            "pricing": "MIT open-source library; optional paid LangGraph Platform for managed hosting.",
            "official_url": "https://www.langchain.com/langgraph",
            "docs_url": "https://langchain-ai.github.io/langgraph/",
            "use_cases": ["Multi-agent research assistants", "Approval-gated enterprise automation"],
            "is_open_source": True,
            "is_demo": True,
        },
        {
            "name": "PyTorch",
            "slug": "pytorch",
            "category": "ML frameworks",
            "tagline": "The foundational deep learning framework for research and production",
            "what_it_does": "Provides GPU-accelerated tensor computation, automatic differentiation, and torch.compile graph optimization.",
            "why_it_matters": "Powers the vast majority of frontier AI research papers, custom CUDA kernels, and distributed training stacks.",
            "features": ["Dynamic eager execution", "torch.compile & Inductor", "FSDP2 distributed training", "Rich ecosystem (TorchTitan, ExecuTorch)"],
            "pricing": "Open-source (BSD-3-Clause) — free.",
            "official_url": "https://pytorch.org/",
            "docs_url": "https://pytorch.org/docs/stable/index.html",
            "use_cases": ["Pre-training & fine-tuning neural networks", "Custom kernel research"],
            "is_open_source": True,
            "is_demo": True,
        },
        {
            "name": "Hugging Face Transformers",
            "slug": "huggingface-transformers",
            "category": "Open-source projects",
            "tagline": "Unified model hub and inference/training library for open-weight AI",
            "what_it_does": "Offers standardized APIs to download, fine-tune, and run thousands of text, vision, audio, and multimodal models.",
            "why_it_matters": "Acts as the central distribution layer and shared interface for the open-source AI ecosystem.",
            "features": ["1M+ hosted models & datasets", "Unified AutoModel API", "PEFT / LoRA integration", "Safetensors format"],
            "pricing": "Apache 2.0 open-source; Hugging Face Hub has free tier & paid compute/Pro plans.",
            "official_url": "https://huggingface.co/",
            "docs_url": "https://huggingface.co/docs/transformers/",
            "use_cases": ["Rapid model prototyping", "Fine-tuning open-weight models with LoRA"],
            "is_open_source": True,
            "is_demo": True,
        },
        {
            "name": "Weights & Biases (W&B)",
            "slug": "weights-and-biases",
            "category": "AI developer tools",
            "tagline": "Experiment tracking, LLM evaluation, and prompt/trace observability",
            "what_it_does": "Logs training loss curves, hyperparameters, dataset versions, and LLM application traces (Weave).",
            "why_it_matters": "Makes ML training and agent evaluation reproducible and debuggable across teams.",
            "features": ["Real-time training metrics", "W&B Weave LLM tracing", "Model registry", "Hyperparameter sweeps"],
            "pricing": "Free tier for personal/academic use; paid team & enterprise plans (verify current pricing on site).",
            "official_url": "https://wandb.ai/",
            "docs_url": "https://docs.wandb.ai/",
            "use_cases": ["Monitoring pre-training runs", "Evaluating RAG & agent accuracy regressions"],
            "is_open_source": False,
            "is_demo": True,
        },
        {
            "name": "Anthropic Claude API",
            "slug": "anthropic-claude-api",
            "category": "LLM APIs",
            "tagline": "Frontier reasoning, coding, and tool-use API with MCP support",
            "what_it_does": "Provides programmatic access to Claude models with extended thinking, prompt caching, vision, and tool calling.",
            "why_it_matters": "Sets high reliability bars for agentic coding, long-context synthesis, and structured tool use.",
            "features": ["Extended thinking mode", "Prompt caching", "Native tool use & computer use", "Batch API"],
            "pricing": "Usage-based per million input/output tokens (verify current tier rates on official site).",
            "official_url": "https://www.anthropic.com/api",
            "docs_url": "https://docs.anthropic.com/",
            "use_cases": ["Autonomous coding assistants", "Complex document extraction"],
            "is_open_source": False,
            "is_demo": True,
        },
        {
            "name": "Cursor",
            "slug": "cursor",
            "category": "Coding assistants",
            "tagline": "AI-native code editor with codebase indexing and multi-file agentic edits",
            "what_it_does": "Integrates frontier LLMs directly into an IDE for inline diffs, multi-file refactoring, and terminal execution.",
            "why_it_matters": "Demonstrates how deep context indexing and fast diff UX multiply software engineering velocity.",
            "features": ["Codebase-wide semantic search", "Multi-file Agent mode", "Tab autocomplete prediction", "Custom rules & MCP support"],
            "pricing": "Freemium (Hobby free tier; Pro & Business monthly subscriptions — verify on site).",
            "official_url": "https://www.cursor.com/",
            "docs_url": "https://docs.cursor.com/",
            "use_cases": ["Full-stack feature implementation", "Automated test generation & refactoring"],
            "is_open_source": False,
            "is_demo": True,
        },
        {
            "name": "ComfyUI",
            "slug": "comfyui",
            "category": "Image and video generation tools",
            "tagline": "Node-based visual workflow engine for diffusion image & video pipelines",
            "what_it_does": "Lets creators wire together checkpoints, LoRAs, ControlNets, and video samplers in reproducible graphs.",
            "why_it_matters": "Provides fine-grained, local, reproducible control over generative media pipelines.",
            "features": ["Node-graph workflow editor", "Supports Flux, SDXL, Wan, Hunyuan", "Custom Python nodes", "API export for production"],
            "pricing": "Open-source (GPL-3.0) — free to run locally.",
            "official_url": "https://www.comfy.org/",
            "docs_url": "https://docs.comfy.org/",
            "use_cases": ["Custom brand asset generation", "Controllable video & image synthesis"],
            "is_open_source": True,
            "is_demo": True,
        },
    ]
    for t in demo_tools:
        db.add(Tool(**t))

    report = WeeklyReport(
        week_label="Current Intelligence Cycle (Demo Report)",
        is_demo=True,
        biggest_developments=[
            {
                "title": "Test-time compute scaling becomes standard across reasoning models",
                "summary": "Frontier labs and open-weight teams increasingly allocate adaptive inference tokens for verification.",
                "source": "OpenAI / arXiv",
                "source_url": "https://arxiv.org/abs/2408.03314",
                "kind": "factual",
            },
            {
                "title": "Model Context Protocol (MCP) gains broad IDE and agent ecosystem adoption",
                "summary": "Standardized tool and data-source connectors reduce custom integration glue code.",
                "source": "Model Context Protocol",
                "source_url": "https://modelcontextprotocol.io/",
                "kind": "factual",
            },
        ],
        research_breakthroughs=[
            {
                "title": "Critic-free RL via Group Relative Policy Optimization (GRPO)",
                "summary": "Group-normalized rewards lower RL post-training memory footprint while unlocking emergent reasoning.",
                "source": "arXiv",
                "source_url": "https://arxiv.org/abs/2501.12948",
                "kind": "factual",
            },
            {
                "title": "FlashAttention-3 asynchronous FP8 kernel pipelining",
                "summary": "Overlaps tensor core GEMMs with softmax and memory copies on Hopper architectures.",
                "source": "arXiv",
                "source_url": "https://arxiv.org/abs/2407.08608",
                "kind": "factual",
            },
        ],
        new_models=[
            {
                "title": "Open-weight reasoning and distilled 7B-32B models",
                "summary": "Distillation from large reasoning traces makes strong math/code capabilities runnable on single-GPU setups.",
                "source": "Hugging Face",
                "source_url": "https://huggingface.co/papers",
                "kind": "factual",
            }
        ],
        emerging_trends=[
            {
                "title": "Compound AI systems (routers + small models + verifiers) outperforming monolithic calls",
                "summary": "Forecast: Over the next 6-12 months, most production workloads will route 70%+ of traffic to fast specialized models while reserving frontier reasoning for hard edge cases.",
                "kind": "forecast",
                "confidence": "High",
            },
            {
                "title": "Inference-time compute budgets becoming a first-class API parameter",
                "summary": "Forecast: Expect developer APIs to standardize latency/accuracy sliders (e.g., reasoning_effort) across providers.",
                "kind": "forecast",
                "confidence": "High",
            },
        ],
        industry_movements=[
            {
                "title": "Shift from chat wrappers to background autonomous workflows",
                "summary": "Enterprise AI budgets are consolidating around measurable task completion, evals, and observability.",
                "source": "MIT Technology Review",
                "source_url": "https://www.technologyreview.com/topic/artificial-intelligence/",
                "kind": "factual",
            }
        ],
        open_source_updates=[
            {
                "title": "vLLM & SGLang continuous batching + prefix caching maturity",
                "summary": "Open serving engines now natively support speculative decoding, FP8, and structured JSON outputs.",
                "source": "vLLM",
                "source_url": "https://docs.vllm.ai/",
                "kind": "factual",
            }
        ],
        technologies_to_learn=[
            {
                "title": "Model Context Protocol (MCP) & stateful agent graphs (LangGraph)",
                "summary": "Essential for building reliable tool-using agents with human-in-the-loop checkpoints.",
                "kind": "forecast",
                "confidence": "High",
            },
            {
                "title": "KV-cache mechanics, quantization (FP8/AWQ), and evaluation harnesses",
                "summary": "High-leverage systems skills for cutting production inference cost.",
                "kind": "forecast",
                "confidence": "High",
            },
        ],
        upcoming_topics=[
            {
                "title": "Verifiable synthetic environments for multi-step computer-use agents",
                "summary": "Forecast: Training agents inside sandboxed OS/browser environments with deterministic reward checks will be a major research focus.",
                "kind": "forecast",
                "confidence": "Medium-High",
            },
            {
                "title": "Mechanistic interpretability applied to production safety auditing",
                "summary": "Forecast: Sparse autoencoder probes will transition from research demos into enterprise guardrail pipelines.",
                "kind": "forecast",
                "confidence": "Medium",
            },
        ],
    )
    db.add(report)

    glossary_seed = [
        ("Test-Time Compute", "Extra computation spent during model inference (e.g., chain-of-thought search or verification) to improve answer quality.", "AI models and LLMs"),
        ("KV Cache", "Cached Key and Value tensors from previous tokens in transformer attention, avoiding redundant O(N^2) recomputation during decoding.", "AI engineering and infrastructure"),
        ("GRPO", "Group Relative Policy Optimization — an RL algorithm that computes advantages relative to a group of sampled outputs without a critic model.", "Machine learning and deep learning"),
        ("MCP (Model Context Protocol)", "An open standard for connecting LLM applications to external tools, files, and data sources.", "AI agents and automation"),
    ]
    for term, definition, cat in glossary_seed:
        db.add(GlossaryTerm(term=term, definition=definition, category=cat))

    for d_offset, (reads, mods, quizzes) in enumerate([(2, 1, 1), (3, 1, 0), (1, 1, 1), (4, 2, 1), (2, 1, 1)]):
        day = (now - timedelta(days=d_offset)).strftime("%Y-%m-%d")
        db.add(DailyActivity(activity_date=day, articles_read=reads, modules_completed=mods, quizzes_passed=quizzes))

    db.commit()
