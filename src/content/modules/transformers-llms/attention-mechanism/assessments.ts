import type { AssessmentInput } from '@/content/schema'

const moduleId = 'attention-mechanism'

export default [
  {
    id: 'attn-check-sdpa',
    moduleId,
    kind: 'knowledge-check',
    version: 1,
    title: 'Knowledge check: scaled dot-product attention',
    description: 'Four quick questions on shapes, softmax and scaling. Answers appear after you submit.',
    questions: [
      {
        id: 'shape-output',
        type: 'single',
        competency: 'technical-accuracy',
        prompt: 'Q is (n × d_k), K is (m × d_k) and V is (m × d_v). What is the shape of the attention output?',
        options: [
          { id: 'a', label: '(n × m)' },
          { id: 'b', label: '(n × d_v)' },
          { id: 'c', label: '(m × d_v)' },
          { id: 'd', label: '(n × d_k)' },
        ],
        correct: 'b',
        explanation: 'Weights are (n × m), one row per query. Multiplying by V (m × d_v) gives one d_v-wide output per query: (n × d_v).',
      },
      {
        id: 'softmax-axis',
        type: 'single',
        competency: 'implementation',
        prompt: 'For scores of shape `(batch, n_queries, n_keys)`, which axis must softmax normalise over?',
        options: [
          { id: 'a', label: 'axis 0 (batch)' },
          { id: 'b', label: 'axis 1 (queries)' },
          { id: 'c', label: 'axis -1 (keys)' },
          { id: 'd', label: 'it does not matter; the shapes are identical' },
        ],
        correct: 'c',
        explanation:
          'Each query distributes one unit of attention over the keys, so every row (fixed query, varying key) must sum to 1. Normalising over queries is a silent, common bug.',
      },
      {
        id: 'scale-variance',
        type: 'single',
        competency: 'conceptual',
        prompt: 'If query and key components are independent with mean 0 and variance 1, what is the variance of q·k before scaling?',
        options: [
          { id: 'a', label: '1' },
          { id: 'b', label: '√d_k' },
          { id: 'c', label: 'd_k' },
          { id: 'd', label: 'd_k²' },
        ],
        correct: 'c',
        explanation:
          'q·k is a sum of d_k independent products, each with variance 1, so the variance is d_k and the standard deviation √d_k. Dividing by √d_k restores unit variance.',
      },
      {
        id: 'stable-softmax',
        type: 'true-false',
        competency: 'technical-accuracy',
        prompt:
          'Subtracting the row maximum from the scores before exponentiating changes the softmax output slightly, which is acceptable in exchange for stability.',
        correct: false,
        explanation:
          'Softmax is invariant to adding the same constant to every input of a row: the constant cancels between numerator and denominator. The max-subtraction trick is exact.',
      },
    ],
  },
  {
    id: 'attn-check-masking',
    moduleId,
    kind: 'knowledge-check',
    version: 1,
    title: 'Knowledge check: self-attention and masks',
    description: 'Three questions on order, causal masks and mask failures.',
    questions: [
      {
        id: 'perm-equivariance',
        type: 'single',
        competency: 'conceptual',
        prompt: 'With no positional information and no mask, what happens to self-attention outputs if you shuffle the input tokens?',
        options: [
          { id: 'a', label: 'The outputs change unpredictably' },
          { id: 'b', label: 'The outputs are shuffled in exactly the same way: the same vectors in a new order' },
          { id: 'c', label: 'The outputs are unchanged and stay in the original order' },
          { id: 'd', label: 'The model raises an error' },
        ],
        correct: 'b',
        explanation:
          'Self-attention is permutation-equivariant: attn(PX) = P·attn(X). That is why positional encodings are required for language.',
      },
      {
        id: 'causal-purpose',
        type: 'multiple',
        competency: 'conceptual',
        prompt: 'Why do decoder-only LLMs use a causal mask during training? Select all that apply.',
        options: [
          { id: 'a', label: 'To stop position t from seeing the token it is trained to predict' },
          { id: 'b', label: 'To train next-token prediction for every position in one parallel forward pass' },
          { id: 'c', label: 'To reduce the number of parameters' },
          { id: 'd', label: 'To make training conditions match generation, where future tokens do not exist yet' },
        ],
        correct: ['a', 'b', 'd'],
        explanation:
          'The mask prevents leakage of the target, enables teacher-forced parallel training, and matches inference. It has no effect on parameter count.',
      },
      {
        id: 'nan-rows',
        type: 'short-answer',
        competency: 'technical-accuracy',
        prompt:
          'Explain how a fully masked attention row at a padding position can make the loss NaN, even though the loss ignores padding positions.',
        criteria: [
          'Softmax over all −∞ scores is 0/0 = NaN for that row',
          'The NaN output becomes a value vector in the next layer',
          'Real tokens multiply it by a weight of 0, and 0 × NaN = NaN, so it spreads',
          'Names a fix: guarantee one valid key per row, use a finite large negative, or zero those rows',
        ],
        modelAnswer:
          'When every key is masked, all scores are −∞, so softmax computes 0/0 and the row is NaN. At a pad position the loss ignores it, but that NaN vector is a value in the next layer. Real tokens mask it with weight exactly 0, and IEEE 0 × NaN is NaN, so the NaN enters their outputs and the loss. Fix it by making sure every query sees at least one key (for example, pad queries attend to themselves), by using a finite large negative such as finfo.min instead of −∞, or by zeroing fully masked rows after softmax.',
        explanation: 'This is a real production failure mode, common with left padding plus causal masks.',
      },
    ],
  },
  {
    id: 'attn-exam',
    moduleId,
    kind: 'module-exam',
    version: 1,
    passingScore: 0.7,
    title: 'Module exam: The Attention Mechanism',
    description:
      'Covers all five lessons across conceptual, implementation, architecture and performance competencies. Written answers are self-graded against explicit criteria after you submit. Pass mark 70%; 85% plus strong exercises earns “mastered”.',
    questions: [
      {
        id: 'bottleneck',
        type: 'single',
        competency: 'conceptual',
        prompt: 'What problem in RNN encoder–decoders did Bahdanau attention address?',
        options: [
          { id: 'a', label: 'RNNs could not be trained with backpropagation' },
          { id: 'b', label: 'The whole source sentence had to be compressed into one fixed-length vector' },
          { id: 'c', label: 'Vocabulary sizes were too large for softmax' },
          { id: 'd', label: 'Encoders could not process sequences in parallel' },
        ],
        correct: 'b',
        explanation:
          'The fixed-length context vector was a bottleneck that hurt long sentences. Attention computes a new weighted summary of all encoder states for each output step.',
      },
      {
        id: 'qkv-roles',
        type: 'single',
        competency: 'conceptual',
        prompt: 'In the soft-lookup view of attention, what determines how much a position contributes to the output?',
        options: [
          { id: 'a', label: 'The similarity between the query and that position’s key' },
          { id: 'b', label: 'The norm of that position’s value vector' },
          { id: 'c', label: 'Its distance from the query position' },
          { id: 'd', label: 'The similarity between that position’s key and value' },
        ],
        correct: 'a',
        explanation: 'Weights come from softmax over query–key scores. Values are what gets averaged; they do not affect the weights.',
      },
      {
        id: 'scale-why',
        type: 'single',
        competency: 'technical-accuracy',
        prompt: 'What is the main reason scores are divided by √d_k?',
        options: [
          { id: 'a', label: 'To normalise the output to unit length' },
          { id: 'b', label: 'To stop large dot products saturating the softmax, where gradients become very small' },
          { id: 'c', label: 'To reduce floating-point cost' },
          { id: 'd', label: 'To make attention weights sum to 1' },
        ],
        correct: 'b',
        explanation:
          'Unscaled scores have standard deviation √d_k. Large score gaps push softmax towards one-hot, where its Jacobian is nearly zero. Softmax already makes the weights sum to 1.',
      },
      {
        id: 'mask-polarity',
        type: 'single',
        competency: 'implementation',
        prompt:
          'You pass a boolean mask to `F.scaled_dot_product_attention` that is True at **padding** positions, copied from code that fed `nn.MultiheadAttention`’s `key_padding_mask`. What happens?',
        options: [
          { id: 'a', label: 'It works: both APIs use True = ignore' },
          { id: 'b', label: 'A runtime error about mask dtype' },
          { id: 'c', label: 'The mask is inverted: real tokens attend only to padding, with no error' },
          { id: 'd', label: 'PyTorch detects the convention and flips it automatically' },
        ],
        correct: 'c',
        explanation:
          'For SDPA a boolean True means “take part in attention”; for key_padding_mask True means “ignore”. Reusing the mask silently inverts it.',
      },
      {
        id: 'params',
        type: 'single',
        competency: 'architecture',
        prompt: 'A multi-head attention layer has d_model = 1024 and 16 heads, with biases. How many parameters does it have?',
        options: [
          { id: 'a', label: '4 · 1024² + 4 · 1024 = 4,198,400' },
          { id: 'b', label: '16 · 4 · 1024² + 4 · 1024' },
          { id: 'c', label: '3 · 1024² + 3 · 1024' },
          { id: 'd', label: '4 · 64² · 16' },
        ],
        correct: 'a',
        explanation: 'Q, K, V and output projections are each d×d plus a bias, independent of the head count: 4d² + 4d.',
      },
      {
        id: 'reshape',
        type: 'single',
        competency: 'implementation',
        prompt: 'Given projected queries of shape `(B, n, d_model)`, which produces correct per-head tensors of shape `(B, h, n, d_head)`?',
        options: [
          { id: 'a', label: '`q.view(B, h, n, d_head)`' },
          { id: 'b', label: '`q.view(B, n, h, d_head).transpose(1, 2)`' },
          { id: 'c', label: '`q.transpose(1, 2).view(B, h, n, d_head)`' },
          { id: 'd', label: '`q.reshape(B, h, d_head, n)`' },
        ],
        correct: 'b',
        explanation:
          'Split the feature dimension into (h, d_head) first, then move the head axis forward. Option a has the right shape but mixes different tokens’ features into each “head”.',
      },
      {
        id: 'attention-truths',
        type: 'multiple',
        competency: 'technical-accuracy',
        prompt: 'Which statements are true? Select all that apply.',
        options: [
          { id: 'a', label: 'FlashAttention computes exact attention, not an approximation' },
          { id: 'b', label: 'Adding more heads at fixed d_model increases the parameter count' },
          { id: 'c', label: 'In causal decoding, past keys and values do not change when new tokens are added' },
          { id: 'd', label: 'Self-attention without positional information is permutation-equivariant' },
        ],
        correct: ['a', 'c', 'd'],
        explanation:
          'FlashAttention is IO-aware but exact; heads split d_model rather than adding weights; causal K/V of past tokens are fixed, which is what makes the KV cache valid; and attention alone is order-blind.',
      },
      {
        id: 'kv-size',
        type: 'single',
        competency: 'performance',
        prompt:
          'A model has 32 layers, 8 KV heads and d_head = 128, stored in bf16 (2 bytes). How large is the KV cache for one 16,384-token sequence?',
        options: [
          { id: 'a', label: '512 MiB' },
          { id: 'b', label: '1 GiB' },
          { id: 'c', label: '2 GiB' },
          { id: 'd', label: '8 GiB' },
        ],
        correct: 'c',
        explanation: '2 (K and V) × 32 × 8 × 128 × 2 bytes = 128 KiB per token; × 16,384 tokens = 2 GiB.',
      },
      {
        id: 'gqa-tradeoff',
        type: 'single',
        competency: 'architecture',
        prompt: 'Compared with full multi-head attention, what does grouped-query attention mainly trade?',
        options: [
          { id: 'a', label: 'Lower training FLOPs for a longer context window' },
          { id: 'b', label: 'A smaller KV cache and less decode memory traffic, for a small potential quality loss' },
          { id: 'c', label: 'Exact attention for an approximation' },
          { id: 'd', label: 'Fewer query heads for more key heads' },
        ],
        correct: 'b',
        explanation:
          'GQA keeps all query heads but shares each K/V head across a group. The cache shrinks by h / n_kv_heads, at close to MHA quality.',
      },
      {
        id: 'decode-bound',
        type: 'true-false',
        competency: 'performance',
        prompt:
          'For a single request, autoregressive decoding is usually compute-bound, while prompt prefill is usually memory-bandwidth-bound.',
        correct: false,
        explanation:
          'It is the other way round. Prefill runs large parallel matmuls (compute-bound); each decode step does little arithmetic but must read all weights and the whole KV cache (bandwidth-bound).',
      },
      {
        id: 'online-softmax',
        type: 'short-answer',
        competency: 'technical-accuracy',
        prompt: 'Explain how FlashAttention can compute softmax over a full row while only ever holding one block of keys in fast memory.',
        criteria: [
          'Keeps running statistics per query row: a running max and a running denominator (sum of exponentials)',
          'Keeps an unnormalised output accumulator',
          'When a new block raises the max, rescales previous sum and accumulator by exp(old_max − new_max)',
          'Divides by the final denominator at the end; the result is exact',
        ],
        modelAnswer:
          'It uses an online softmax. For each query row it keeps a running maximum m, a running denominator ℓ = Σ exp(s − m) and an unnormalised accumulator Σ exp(s − m)·v. For each new key block it computes that block’s scores, takes the new max m′ = max(m, block max), rescales the old ℓ and accumulator by exp(m − m′), and adds the block’s exp(s − m′) terms. After the last block, output = accumulator / ℓ. This equals ordinary softmax attention exactly, without ever storing the full n × n matrix.',
        explanation:
          'Online softmax plus tiling is what removes the O(n²) memory traffic. The backward pass then recomputes blocks from the saved statistics.',
      },
      {
        id: 'scenario-leak',
        type: 'scenario',
        competency: 'architecture',
        scenario:
          'A teammate trains a small decoder-only language model. Training loss falls to almost zero within an hour, far below any published model of that size. At inference, generations are incoherent and repetitive. Validation loss, computed with the same training code, is also near zero.',
        prompt: 'What is the most likely root cause, how would you confirm it, and how would you fix it?',
        criteria: [
          'Identifies future-token leakage: a missing, inverted or misaligned causal mask',
          'Explains why that gives near-zero loss: position t can read the token it predicts',
          'Names a concrete confirmation: the property test of changing future tokens and checking earlier outputs, or inspecting the attention weights above the diagonal',
          'States the fix and adds a regression test for causality',
        ],
        modelAnswer:
          'Almost certainly the causal mask is missing, inverted (wrong polarity), or off by one, so position t can attend to token t+1, which is its own label. The model learns to copy, so train and validation loss (computed the same leaky way) collapse, but generation, where the future does not exist, fails. Confirm it by perturbing tokens after position t and checking whether outputs at ≤ t change; they must not. Or plot attention weights and look for mass above the diagonal. Fix the mask (for example is_causal=True or a correct tril) and keep the perturbation test in CI.',
        explanation: 'Loss that looks too good to be true in language modelling is usually leakage. Causality tests catch it cheaply.',
      },
      {
        id: 'scenario-cache',
        type: 'scenario',
        competency: 'performance',
        scenario:
          'Your team serves a 7B GQA model on a GPU with 80 GB. Weights take about 15 GB. Product wants to raise the maximum context from 8K to 32K tokens without reducing the number of concurrent users (currently 24). Each token’s KV cache costs 128 KiB.',
        prompt: 'Is this feasible as stated? Show the arithmetic and propose at least two engineering options.',
        criteria: [
          'Computes 8K: 128 KiB × 8,192 = 1 GiB per sequence, so 24 users ≈ 24 GiB, which fits',
          'Computes 32K: 4 GiB per sequence, so 24 users ≈ 96 GiB, which exceeds the roughly 65 GB left after weights',
          'Concludes it is infeasible at full length for all users simultaneously',
          'Proposes credible options: paged/on-demand cache allocation (most requests are not full length), KV-cache quantization, fewer concurrent long-context slots or a separate long-context tier, more or larger GPUs or tensor parallelism, prefix caching',
        ],
        modelAnswer:
          'At 8K, each sequence needs 128 KiB × 8,192 = 1 GiB of KV cache, so 24 users need about 24 GiB, which fits in the roughly 65 GB left after weights. At 32K it is 4 GiB per sequence, about 96 GiB for 24 users, which does not fit. Options: (1) allocate cache in pages on demand, since real traffic rarely fills the maximum context, and admit requests based on actual length; (2) quantize the KV cache (for example to 8-bit), roughly halving it, after measuring quality; (3) cap concurrent long-context sessions or route them to a separate tier; (4) add GPU memory through more GPUs or tensor parallelism; (5) share KV for common prompt prefixes. State the trade-offs to product clearly.',
        explanation:
          'This is the KV-cache arithmetic from lesson 5 applied to a capacity decision, a very common system-design interview pattern.',
      },
    ],
  },
] satisfies AssessmentInput[]
