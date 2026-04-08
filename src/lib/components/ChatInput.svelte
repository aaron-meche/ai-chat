<!-- created by Aaron Meche -->
<script>
    import ModelSelector from './ModelSelector.svelte'

    let { onSend, model, onModelChange, disabled = false } = $props()

    let text      = $state('')
    let textareaEl = $state(null)

    function handleKeydown(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            send()
        }
    }

    function send() {
        const trimmed = text.trim()
        if (!trimmed || disabled) return
        onSend(trimmed)
        text = ''
        if (textareaEl) {
            textareaEl.style.height = 'auto'
        }
    }

    function autoResize(el) {
        el.style.height = 'auto'
        el.style.height = Math.min(el.scrollHeight, 200) + 'px'
    }
</script>

<!--  -->

<div class="chat-input-area">
    <div class="input-box">
        <textarea
            bind:this={textareaEl}
            bind:value={text}
            placeholder="Message..."
            rows="1"
            onkeydown={handleKeydown}
            oninput={(e) => autoResize(e.target)}
        ></textarea>

        <button
            class="send-btn {text.trim() && !disabled ? 'active' : ''}"
            onclick={send}
            aria-label="Send message"
        >
            {#if disabled}
                <i class="fa-solid fa-circle-notch fa-spin"></i>
            {:else}
                <i class="fa-solid fa-arrow-up"></i>
            {/if}
        </button>
    </div>

    <div class="input-footer">
        <ModelSelector value={model} onchange={onModelChange} />
        <span class="hint">Shift + Enter for new line</span>
    </div>
</div>

<!--  -->

<style lang="rue">
    .chat-input-area{
        padding: 0.6rem 1.4rem 1.2rem;
        display: flex;
        flex-direction: column;
        gap: 0.45rem;
        flex-shrink: 0;

        .input-box{
            display: flex;
            align-items: flex-end;
            gap: 0.5rem;
            background: var(--lb0);
            border-radius: 0.8rem;
            padding: 0.55rem 0.55rem 0.55rem 1rem;
            outline: solid 1pt var(--l2);
            transition: outline-color 0.15s;

            :focus-within{ outline-color: var(--lb3); }

            textarea{
                flex: 1;
                resize: none;
                background: none;
                font-family: Figtree;
                font-size: 0.95rem;
                line-height: 1.5;
                max-height: 200px;
                overflow-y: auto;

                :global(::placeholder){ opacity: 0.35; }
            }

            .send-btn{
                display: flex;
                align-items: center;
                justify-content: center;
                width: 2rem;
                height: 2rem;
                border-radius: 50%;
                background: var(--l2);
                cursor: pointer;
                flex-shrink: 0;
                opacity: 0.35;
                transition: opacity 0.15s, background 0.15s;
                font-size: 0.8rem;
            }

            .send-btn.active{
                background: var(--accent);
                opacity: 1;
            }
        }

        .input-footer{
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 0 0.25rem;

            .hint{
                font-size: 0.7rem;
                opacity: 0.25;
            }
        }
    }
</style>
