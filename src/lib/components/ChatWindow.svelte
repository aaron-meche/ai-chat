<!-- created by Aaron Meche -->
<script>
    let { messages = [], streamingContent = '', loading = false } = $props()

    let scrollEl = $state(null)

    // Auto-scroll to bottom whenever messages or streaming content changes
    $effect(() => {
        messages
        streamingContent
        loading
        if (scrollEl) {
            // Use requestAnimationFrame to scroll after DOM update
            requestAnimationFrame(() => {
                scrollEl.scrollTop = scrollEl.scrollHeight
            })
        }
    })
</script>

<!--  -->

<div class="chat-window" bind:this={scrollEl}>

    {#if messages.length === 0 && !loading}
        <div class="empty-state">
            <i class="fa-regular fa-comment-dots"></i>
            <div>Start a new conversation</div>
        </div>
    {/if}

    {#each messages as message}
        <div class="message {message.role}">
            <div class="bubble">
                {message.content}
            </div>
        </div>
    {/each}

    {#if loading && streamingContent}
        <div class="message assistant">
            <div class="bubble">{streamingContent}</div>
        </div>
    {:else if loading}
        <div class="message assistant">
            <div class="bubble typing">
                <span></span><span></span><span></span>
            </div>
        </div>
    {/if}

</div>

<!--  -->

<style lang="rue">
    .chat-window{
        flex: 1;
        overflow-y: auto;
        padding: 1.6rem;
        display: flex;
        flex-direction: column;
        gap: 0.9rem;
        min-height: 0;

        ::-webkit-scrollbar{ width: 4px; }
        ::-webkit-scrollbar-thumb{
            background: var(--l3);
            border-radius: 2px;
        }

        .empty-state{
            margin: auto;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 0.6rem;
            opacity: 0.25;
            font-size: 0.9rem;
            i{ font-size: 2rem; }
        }

        .message{
            display: flex;
            max-width: 100%;

            .bubble{
                max-width: 72%;
                padding: 0.7rem 1rem;
                border-radius: 0.8rem;
                line-height: 1.65;
                white-space: pre-wrap;
                word-break: break-word;
                font-size: 0.92rem;
            }
        }

        .message.user{
            justify-content: flex-end;

            .bubble{
                background: var(--soft-accent);
                border-bottom-right-radius: 0.2rem;
            }
        }

        .message.assistant{
            justify-content: flex-start;

            .bubble{
                background: var(--lb1);
                border-bottom-left-radius: 0.2rem;
            }
        }

        .typing{
            display: flex;
            gap: 0.3rem;
            align-items: center;
            padding: 0.75rem 1.1rem;

            span{
                display: block;
                width: 0.38rem;
                height: 0.38rem;
                border-radius: 50%;
                background: var(--l5);
                animation: blink 1.2s infinite;
            }

            span:nth-child(2){ animation-delay: 0.2s; }
            span:nth-child(3){ animation-delay: 0.4s; }
        }
    }

    @keyframes blink{
        0%, 60%, 100%{ opacity: 0.25; transform: scale(0.9); }
        30%{ opacity: 1; transform: scale(1.15); }
    }
</style>
