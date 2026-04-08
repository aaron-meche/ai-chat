<!-- created by Aaron Meche -->
<script>
    let { value, onchange } = $props()

    const models = [
        { id: 'claude-opus-4-6',          label: 'Claude Opus 4.6',    tag: 'Most capable' },
        { id: 'claude-sonnet-4-6',         label: 'Claude Sonnet 4.6',  tag: 'Balanced'     },
        { id: 'claude-haiku-4-5-20251001', label: 'Claude Haiku 4.5',   tag: 'Fast'         },
    ]

    let open     = $state(false)
    let selected = $derived(models.find(m => m.id === value) ?? models[1])

    function select(id) {
        onchange(id)
        open = false
    }

    function onDocClick(e) {
        if (!e.target.closest('.model-selector')) open = false
    }
</script>

<!--  -->

<svelte:document onclick={onDocClick} />

<div class="model-selector">
    <button class="trigger" onclick={() => open = !open}>
        <i class="fa-solid fa-robot"></i>
        <span class="label">{selected.label}</span>
        <i class="fa-solid fa-chevron-{open ? 'up' : 'down'} chevron"></i>
    </button>

    {#if open}
        <div class="dropdown">
            {#each models as model}
                <button
                    class="option {model.id === value ? 'active' : ''}"
                    onclick={() => select(model.id)}
                >
                    <span class="model-label">{model.label}</span>
                    <span class="model-tag">{model.tag}</span>
                </button>
            {/each}
        </div>
    {/if}
</div>

<!--  -->

<style lang="rue">
    .model-selector{
        position: relative;

        .trigger{
            display: flex;
            align-items: center;
            gap: 0.45rem;
            padding: 0.35rem 0.7rem;
            border-radius: 0.5rem;
            background: var(--l1);
            cursor: pointer;
            font-size: 0.82rem;

            .chevron{ font-size: 0.65rem; opacity: 0.5; }

            :hover{ background: var(--l2); }
        }

        .dropdown{
            position: absolute;
            bottom: calc(100% + 0.4rem);
            left: 0;
            min-width: 15rem;
            background: var(--l1);
            border-radius: 0.6rem;
            outline: solid 1pt var(--l3);
            overflow: hidden;
            z-index: 100;

            .option{
                display: flex;
                flex-direction: column;
                width: 100%;
                padding: 0.6rem 0.9rem;
                cursor: pointer;
                gap: 0.1rem;
                text-align: left;

                :hover{ background: var(--l2); }

                .model-label{ font-size: 0.85rem; }

                .model-tag{
                    font-size: 0.7rem;
                    opacity: 0.45;
                }
            }

            .option.active{
                background: var(--accent-low);

                .model-label{ color: var(--bright-accent); }
            }
        }
    }
</style>
