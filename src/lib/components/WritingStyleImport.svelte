<!-- created by Aaron Meche -->
<script>
    let { samples = [], onchange } = $props()

    let fileInput = $state(null)
    let dragOver  = $state(false)

    function handleFiles(files) {
        const pending = []
        let loaded = 0
        for (const file of files) {
            const reader = new FileReader()
            reader.onload = (e) => {
                pending.push({
                    id:      crypto.randomUUID(),
                    name:    file.name,
                    content: e.target.result,
                })
                loaded++
                if (loaded === files.length) {
                    onchange([...samples, ...pending])
                }
            }
            reader.readAsText(file)
        }
    }

    function onDrop(e) {
        e.preventDefault()
        dragOver = false
        handleFiles(e.dataTransfer.files)
    }

    function removeSample(id) {
        onchange(samples.filter(s => s.id !== id))
    }

    function wordCount(content) {
        return content.trim().split(/\s+/).length.toLocaleString()
    }
</script>

<!--  -->

<div class="writing-import">
    <div
        class="drop-zone {dragOver ? 'active' : ''}"
        role="button"
        tabindex="0"
        ondragover={(e) => { e.preventDefault(); dragOver = true }}
        ondragleave={() => dragOver = false}
        ondrop={onDrop}
        onclick={() => fileInput?.click()}
        onkeydown={(e) => e.key === 'Enter' && fileInput?.click()}
    >
        <i class="fa-solid fa-file-arrow-up"></i>
        <div class="drop-label">Drop .txt or .md files here</div>
        <div class="drop-sub">or click to browse</div>
    </div>

    <input
        bind:this={fileInput}
        type="file"
        accept=".txt,.md"
        multiple
        onchange={(e) => handleFiles(e.target.files)}
        style="display:none"
    />

    {#if samples.length > 0}
        <div class="sample-list">
            {#each samples as sample}
                <div class="sample-item">
                    <i class="fa-regular fa-file-lines"></i>
                    <div class="sample-meta">
                        <span class="sample-name">{sample.name}</span>
                        <span class="sample-words">{wordCount(sample.content)} words</span>
                    </div>
                    <button class="remove-btn" onclick={() => removeSample(sample.id)} aria-label="Remove">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>
            {/each}
        </div>
    {/if}
</div>

<!--  -->

<style lang="rue">
    .writing-import{
        display: flex;
        flex-direction: column;
        gap: 0.6rem;

        .drop-zone{
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 0.25rem;
            padding: 1.1rem;
            border-radius: 0.5rem;
            outline: dashed 1.5pt var(--l3);
            cursor: pointer;
            text-align: center;
            transition: all 0.15s;

            i{ font-size: 1.3rem; margin-bottom: 0.15rem; opacity: 0.5; }

            .drop-label{ font-size: 0.8rem; }
            .drop-sub{ font-size: 0.7rem; opacity: 0.4; }

            :hover{
                outline-color: var(--accent);
                background: var(--accent-low);
                i{ opacity: 1; color: var(--bright-accent); }
            }
        }

        .drop-zone.active{
            outline-color: var(--accent);
            background: var(--accent-low);
            i{ opacity: 1; color: var(--bright-accent); }
        }

        .sample-list{
            display: flex;
            flex-direction: column;
            gap: 0.25rem;

            .sample-item{
                display: flex;
                align-items: center;
                gap: 0.5rem;
                padding: 0.45rem 0.6rem;
                border-radius: 0.4rem;
                background: var(--l1);
                font-size: 0.8rem;

                i{ opacity: 0.4; flex-shrink: 0; }

                .sample-meta{
                    flex: 1;
                    overflow: hidden;
                    display: flex;
                    flex-direction: column;
                    gap: 0.05rem;

                    .sample-name{
                        overflow: hidden;
                        text-overflow: ellipsis;
                        white-space: nowrap;
                    }

                    .sample-words{
                        font-size: 0.68rem;
                        opacity: 0.4;
                    }
                }

                .remove-btn{
                    cursor: pointer;
                    opacity: 0.3;
                    flex-shrink: 0;
                    font-size: 0.8rem;
                    padding: 0.15rem 0.3rem;

                    :hover{ opacity: 1; color: var(--warning); }
                }
            }
        }
    }
</style>
