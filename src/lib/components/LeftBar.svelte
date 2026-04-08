<!-- created by Aaron Meche -->
<script>
    import { db } from '$lib/data.js'

    let chats      = $derived(($db?.chats ?? []).slice().reverse())
    let activeChat = $derived($db?.activeChat ?? null)

    function newChat() {
        db.update(d => { d.activeChat = null; return d })
    }

    function selectChat(id) {
        db.update(d => { d.activeChat = id; return d })
    }

    function deleteChat(e, id) {
        e.stopPropagation()
        db.update(d => {
            d.chats = d.chats.filter(c => c.id !== id)
            if (d.activeChat === id) d.activeChat = null
            return d
        })
    }
</script>

<!--  -->

<div class="left-bar">

    <button class="new-chat-btn" onclick={newChat}>
        <i class="fa-solid fa-plus"></i>
        <span>New Chat</span>
    </button>

    <div class="section-label">Recent</div>

    <div class="chat-list">
        {#each chats as chat}
            <div
                class="chat-item {chat.id === activeChat ? 'active' : ''}"
                onclick={() => selectChat(chat.id)}
                role="button"
                tabindex="0"
                onkeydown={(e) => e.key === 'Enter' && selectChat(chat.id)}
            >
                <span class="chat-title">{chat.title ?? 'Untitled'}</span>
                <button
                    class="delete-btn"
                    onclick={(e) => deleteChat(e, chat.id)}
                    aria-label="Delete chat"
                >
                    <i class="fa-solid fa-trash-can"></i>
                </button>
            </div>
        {/each}

        {#if chats.length === 0}
            <div class="empty-note">No chats yet</div>
        {/if}
    </div>

</div>

<!--  -->

<style lang="rue">
    .left-bar{
        width: 15rem;
        padding: 0.7rem;
        display: flex;
        flex-direction: column;
        gap: 0.4rem;
        height: 100%;
        box-sizing: border-box;

        .new-chat-btn{
            display: flex;
            align-items: center;
            gap: 0.5rem;
            padding: 0.55rem 0.8rem;
            border-radius: 0.5rem;
            background: var(--l1);
            cursor: pointer;
            font-size: 0.85rem;
            flex-shrink: 0;

            :hover{ background: var(--l2); }
        }

        .section-label{
            padding: 0.5rem 0.8rem 0.1rem;
            font-size: 0.7rem;
            opacity: 0.35;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.06em;
        }

        .chat-list{
            flex: 1;
            overflow-y: auto;
            display: flex;
            flex-direction: column;
            gap: 0.15rem;

            ::-webkit-scrollbar{ width: 3px; }
            ::-webkit-scrollbar-thumb{ background: var(--l3); border-radius: 2px; }

            .chat-item{
                display: flex;
                align-items: center;
                padding: 0.55rem 0.75rem;
                border-radius: 0.45rem;
                cursor: pointer;
                position: relative;
                gap: 0.4rem;

                :hover{
                    background: var(--l1);
                    .delete-btn{ opacity: 1; }
                }

                .chat-title{
                    flex: 1;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                    font-size: 0.84rem;
                    text-align: left;
                }

                .delete-btn{
                    opacity: 0;
                    cursor: pointer;
                    flex-shrink: 0;
                    font-size: 0.72rem;
                    padding: 0.2rem 0.3rem;
                    border-radius: 0.3rem;
                    transition: opacity 0.1s;

                    :hover{
                        color: var(--warning);
                        background: var(--l2);
                    }
                }
            }

            .chat-item.active{
                background: var(--accent-low);

                .chat-title{ color: var(--bright-accent); }
            }

            .empty-note{
                padding: 0.6rem 0.75rem;
                font-size: 0.8rem;
                opacity: 0.25;
            }
        }
    }
</style>
