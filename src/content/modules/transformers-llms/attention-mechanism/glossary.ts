import type { z } from 'zod'
import type { glossaryTermSchema } from '@/content/schema'

const moduleIds = ['attention-mechanism']

export default [
  {
    id: 'attention',
    term: 'Attention',
    moduleIds,
    definition:
      'A mechanism that computes, for each query, a weighted average of value vectors, with weights given by a softmax over query–key similarity scores.',
  },
  {
    id: 'query-key-value',
    term: 'Query, key, value',
    aliases: ['QKV'],
    moduleIds,
    definition:
      'The three roles in attention: the query says what a position is looking for, keys say how positions can be found, and values are what positions contribute when attended to. In Transformers all three are learned linear projections of the input.',
  },
  {
    id: 'scaled-dot-product-attention',
    term: 'Scaled dot-product attention',
    aliases: ['SDPA'],
    moduleIds,
    definition: '`softmax(QKᵀ/√d_k)V`. Dividing by √d_k keeps score variance near 1 so the softmax does not saturate.',
  },
  {
    id: 'self-attention',
    term: 'Self-attention',
    moduleIds,
    definition:
      'Attention in which queries, keys and values all come from the same sequence, letting every position gather context from every other position.',
  },
  {
    id: 'cross-attention',
    term: 'Cross-attention',
    moduleIds,
    definition:
      'Attention in which queries come from one sequence (for example a decoder) and keys and values from another (for example encoder outputs).',
  },
  {
    id: 'multi-head-attention',
    term: 'Multi-head attention',
    aliases: ['MHA'],
    moduleIds,
    definition:
      'Running several attention operations in parallel on lower-dimensional projections, concatenating the results and mixing them with an output projection W_O.',
  },
  {
    id: 'causal-mask',
    term: 'Causal mask',
    aliases: ['look-ahead mask'],
    moduleIds,
    definition:
      'A mask that lets position i attend only to positions ≤ i, preventing a language model from seeing the tokens it is trained to predict.',
  },
  {
    id: 'padding-mask',
    term: 'Padding mask',
    moduleIds,
    definition:
      'A mask that hides padding positions as keys so that batching sequences of different lengths does not mix garbage into real tokens.',
  },
  {
    id: 'permutation-equivariance',
    term: 'Permutation equivariance',
    moduleIds,
    definition:
      'The property that permuting the inputs permutes the outputs in the same way. Self-attention without positional information has it, so word order must be injected separately.',
  },
  {
    id: 'rope',
    term: 'Rotary position embedding',
    aliases: ['RoPE'],
    moduleIds,
    definition:
      'A positional scheme that rotates query and key components by angles proportional to position, so their dot product depends on relative offset. Used by most current open LLMs.',
  },
  {
    id: 'alibi',
    term: 'ALiBi',
    moduleIds,
    definition:
      'Attention with Linear Biases: no position embeddings; instead adds a fixed, head-specific penalty proportional to query–key distance to the attention scores.',
  },
  {
    id: 'kv-cache',
    term: 'KV cache',
    moduleIds,
    definition:
      'Stored keys and values of past tokens, reused during autoregressive decoding so each step only projects the new token. Size: 2 × layers × KV heads × head dim × tokens × batch × bytes.',
  },
  {
    id: 'prefill-decode',
    term: 'Prefill and decode',
    moduleIds,
    definition:
      'The two phases of LLM inference. Prefill processes the prompt in parallel (compute-bound, sets time to first token); decode generates one token per step (memory-bandwidth-bound, sets time per output token).',
  },
  {
    id: 'mqa',
    term: 'Multi-query attention',
    aliases: ['MQA'],
    moduleIds,
    definition: 'All query heads share a single key/value head, shrinking the KV cache by the number of heads at some cost in quality.',
  },
  {
    id: 'gqa',
    term: 'Grouped-query attention',
    aliases: ['GQA'],
    moduleIds,
    definition:
      'Query heads are split into groups that each share one key/value head, an interpolation between MHA and MQA. Mistral 7B uses 32 query and 8 KV heads.',
  },
  {
    id: 'flashattention',
    term: 'FlashAttention',
    moduleIds,
    definition:
      'An IO-aware, exact attention algorithm that tiles computation into on-chip SRAM and uses an online softmax, so the n×n score matrix is never written to GPU HBM.',
  },
  {
    id: 'online-softmax',
    term: 'Online softmax',
    moduleIds,
    definition:
      'Computing softmax incrementally over blocks by tracking a running maximum and denominator and rescaling partial results when the maximum changes. The basis of FlashAttention.',
  },
  {
    id: 'sliding-window-attention',
    term: 'Sliding-window attention',
    aliases: ['local attention'],
    moduleIds,
    definition:
      'Each token attends only to a fixed window of recent tokens, bounding per-layer cost and cache size; stacked layers still propagate information further back.',
  },
] satisfies z.input<typeof glossaryTermSchema>[]
