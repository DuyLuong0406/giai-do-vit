---
name: cocos-imagegen
description: "Generate textures from a text prompt via an OpenAI-compatible (LiteLLM) image endpoint and import them straight into the project, optionally binding onto a node. Use when creating art/icons/backgrounds from a description. Triggers: ai image, generate image, gen art, text to image, dall-e, gpt-image, litellm, icon from prompt."
---

# ImageGen Skills

Turn a text prompt into a usable in-project SpriteFrame in one call: generate → import into the asset DB → (optionally) bind onto a `cc.Sprite`.

> **SET THE KEY FIRST**: run `imagegen_config` with your `apiKey` once per project before `imagegen_create`.

## Guardrails

**Mode**: Full-Auto required

**DO NOT** (common hallucinations):
- `imagegen_generate` / `image_create` do not exist → use `imagegen_create`.
- Do not paste the API key into `imagegen_create` every call — store it once with `imagegen_config`.
- Never put the API key in chat, source code, command history, or a queued job.
- The endpoint is OpenAI-compatible; do not invent a custom request body — `imagegen_create` posts `{model, prompt, n, size}` to `/v1/images/generations`.
- A single generation may run for up to 300 seconds before the adapter aborts it. For large sheets or a rate-limited provider, prefer resumable sequential jobs over several concurrent Editor calls.

**Routing**:
- To resize/anchor the resulting sprite node → use the `ui-anchor` module.
- To create a fresh sprite node from the returned `spriteFrame` → use `ui_create_sprite` (pass `spriteFrameUuid`).
- For non-AI asset import/move/delete → use the `asset` module.

**Security**: the API key comes from `COCOS_IMAGEGEN_API_KEY` or is stored in the owner-only
`<project>/temp/cocos-skills/imagegen-api-key` file. It is never written to `config.json` or `jobs.json`.
The environment variable takes precedence over the project file.

## Skills

### imagegen_config
Set or read the AI image-generation endpoint, API key, and default model.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `endpoint` | `string` | No | `-` | Base url, e.g. `https://aawp-litellm-testing.vnggames.net`. |
| `apiKey` | `string` | No | `-` | Bearer API key. Stored per-project. |
| `clearApiKey` | `boolean` | No | `false` | Delete the project-file key. Does not clear the environment variable. |
| `model` | `string` | No | `-` | Default model name (currently `gpt-image-2` on the configured LiteLLM endpoint). |

**Returns**: `{ success, endpoint, model, apiKeySet, apiKey, apiKeySource, configFile, secretFile }`
(`apiKey` is masked)

### imagegen_create
Generate an image from a prompt, import it into the asset DB, and optionally bind it onto a node's `cc.Sprite`.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `prompt` | `string` | Yes | `-` | Text description of the image. |
| `name` | `string` | No | slug of prompt | File name (no extension). |
| `savePath` | `string` | No | `db://assets/generated` | Destination folder url. |
| `size` | `string` | No | `1024x1024` | Image size, e.g. `1024x1024`, `1024x1536`, `1536x1024`. |
| `transparent` | `boolean` | No | `false` | Ask the API for a transparent background. NOTE: slow/unreliable on some proxies (can time out) — prefer generating on a plain background and keying it out. |
| `model` | `string` | No | config | Override the model for this call. |
| `assignTo` | `string` | No | `-` | Node (name/path/uuid) to bind the sprite onto. |
| `endpoint` | `string` | No | config | Override the endpoint for this call. |

**Returns**: `{ success, url, uuid, spriteFrame, assignedTo }`

## Example

Secure interactive setup (preferred; the key is hidden and never enters shell history):

    python3 scripts/configure_imagegen.py \
      --endpoint https://aawp-litellm-testing.vnggames.net \
      --model gpt-image-2

Agent/Python setup when a trusted local process already holds the key:

    # 1. Enter your key once, locally. This call always bypasses the persisted async queue.
    call_skill("imagegen_config", apiKey="sk-...")
    # 2. Generate art and drop it onto an existing node
    call_skill("imagegen_create", prompt="stylized wooden tower defense banner, top-down", assignTo="Canvas/HUD/Bg")
    # 3. Or generate, then build a sprite node from the returned frame
    r = call_skill("imagegen_create", prompt="green slime enemy icon, flat")
    call_skill("ui_create_sprite", parent="Canvas", spriteFrameUuid=r["spriteFrame"])
