import type { ModuleInput } from '@/content/schema'

const paper = {
  vaswani: { title: 'Vaswani et al. (2017), Attention Is All You Need', url: 'https://arxiv.org/abs/1706.03762', kind: 'paper' },
  bahdanau: {
    title: 'Bahdanau et al. (2014), Neural Machine Translation by Jointly Learning to Align and Translate',
    url: 'https://arxiv.org/abs/1409.0473',
    kind: 'paper',
  },
  luong: {
    title: 'Luong et al. (2015), Effective Approaches to Attention-based NMT',
    url: 'https://arxiv.org/abs/1508.04025',
    kind: 'paper',
  },
  mqa: {
    title: 'Shazeer (2019), Fast Transformer Decoding: One Write-Head is All You Need',
    url: 'https://arxiv.org/abs/1911.02150',
    kind: 'paper',
  },
  gqa: { title: 'Ainslie et al. (2023), GQA', url: 'https://arxiv.org/abs/2305.13245', kind: 'paper' },
  flash: { title: 'Dao et al. (2022), FlashAttention', url: 'https://arxiv.org/abs/2205.14135', kind: 'paper' },
  flash2: { title: 'Dao (2023), FlashAttention-2', url: 'https://arxiv.org/abs/2307.08691', kind: 'paper' },
  flash3: { title: 'Shah et al. (2024), FlashAttention-3', url: 'https://arxiv.org/abs/2407.08608', kind: 'paper' },
  rope: { title: 'Su et al., RoFormer: Rotary Position Embedding', url: 'https://arxiv.org/abs/2104.09864', kind: 'paper' },
  alibi: { title: 'Press et al., ALiBi: Train Short, Test Long', url: 'https://arxiv.org/abs/2108.12409', kind: 'paper' },
} as const

const docs = {
  sdpa: {
    title: 'PyTorch: scaled_dot_product_attention',
    url: 'https://docs.pytorch.org/docs/stable/generated/torch.nn.functional.scaled_dot_product_attention.html',
    kind: 'docs',
  },
  mha: {
    title: 'PyTorch: nn.MultiheadAttention',
    url: 'https://docs.pytorch.org/docs/stable/generated/torch.nn.MultiheadAttention.html',
    kind: 'docs',
  },
  illustrated: {
    title: 'Jay Alammar, The Illustrated Transformer',
    url: 'https://jalammar.github.io/illustrated-transformer/',
    kind: 'article',
  },
  annotated: {
    title: 'Harvard NLP, The Annotated Transformer',
    url: 'https://nlp.seas.harvard.edu/annotated-transformer/',
    kind: 'article',
  },
  weng: { title: 'Lilian Weng, Attention? Attention!', url: 'https://lilianweng.github.io/posts/2018-06-24-attention/', kind: 'article' },
  wengFamily: {
    title: 'Lilian Weng, The Transformer Family v2',
    url: 'https://lilianweng.github.io/posts/2023-01-27-the-transformer-family-v2/',
    kind: 'article',
  },
  karpathy: {
    title: "Andrej Karpathy, Let's build GPT: from scratch, in code, spelled out",
    url: 'https://www.youtube.com/watch?v=kCc8FmEb1nY',
    kind: 'video',
  },
  hf: {
    title: 'Hugging Face LLM Course, How do Transformers work?',
    url: 'https://huggingface.co/learn/llm-course/chapter1/4',
    kind: 'course',
  },
  mistralConfig: {
    title: 'Mistral-7B-v0.1 config.json (GQA head counts)',
    url: 'https://huggingface.co/mistralai/Mistral-7B-v0.1/blob/main/config.json',
    kind: 'repo',
  },
} as const

