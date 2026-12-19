import type { z } from 'zod'
import type { interviewQuestionSchema } from '@/content/schema'

const moduleId = 'attention-mechanism'

export default [
  {
    id: 'attn-iq-explain',
    moduleId,
    role: ['ai-engineer', 'llm-engineer', 'applied-ai-engineer'],
    difficulty: 'beginner',
    category: 'conceptual',
    question: 'Explain self-attention to an engineer who knows neural networks but not Transformers. Then write the equation.',
    hints: [
      'Start from the problem it solves, not the formula.',
      'Use the query/key/value lookup analogy, then map each to a projection of the input.',
    ],
    followUps: [
      'Why not just use one projection for all three?',
      'What is the computational complexity in sequence length?',
      'Where does word order come from?',
    ],
    criteria: [
      'Explains that each token builds its new representation as a weighted average of all tokens’ values',
      'Weights come from query–key similarity, normalised with softmax',
      'States softmax(QKᵀ/√d_k)V with Q, K and V as learned projections of the same input',
      'Mentions O(n²) cost and the need for positional information',
    ],
    modelAnswer:
      'Every token needs context from the other tokens. Self-attention lets each token ask a question (its query), compare it with what every token advertises (its key), turn those similarities into weights with a softmax, and take a weighted average of what the tokens offer (their values). Q, K and V are three learned linear projections of the same input embeddings: Attention(Q,K,V) = softmax(QKᵀ/√d_k)V. All tokens do this in parallel with matrix multiplications, which is why Transformers train fast. But the n × n score matrix makes the cost quadratic in sequence length. Attention itself is order-blind, so position is injected with positional encodings such as RoPE.',
  },
  {
    id: 'attn-iq-sqrt-dk',
    moduleId,
    role: ['llm-engineer', 'ai-engineer'],
    difficulty: 'intermediate',
    category: 'conceptual',
    question: 'Why is there a √d_k in the attention formula? What would happen without it, and is it the only possible choice?',
    hints: [
      'What is the variance of a dot product of two random unit-variance vectors?',
      'Think about softmax gradients when one input is much larger than the rest.',
    ],
    followUps: [
      'Why √d_k and not d_k?',
      'How does this relate to softmax temperature?',
      'What do some models do to control attention logits during large-scale training?',
    ],
    criteria: [
      'Variance argument: q·k has variance d_k under unit-variance assumptions, so its standard deviation is √d_k',
      'Large logits saturate softmax toward one-hot, where gradients vanish',
      'Dividing by √d_k restores unit variance; this is equivalent to a softmax temperature',
      'Notes it is a heuristic: the paper says “we suspect”; alternatives exist (custom scale, QK normalisation)',
    ],
    modelAnswer:
      'If query and key components are roughly independent with zero mean and unit variance, q·k sums d_k unit-variance terms, so its variance is d_k and its standard deviation √d_k. With head sizes of 64–128, raw logits get large, softmax becomes nearly one-hot, and its Jacobian p_i(δ_ij − p_j) is close to zero, so Q and K learn slowly. Dividing by √d_k (not d_k, which would over-shrink them) brings the variance back to about 1. It is a temperature on the softmax. It is a principled default rather than a theorem: the paper says “we suspect”, PyTorch exposes a scale argument, and some architectures normalise queries and keys to control logit growth.',
  },
  {
    id: 'attn-iq-implement-mha',
    moduleId,
    role: ['llm-engineer', 'ai-engineer'],
    difficulty: 'intermediate',
    category: 'coding',
    question:
      'Implement causal multi-head self-attention in PyTorch without nn.MultiheadAttention. Talk through the tensor shapes as you go.',
    hints: ['One fused Linear for Q, K, V is fine.', 'Split the last dimension into (heads, head_dim) before moving the head axis.'],
    followUps: ['How would you verify it is correct?', 'How do you add a padding mask?', 'How would you change it to support a KV cache?'],
    criteria: [
      'Correct projection and split: view(B, n, h, d_head).transpose(1, 2)',
      'Scales by √d_head and applies the causal mask before softmax (or uses is_causal=True)',
      'Softmax over the key axis; merges heads with transpose + contiguous + view; applies the output projection',
      'Proposes a verification: compare with nn.MultiheadAttention using copied weights, plus a causality test',
    ],
    modelAnswer:
      'x: (B, n, d). qkv = Linear(d, 3d)(x), split into q, k, v of shape (B, n, d). Reshape each with view(B, n, h, d/h).transpose(1, 2) to (B, h, n, d_h). scores = q @ k.transpose(-2, -1) / sqrt(d_h), shape (B, h, n, n); masked_fill positions above the diagonal with −inf; softmax(dim=-1); multiply by v to get (B, h, n, d_h). transpose(1, 2).contiguous().view(B, n, d), then Linear(d, d). In production, replace the middle with F.scaled_dot_product_attention(q, k, v, is_causal=True). Verify by copying weights into nn.MultiheadAttention(batch_first=True) and running assert_close, and by checking that perturbing future tokens leaves earlier outputs unchanged.',
  },
  {
    id: 'attn-iq-kv-cache',
    moduleId,
    role: ['llm-engineer', 'ai-architect', 'ai-engineer'],
    difficulty: 'intermediate',
    category: 'system-design',
    question: 'What is the KV cache, why does it work, and how do you estimate its memory footprint for a given model?',
    hints: ['Do past tokens’ keys change when a new token arrives in a causal model?', 'Count what is stored per token, per layer.'],
    followUps: [
      'Why is decode memory-bandwidth-bound?',
      'How do MQA and GQA change the estimate?',
      'What else can you do when the cache does not fit?',
    ],
    criteria: [
      'Past keys and values are fixed under causal attention, so they can be stored and reused',
      'Each decode step computes q, k, v for the new token only and attends over the cache',
      'Formula: 2 × layers × kv_heads × head_dim × tokens × batch × bytes',
      'Works an example and mentions GQA/MQA, cache quantization or paging as levers',
    ],
    modelAnswer:
      'With causal attention, a token’s key and value depend only on itself and earlier tokens, so they never change once computed. The KV cache stores them for every layer. Each decode step projects only the new token, appends its k and v, and attends over the cache, avoiding recomputation over the whole prefix. Size = 2 (K and V) × n_layers × n_kv_heads × d_head × sequence length × batch × bytes per element. For a Mistral-7B-shaped model (32 layers, 8 KV heads, head dim 128, bf16) that is 128 KiB per token, or 4 GiB for one 32K sequence. GQA and MQA shrink it by reducing KV heads; cache quantization, paged allocation and prefix sharing are the serving-side levers.',
  },
  {
    id: 'attn-iq-flash',
    moduleId,
    role: ['llm-engineer', 'ai-architect'],
    difficulty: 'advanced',
    category: 'conceptual',
    question: 'FlashAttention is often described as “making attention faster”. What exactly does it change, and does it change the result?',
    hints: ['Think about the GPU memory hierarchy, not FLOPs.', 'How can softmax be computed one block at a time?'],
    followUps: [
      'Why is recomputation in the backward pass a good trade?',
      'What did FlashAttention-2 and -3 improve?',
      'How do you get FlashAttention in PyTorch without installing anything extra?',
    ],
    criteria: [
      'It is exact attention: the same result up to floating-point differences',
      'Standard attention is memory-bound because it writes and reads the n×n matrix to and from HBM',
      'FlashAttention tiles Q/K/V into SRAM and uses an online softmax, never materialising the full matrix, so memory is linear in n',
      'Recomputes attention in the backward pass instead of storing it; mentions FA-2 (work partitioning) and FA-3 (Hopper, FP8) or PyTorch SDPA backends',
    ],
    modelAnswer:
      'It does not change the maths: FlashAttention is exact attention. It changes the memory access pattern. Standard attention writes the n × n scores and probabilities to slow GPU HBM and reads them back, so it is bound by memory traffic. FlashAttention is IO-aware. It tiles Q, K and V into blocks that fit in on-chip SRAM, computes softmax incrementally with a running max and sum (online softmax), and accumulates the output without ever storing the full matrix, so memory is linear in n. In the backward pass it recomputes attention blocks from saved statistics, trading cheap FLOPs for expensive memory reads. FA-2 improved parallel work partitioning; FA-3 targets H100 features including asynchrony and FP8. In PyTorch, F.scaled_dot_product_attention dispatches to a FlashAttention-2 kernel when the inputs allow it.',
  },
  {
    id: 'attn-iq-long-context',
    moduleId,
    role: ['ai-architect', 'llm-engineer'],
    difficulty: 'advanced',
    category: 'scenario',
    question:
      'A customer wants your assistant to accept 200-page contracts in a single prompt. Walk through the attention-related costs and risks, and the alternatives you would consider.',
    hints: ['Separate prefill cost, KV-cache memory and quality.', 'Is putting everything in context the only design?'],
    followUps: ['How does latency change between a 4K and a 128K prompt?', 'When is retrieval better than long context?'],
    criteria: [
      'Prefill compute grows superlinearly (attention is quadratic), raising time to first token and cost',
      'KV-cache memory grows linearly per sequence and limits concurrency',
      'Quality risk: models may use information in very long contexts unevenly; evaluate on the actual task',
      'Alternatives: retrieval/chunking (RAG), summarise-then-answer pipelines, prompt caching of the shared document, choosing a model with an appropriate context window and pricing',
    ],
    modelAnswer:
      '200 pages is on the order of 100K+ tokens. Prefill cost and latency grow quickly with length because attention is quadratic, even with FlashAttention, so time to first token and cost per request rise sharply. The KV cache grows linearly and can take gigabytes per request, which cuts how many users a GPU can serve. Models also do not use very long contexts uniformly, so measure on real contracts. Alternatives: retrieve only the relevant clauses (RAG), run map-reduce over sections, use provider prompt caching if users ask several questions about the same document, or a hybrid of retrieval plus a moderate context window. Choose based on measured accuracy, latency and cost per question.',
  },
] satisfies z.input<typeof interviewQuestionSchema>[]
