# Research notes: The Attention Mechanism

These are the source checks behind the `attention-mechanism` module. They were verified against the live pages on 2026-12-19. Re-check them when you revise the module.

## Primary sources

- Vaswani et al., _Attention Is All You Need_: https://arxiv.org/abs/1706.03762
- Bahdanau et al., _Neural Machine Translation by Jointly Learning to Align and Translate_: https://arxiv.org/abs/1409.0473
- Luong et al., _Effective Approaches to Attention-based NMT_: https://arxiv.org/abs/1508.04025
- Shazeer, _Fast Transformer Decoding: One Write-Head is All You Need_ (MQA): https://arxiv.org/abs/1911.02150
- Ainslie et al., _GQA_: https://arxiv.org/abs/2305.13245
- FlashAttention: https://arxiv.org/abs/2205.14135
- FlashAttention-2: https://arxiv.org/abs/2307.08691
- FlashAttention-3: https://arxiv.org/abs/2407.08608. Targets Hopper with FP8. Reaches 1.5–2.0× speedup on H100.
- RoFormer (RoPE): https://arxiv.org/abs/2104.09864
- ALiBi: https://arxiv.org/abs/2108.12409

## Facts used in lessons

- **Base Transformer:** N=6 layers, d_model=512, d_ff=2048, h=8, d_k=d_v=64, P_drop=0.1, label smoothing 0.1, 65M parameters.
- **Why the 1/√d_k scaling (§3.2.1):** the paper says, "We suspect that for large values of d_k, the dot products grow large in magnitude, pushing the softmax function into regions where it has extremely small gradients."
  - Footnote 4: if the components of q and k are independent with mean 0 and variance 1, then q·k has mean 0 and variance d_k.
  - The same section says additive attention beats _unscaled_ dot-product attention when d_k is large.
- **Table 1 complexity per layer:**

  | Layer                     | Complexity | Sequential operations | Maximum path length |
  | ------------------------- | ---------- | --------------------- | ------------------- |
  | Self-attention            | O(n²·d)    | O(1)                  | O(1)                |
  | Recurrent                 | O(n·d²)    | O(n)                  | O(n)                |
  | Convolutional             | O(k·n·d²)  | O(1)                  | O(log_k n)          |
  | Restricted self-attention | O(r·n·d)   | O(1)                  | O(n/r)              |

- **PyTorch SDPA, docs 2.16 at the time of checking.** Signature: `scaled_dot_product_attention(query, key, value, attn_mask=None, dropout_p=0.0, is_causal=False, scale=None, enable_gqa=False)`.
  - `scale` is keyword-only and defaults to 1/√E.
  - A boolean `attn_mask` uses True to mean "take part". This is the opposite of `nn.MultiheadAttention`'s `key_padding_mask`, where True means "ignore".
  - Passing both `attn_mask` and `is_causal` raises an error.
  - Dropout always applies, so pass 0.0 at eval time.
  - `enable_gqa` arrived in 2.5 and is experimental.
  - Backends: FlashAttention-2, memory-efficient, cuDNN and math. Select one with `torch.nn.attention.sdpa_kernel()`.
- **GQA head counts (query heads / KV heads):**
  - Mistral 7B: 32/8, from the official config.json.
  - Llama 2 70B: 64/8. The Meta model card says only the 70B uses GQA.
  - Llama 3 8B: 32/8. Llama 3 70B: 64/8. The Llama 3 card says GQA is used for all models.
- **FlashAttention:**
  - It is exact attention, made IO-aware by tiling between HBM and SRAM.
  - The backward pass recomputes attention from the saved softmax statistics. That is in §3.1, not the abstract.
  - FA-2 says FA-1 reached only 25–40% of peak FLOPs/s.
- **nanoGPT:** its README now calls it deprecated and points to nanochat.

## Unverified, so not used

- Llama 2 7B/13B head counts in Meta's `sku_list.py` (they contradict the model card).
- Gated Hugging Face Llama config files.