export default {
  id: 'attention-mechanism',
  slug: 'attention-mechanism',
  phaseId: 'transformers-llms',
  title: 'The Attention Mechanism',
  description:
    'Derive, implement and optimise attention: from the seq2seq bottleneck to scaled dot-product, causal and multi-head attention, KV caching, GQA and FlashAttention.',
  difficulty: 'intermediate',
  estimatedHours: 10,
  prerequisites: ['linear-algebra', 'probability-statistics', 'neural-networks'],
  tags: ['transformers', 'attention', 'llm-internals'],
  version: 1,
  status: 'published',
  learningObjectives: [
    'Explain the problem attention solved in sequence-to-sequence models and the query/key/value abstraction.',
    'Derive scaled dot-product attention, including why scores are divided by √d_k, and compute it by hand.',
    'Implement self-attention with causal and padding masks, and explain why attention needs positional information.',
    'Implement multi-head attention from scratch in PyTorch and verify it against the built-in implementation.',
    'Reason about attention cost: O(n²) compute and memory, KV-cache size, MQA/GQA trade-offs and why FlashAttention is faster yet exact.',
    'Diagnose common attention bugs: wrong softmax axis, inverted masks, NaNs from fully masked rows, and cache misalignment.',
  ],
  lessons: [
    {
      id: 'attn-why-attention',
      slug: 'why-attention',
      title: 'Why Attention Exists',
      summary: 'The fixed-length bottleneck of RNN encoder–decoders, Bahdanau’s alignment idea, and attention as differentiable lookup.',
      estimatedMinutes: 30,
      version: 1,
      objectives: [
        'Describe the information bottleneck in RNN encoder–decoders.',
        'Explain additive (Bahdanau) and multiplicative (Luong) attention.',
        'Interpret attention as a soft, differentiable key–value lookup.',
      ],
      keyConcepts: ['Seq2seq bottleneck', 'Alignment', 'Additive attention', 'Query / key / value', 'Soft lookup'],
      resources: [paper.bahdanau, paper.luong, docs.weng],
    },
    {
      id: 'attn-scaled-dot-product',
      slug: 'scaled-dot-product-attention',
      title: 'Scaled Dot-Product Attention',
      summary:
        'The equation at the heart of every transformer: shapes, softmax, the 1/√d_k derivation, a worked example and a NumPy implementation.',
      estimatedMinutes: 50,
      version: 1,
      objectives: [
        'Write the attention equation and state the shape of every tensor.',
        'Derive why dot products are scaled by 1/√d_k using a variance argument.',
        'Compute attention by hand for a small example.',
        'Implement numerically stable attention in NumPy.',
      ],
      keyConcepts: ['Scores', 'Softmax', 'Temperature of softmax', 'Variance of dot products', 'Numerical stability'],
      resources: [paper.vaswani, docs.sdpa, docs.annotated],
    },
    {
      id: 'attn-self-attention-masking',
      slug: 'self-attention-and-masking',
      title: 'Self-Attention, Position and Masking',
      summary:
        'Projecting one sequence into Q, K and V, why attention is blind to order, and how causal and padding masks shape what each token can see.',
      estimatedMinutes: 45,
      version: 1,
      objectives: [
        'Explain self-attention versus cross-attention.',
        'Show that self-attention without position information is permutation-equivariant.',
        'Contrast sinusoidal encodings, RoPE and ALiBi at a high level.',
        'Implement causal and padding masks and avoid NaNs from fully masked rows.',
      ],
      keyConcepts: ['Self-attention', 'Cross-attention', 'Permutation equivariance', 'Causal mask', 'Padding mask', 'RoPE', 'ALiBi'],
      resources: [paper.vaswani, paper.rope, paper.alibi, docs.sdpa],
    },
    {
      id: 'attn-multi-head',
      slug: 'multi-head-attention',
      title: 'Multi-Head Attention from Scratch',
      summary:
        'Splitting d_model into heads, the reshape choreography, the output projection, parameter counts and checking your module against PyTorch.',
      estimatedMinutes: 55,
      version: 1,
      objectives: [
        'Explain why several smaller heads beat one large head.',
        'Implement multi-head attention with correct reshapes and transposes.',
        'Count the parameters and FLOPs of an attention layer.',
        'Use and validate against F.scaled_dot_product_attention and nn.MultiheadAttention.',
      ],
      keyConcepts: ['Heads', 'Head dimension', 'Output projection W_O', 'Reshape and transpose', 'Parameter count'],
      resources: [paper.vaswani, docs.mha, docs.sdpa, docs.karpathy, docs.illustrated],
    },
    {
      id: 'attn-at-scale',
      slug: 'attention-at-scale',
      title: 'Attention at Scale: KV Cache, MQA/GQA and FlashAttention',
      summary:
        'Quadratic cost, the KV cache in autoregressive decoding, why GQA exists, and how FlashAttention computes exact attention with far less memory traffic.',
      estimatedMinutes: 60,
      version: 1,
      objectives: [
        'Quantify attention compute and memory as sequence length grows.',
        'Implement a KV cache and compute its memory footprint for a real model.',
        'Explain MHA vs MQA vs GQA and their quality/memory trade-off.',
        'Explain FlashAttention’s tiling and online softmax, and why it is exact.',
      ],
      keyConcepts: ['O(n²)', 'Prefill vs decode', 'KV cache', 'MQA', 'GQA', 'IO-awareness', 'Online softmax', 'Sliding window'],
      resources: [paper.mqa, paper.gqa, paper.flash, paper.flash2, paper.flash3, docs.sdpa, docs.mistralConfig, docs.wengFamily, docs.hf],
    },
  ],
  exercises: [
    {
      id: 'attn-ex-numpy-sdpa',
      lessonId: 'attn-scaled-dot-product',
      title: 'Implement scaled dot-product attention in NumPy',
      summary:
        'Write a batched, numerically stable attention function and test it against PyTorch, including an experiment that shows what goes wrong without the 1/√d_k scale.',
      difficulty: 'beginner',
      competencies: ['implementation', 'technical-accuracy'],
    },
    {
      id: 'attn-ex-causal-mask',
      lessonId: 'attn-self-attention-masking',
      title: 'Prove your causal mask works',
      summary: 'Implement causal and padding masks, then write a test showing that changing future tokens never changes earlier outputs.',
      difficulty: 'intermediate',
      competencies: ['implementation', 'technical-accuracy'],
    },
    {
      id: 'attn-ex-mha-module',
      lessonId: 'attn-multi-head',
      title: 'Build a MultiHeadAttention module and match PyTorch',
      summary:
        'Implement multi-head self-attention as an nn.Module, copy weights into nn.MultiheadAttention and match outputs to within floating-point tolerance.',
      difficulty: 'intermediate',
      competencies: ['implementation', 'architecture'],
    },
    {
      id: 'attn-ex-kv-cache',
      lessonId: 'attn-at-scale',
      title: 'Add a KV cache and grouped-query attention',
      summary:
        'Implement incremental decoding with a KV cache, prove it matches full recomputation, add GQA, and measure memory and speed.',
      difficulty: 'advanced',
      competencies: ['implementation', 'performance', 'architecture'],
    },
  ],
  assessmentIds: ['attn-check-sdpa', 'attn-check-masking', 'attn-exam'],
  masteryAssessmentId: 'attn-exam',
} satisfies ModuleInput
