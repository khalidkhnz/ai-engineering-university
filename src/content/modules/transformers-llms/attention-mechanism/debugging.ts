import type { z } from 'zod'
import type { debuggingChallengeSchema } from '@/content/schema'

const moduleId = 'attention-mechanism'

export default [
  {
    id: 'attn-bug-softmax-axis',
    moduleId,
    title: 'The model that trains, slowly, to nothing',
    difficulty: 'beginner',
    context:
      'A from-scratch GPT trains without errors, but loss plateaus far above the reference implementation. Shapes are all as expected. Here is the attention function.',
    symptoms: [
      'No exceptions; all tensor shapes match the reference',
      'Loss decreases briefly, then plateaus well above the reference model',
      '`weights.sum(-1)` is not all ones, but `weights.sum(-2)` is',
    ],
    code: `def attention(q, k, v, mask):
    scores = q @ k.transpose(-2, -1) / math.sqrt(q.size(-1))
    scores = scores.masked_fill(~mask, float("-inf"))
    weights = torch.softmax(scores, dim=-2)
    return weights @ v`,
    rootCause:
      'Softmax normalises over dim=-2, the query axis, instead of dim=-1, the key axis. Each key’s column sums to 1 across queries, so a query’s weights over keys are not a probability distribution. Combined with the causal mask, early queries receive distorted weights.',
    fix: 'Use `torch.softmax(scores, dim=-1)`. Add a unit test asserting `weights.sum(-1)` ≈ 1 and a reference test against `F.scaled_dot_product_attention`.',
    lesson:
      'Shape-preserving bugs are the dangerous ones. Test invariants (rows sum to 1, causality) and compare against a reference implementation.',
  },
  {
    id: 'attn-bug-mask-polarity',
    moduleId,
    title: 'Migrating to SDPA broke quality overnight',
    difficulty: 'intermediate',
    context:
      'To speed up training, an engineer replaced `nn.MultiheadAttention` with `F.scaled_dot_product_attention`, reusing the existing padding mask. Throughput doubled; evaluation scores collapsed.',
    symptoms: [
      'No errors or warnings',
      'Batches with no padding behave normally; batches with heavy padding produce garbage',
      'Attention weights concentrate on `<pad>` positions',
    ],
    code: `# before
is_pad = tokens == PAD_ID                           # (B, S), True at padding
out, _ = mha(x, x, x, key_padding_mask=is_pad)

# after
mask = is_pad[:, None, None, :]                     # (B, 1, 1, S)
out = F.scaled_dot_product_attention(q, k, v, attn_mask=mask)`,
    rootCause:
      '`key_padding_mask` uses True = ignore this key. A boolean `attn_mask` in SDPA uses True = take part in attention. Reusing `is_pad` inverts the mask, so real tokens attend only to padding. Unpadded batches have no True entries, so the mask masks everything, which is equally broken.',
    fix: 'Pass `attn_mask=~is_pad[:, None, None, :]` (allowed keys), combined with the causal mask by logical AND if needed. Name masks by meaning (`is_pad`, `allowed`) and add a test comparing old and new layers with copied weights.',
    lesson: 'Mask conventions differ between APIs, even within one library. Verify polarity whenever masks cross an API boundary.',
  },
  {
    id: 'attn-bug-cache-is-causal',
    moduleId,
    title: 'Generation ignores everything but the first word',
    difficulty: 'advanced',
    context:
      'An inference server added a KV cache. Prefill output matches the reference exactly, but every generated token after the first looks as if the model only saw the first prompt token.',
    symptoms: [
      'Prefill logits match the uncached model',
      'Decode steps diverge immediately from uncached generation',
      'Inspecting weights during decode: all attention mass is on cached position 0',
    ],
    code: `def decode_step(x_new, cache):
    q, k_new, v_new = project(x_new)            # q: (B, h, 1, d)
    k = torch.cat([cache.k, k_new], dim=2)      # (B, h, S, d)
    v = torch.cat([cache.v, v_new], dim=2)
    out = F.scaled_dot_product_attention(q, k, v, is_causal=True)
    cache.k, cache.v = k, v
    return out`,
    rootCause:
      'With query length L = 1 and key length S > 1, `is_causal=True` builds an upper-left aligned causal mask, so the single query may only attend to key 0. During decoding the new token is the latest position and should attend to every cached key.',
    fix: 'For single-token decode steps, pass no mask. For multi-token chunks with a cache, build a bottom-right aligned mask, e.g. `torch.ones(L, S, dtype=torch.bool).tril(diagonal=S - L)`. Add a test that cached decoding equals one full causal pass.',
    lesson:
      'Causal-mask alignment depends on how query and key positions line up. A “cached decode equals full pass” test catches cache bugs immediately.',
  },
] satisfies z.input<typeof debuggingChallengeSchema>[]
