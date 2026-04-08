<!-- created by Aaron Meche -->
<script>
    import { db } from '$lib/data.js'
    import { get } from 'svelte/store'
    import ChatWindow from '$lib/components/ChatWindow.svelte'
    import ChatInput  from '$lib/components/ChatInput.svelte'
    import RightPanel from '$lib/components/RightPanel.svelte'

    let rightPanelOpen  = $state(false)
    let loading         = $state(false)
    let streamingContent = $state('')
    let error           = $state('')

    // Reactive reads from the store
    let activeMessages = $derived.by(() => {
        const d = $db
        if (!d?.activeChat) return []
        return d.chats?.find(c => c.id === d.activeChat)?.messages ?? []
    })

    let activeChatTitle = $derived.by(() => {
        const d = $db
        if (!d?.activeChat) return 'New Chat'
        return d.chats?.find(c => c.id === d.activeChat)?.title ?? 'Untitled'
    })

    let currentModel = $derived($db?.settings?.model ?? 'claude-sonnet-4-6')

    function setModel(model) {
        db.update(d => { d.settings = { ...d.settings, model }; return d })
    }

    // Build the system prompt, injecting writing samples if present
    function buildSystem(settings) {
        const parts = []
        if (settings.systemPrompt?.trim()) parts.push(settings.systemPrompt.trim())
        if (settings.writingSamples?.length > 0) {
            const block = settings.writingSamples
                .map(w => `--- ${w.name} ---\n${w.content}`)
                .join('\n\n')
            parts.push(`The following are writing samples from the user. Study and replicate their voice, tone, and style:\n\n${block}`)
        }
        return parts.join('\n\n') || undefined
    }

    async function handleSend(text) {
        const snap = get(db)

        if (!snap.settings?.apiKey) {
            error = 'Set your API key in the settings panel first.'
            rightPanelOpen = true
            return
        }

        error = ''

        // Capture current messages before any mutations
        const priorMessages = snap.chats?.find(c => c.id === snap.activeChat)?.messages ?? []
        const userMessage   = { role: 'user', content: text, timestamp: Date.now() }
        const apiMessages   = [...priorMessages, userMessage].map(({ role, content }) => ({ role, content }))

        // Create a new chat if none is active
        let chatId = snap.activeChat
        if (!chatId) {
            chatId = crypto.randomUUID()
            const title = text.length > 52 ? text.slice(0, 49) + '…' : text
            db.update(d => {
                d.chats     = [...(d.chats ?? []), { id: chatId, title, messages: [], createdAt: Date.now() }]
                d.activeChat = chatId
                return d
            })
        }

        // Append user message
        db.update(d => {
            const chat = d.chats.find(c => c.id === chatId)
            if (chat) chat.messages = [...chat.messages, userMessage]
            return d
        })

        loading         = true
        streamingContent = ''

        try {
            const settings = get(db).settings
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    messages:         apiMessages,
                    model:            settings.model,
                    temperature:      settings.temperature,
                    system:           buildSystem(settings),
                    apiKey:           settings.apiKey,
                    jsonSchema:       settings.jsonSchema,
                    structuredOutput: settings.structuredOutput,
                }),
            })

            if (!response.ok) {
                const err = await response.json()
                throw new Error(err.error ?? `HTTP ${response.status}`)
            }

            // Stream the SSE response
            const reader  = response.body.getReader()
            const decoder = new TextDecoder()
            let buffer    = ''
            let fullText  = ''

            while (true) {
                const { done, value } = await reader.read()
                if (done) break

                buffer += decoder.decode(value, { stream: true })
                const lines = buffer.split('\n')
                buffer = lines.pop() // keep incomplete line

                for (const line of lines) {
                    if (!line.startsWith('data: ')) continue
                    const raw = line.slice(6)
                    if (raw === '[DONE]') continue
                    try {
                        const evt = JSON.parse(raw)
                        if (evt.type === 'content_block_delta' && evt.delta?.type === 'text_delta') {
                            fullText         += evt.delta.text
                            streamingContent  = fullText
                        }
                    } catch { /* ignore malformed events */ }
                }
            }

            // Save the completed assistant message
            db.update(d => {
                const chat = d.chats.find(c => c.id === chatId)
                if (chat) {
                    chat.messages = [...chat.messages, {
                        role:      'assistant',
                        content:   fullText,
                        timestamp: Date.now(),
                    }]
                }
                return d
            })

        } catch (e) {
            error = e.message
        } finally {
            loading          = false
            streamingContent = ''
        }
    }
</script>

<!--  -->

<div class="chat-page">

    <div class="chat-header">
        <span class="chat-title-label">{activeChatTitle}</span>
        <button
            class="settings-toggle {rightPanelOpen ? 'active' : ''}"
            onclick={() => rightPanelOpen = !rightPanelOpen}
            title="Toggle settings panel"
        >
            <i class="fa-solid fa-sliders"></i>
        </button>
    </div>

    {#if error}
        <div class="error-bar">
            <i class="fa-solid fa-triangle-exclamation"></i>
            {error}
            <button onclick={() => error = ''} aria-label="Dismiss"><i class="fa-solid fa-xmark"></i></button>
        </div>
    {/if}

    <div class="chat-body">
        <div class="chat-main">
            <ChatWindow
                messages={activeMessages}
                streamingContent={loading ? streamingContent : ''}
                {loading}
            />
            <ChatInput
                onSend={handleSend}
                model={currentModel}
                onModelChange={setModel}
                disabled={loading}
            />
        </div>

        <RightPanel bind:open={rightPanelOpen} />
    </div>

</div>

<!--  -->

<style lang="rue">
    .chat-page{
        display: flex;
        flex-direction: column;
        height: 100%;
        overflow: hidden;

        .chat-header{
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 0.6rem 1.4rem;
            border-bottom: solid 1pt var(--l2);
            flex-shrink: 0;

            .chat-title-label{
                font-size: 0.88rem;
                font-weight: 600;
                opacity: 0.6;
            }

            .settings-toggle{
                display: flex;
                align-items: center;
                justify-content: center;
                width: 2rem;
                height: 2rem;
                border-radius: 0.45rem;
                cursor: pointer;
                opacity: 0.45;
                transition: opacity 0.15s, background 0.15s;

                :hover{ opacity: 1; background: var(--l1); }
            }

            .settings-toggle.active{
                opacity: 1;
                background: var(--accent-low);
                color: var(--bright-accent);
            }
        }

        .error-bar{
            display: flex;
            align-items: center;
            gap: 0.6rem;
            padding: 0.6rem 1.4rem;
            background: hsl(0, 50%, 18%, 60%);
            border-bottom: solid 1pt hsl(0, 50%, 35%);
            font-size: 0.84rem;
            flex-shrink: 0;

            i:first-child{ color: hsl(0, 80%, 60%); }

            button{
                margin-left: auto;
                cursor: pointer;
                opacity: 0.6;
                :hover{ opacity: 1; }
            }
        }

        .chat-body{
            flex: 1;
            display: flex;
            overflow: hidden;

            .chat-main{
                flex: 1;
                display: flex;
                flex-direction: column;
                overflow: hidden;
            }
        }
    }
</style>
